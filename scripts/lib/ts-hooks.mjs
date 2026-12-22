// Module hooks that let a Node script import the app's TypeScript (src/**/*.ts) the way Vite
// does: extensionless relative imports find their .ts file, and .ts is transpiled by the
// esbuild Vite already ships. Node 20, which CI runs, can't strip types itself.
//
//   import { register } from "node:module";
//   register("./lib/ts-hooks.mjs", import.meta.url);

import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { transform } from "esbuild";

export async function resolve(spec, ctx, next) {
  try {
    return await next(spec, ctx);
  } catch (err) {
    if (spec.startsWith(".") && !/\.\w+$/.test(spec)) return next(`${spec}.ts`, ctx);
    throw err;
  }
}

export async function load(url, ctx, next) {
  if (!url.endsWith(".ts")) return next(url, ctx);
  const source = await readFile(fileURLToPath(url), "utf8");
  const { code } = await transform(source, { loader: "ts", format: "esm", sourcefile: url });
  return { format: "module", source: code, shortCircuit: true };
}
