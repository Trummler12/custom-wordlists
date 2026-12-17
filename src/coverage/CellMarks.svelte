<script lang="ts">
  // Paints a coverage cell's marks (marks.ts) over its fill: bands, corners, tiles, the
  // alias notch and the duplicate's dashed frame, stretched to the cell. The fill itself and
  // the sign stay on the host element, so a cell with no marks needs none of this.
  import { BAND, type Corner, type Drawing, type Fill, LEG, SQUARE, type Tile } from "./marks";

  let { d }: { d: Drawing } = $props();

  const fill = (f: Fill) => `fill: var(--fill-${f})`;
  function corner({ at, size }: Corner): string {
    const k = LEG[size] * 100;
    return {
      tl: `0,0 ${k},0 0,${k}`,
      tr: `100,0 100,${k} ${100 - k},0`,
      bl: `0,100 0,${100 - k} ${k},100`,
      br: `100,100 100,${100 - k} ${100 - k},100`,
    }[at];
  }
  // The spelling kinds cut the bottom-left quarter into four triangles; "more" is a square of a third.
  const TILE: Record<Exclude<Tile, "more">, string> = {
    spCase: "0,100 0,75 25,100",
    spDia: "0,75 25,75 25,100",
    spPunct: "0,75 0,50 25,50",
    spStem: "25,100 50,75 50,100",
  };
  const b = BAND * 100;
</script>

<svg class="marks" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
  {#if d.top}<rect x={d.top.from * 100} width={(d.top.to - d.top.from) * 100} height={b} style={fill(d.top.fill)} />{/if}
  {#if d.bottom}{@const h = d.bottom.half ? b / 2 : b}<rect y={100 - h} width="100" height={h} style={fill(d.bottom.fill)} />{/if}
  {#if d.square}<rect class="edged" x={100 - SQUARE * 100} width={SQUARE * 100} height={SQUARE * 100} style={fill("alias")} />{/if}
  {#each d.corners as c, i (i)}<polygon points={corner(c)} style={fill(c.fill)} />{/each}
  {#each d.tiles as t (t)}
    {#if t === "more"}<rect x="66.67" y="66.67" width="33.33" height="33.33" style={fill("title")} />{:else}<polygon points={TILE[t]} style={fill("title")} />{/if}
  {/each}
  {#if d.notch}
    <polygon points="100,25 100,75 66.67,50" style={fill("alias")} />
    <polygon points="100,37.5 100,62.5 66.67,50" style={fill("foreign")} />
  {/if}
  {#if d.dashed}<rect class="dashed" x="3" y="3" width="94" height="94" />{/if}
</svg>

<style>
  .marks {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }
  /* Every shape gets a thin white edge, so marks of one colour stay apart; the stretch to
     the cell's shape must not thicken it. */
  polygon,
  rect {
    stroke: #fff;
    stroke-width: 0.6px;
    vector-effect: non-scaling-stroke;
  }
  .marks > rect:not(.dashed, .edged) {
    stroke: none;
  }
  .dashed {
    fill: none;
    stroke-width: 1.5px;
    stroke-dasharray: 3 2;
  }
</style>
