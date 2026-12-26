// `defineConfig` from vitest/config rather than vite: the test block lives here
// instead of in its own vitest.config.ts, which would take precedence over this
// file rather than merge with it — and sharing one resolver is the whole reason
// the tests use Vitest at all.
import { defineConfig } from "vitest/config";
import type { Plugin, ResolvedConfig } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { createReadStream, readdirSync } from "node:fs";
import { cp, readFile, stat, writeFile } from "node:fs/promises";
import { join, resolve, extname, relative, isAbsolute } from "node:path";
import { fileURLToPath } from "node:url";

// Served from https://trummler12.github.io/custom-wordlists/ on GitHub Pages,
// so production assets must resolve under that sub-path. Dev keeps "/" for a
// clean localhost; BASE_PATH overrides both (e.g. other deploy targets).
const REPO_BASE = "/custom-wordlists/";

// Topic data lives at the repo root (docs/archive/PLANNING.md §4.1), not in
// public/, so Vite neither serves nor copies it by default. This plugin bridges
// that: it serves /data/* from the root data/ folder in dev and copies data/
// into the build output on `build`. The manifest (data/index.json) is generated
// by the build script before `vite build`, so the copy picks it up.
const DATA_DIR = fileURLToPath(new URL("./data", import.meta.url));

// The Language Coverage pages there are: one per data/coverage/<page>.json, read when
// the config loads, so a new Wikidata topic gets its page without a code change. A page's
// <page>.variants.json (its variant view) is no page of its own.
const COVERAGE_PAGES = readdirSync(join(DATA_DIR, "coverage"))
  .filter((f) => f.endsWith(".json") && !f.endsWith(".variants.json"))
  .map((f) => f.slice(0, -".json".length))
  .sort();
// "cases" is the case count page's segment (src/coverage/route.ts), never a topic's.
if (COVERAGE_PAGES.includes("cases")) throw new Error('data/coverage/cases.json: "cases" is the case count page, not a topic');

function serveData(): Plugin {
  let outDir = "dist";
  let base = REPO_BASE;
  let building = false;
  return {
    name: "serve-data",
    configResolved(config: ResolvedConfig) {
      // outDir is relative to root; resolve it now so the copy doesn't depend on cwd.
      outDir = resolve(config.root, config.build.outDir);
      base = config.base;
      // Vitest resolves this config in serve mode and points build.outDir at a
      // placeholder; without this, closeBundle would copy data/ into it on every
      // test run.
      building = config.command === "build";
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = req.url ?? "";
        if (!url.startsWith("/data/")) return next();
        // Strip query/hash, decode, and resolve inside DATA_DIR (traversal guard).
        let rel: string;
        try {
          rel = decodeURIComponent(url.slice("/data/".length).split(/[?#]/)[0]);
        } catch {
          res.statusCode = 400;
          return res.end("Bad Request");
        }
        const filePath = resolve(DATA_DIR, rel);
        const within = relative(DATA_DIR, filePath);
        if (within.startsWith("..") || isAbsolute(within)) {
          res.statusCode = 403;
          return res.end("Forbidden");
        }
        stat(filePath).then(
          (s) => {
            if (!s.isFile()) return next();
            if (extname(filePath) === ".json") {
              res.setHeader("Content-Type", "application/json; charset=utf-8");
            }
            const stream = createReadStream(filePath);
            // File could vanish between stat() and open, or fs errors mid-read.
            stream.on("error", () => {
              if (!res.headersSent) res.statusCode = 500;
              res.end();
            });
            stream.pipe(res);
          },
          () => next(),
        );
      });
    },
    async closeBundle() {
      if (!building) return;
      // Copy the whole data/ tree (incl. the generated index.json) into dist/data/.
      await cp(DATA_DIR, join(outDir, "data"), { recursive: true });
      // public/ is copied untransformed, so 404.html names the Pages base literally;
      // a BASE_PATH build points it at its own base instead.
      if (base !== REPO_BASE) {
        const notFound = join(outDir, "404.html");
        await writeFile(notFound, (await readFile(notFound, "utf8")).replaceAll(REPO_BASE, base));
      }
    },
  };
}

// In production the Pages 404 fallback (public/404.html) routes deep coverage links to
// coverage.html; the dev server has no such 404, so this middleware serves the coverage
// entry for any /coverage/<…> deep path, making the pretty URL work on localhost too.
// /coverage.html itself and assets fall through to Vite.
function serveCoverageRoutes(): Plugin {
  const coverageHtml = fileURLToPath(new URL("./coverage.html", import.meta.url));
  return {
    name: "serve-coverage-routes",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = (req.url ?? "").split("?")[0];
        if (!path.startsWith("/coverage/")) return next();
        readFile(coverageHtml, "utf8").then(
          async (html) => {
            res.setHeader("Content-Type", "text/html");
            res.end(await server.transformIndexHtml(req.url ?? path, html, req.originalUrl));
          },
          () => next(),
        );
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  base: process.env.BASE_PATH ?? (command === "build" ? REPO_BASE : "/"),
  // Two entries: the main app and the standalone "Language Coverage" page (strand W1),
  // built as siblings so the coverage table's weight never ships to normal app visitors.
  build: {
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL("./index.html", import.meta.url)),
        coverage: fileURLToPath(new URL("./coverage.html", import.meta.url)),
      },
    },
  },
  define: { __COVERAGE_PAGES__: JSON.stringify(COVERAGE_PAGES) },
  plugins: [svelte(), serveData(), serveCoverageRoutes()],
  // The dev server watches the whole project. _untracked/ holds the Wikidata analysis's
  // caches (over 100,000 files), and scanning them kept the server from ever answering.
  server: { watch: { ignored: ["**/_untracked/**"] } },
  test: {
    // Anything that runs without mounting: lib/ and the locale markup parser.
    // The rule is "no DOM, no runes", not a folder — dom.ts is the one module
    // that needs one, for two functions not worth pulling jsdom in for. The build
    // scripts are tested too, where a rule decides what lands in the data.
    include: ["src/**/*.test.ts", "scripts/**/*.test.mjs"],
    environment: "node",
  },
}));
