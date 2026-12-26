<script lang="ts">
  // Paints a coverage cell's marks over its fill, stretched to the cell: the shapes and their
  // geometry come from marks.ts (shapesOf), so the docs' images match. The fill itself and
  // the sign stay on the host element, so a cell with no marks needs none of this.
  import { type Drawing, type Fill, shapesOf } from "./marks";

  let { d }: { d: Drawing } = $props();

  const fill = (f: Fill | undefined) => (f ? `fill: var(--fill-${f})` : undefined);
</script>

<svg class="marks" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
  {#each shapesOf(d) as s, i (i)}
    {#if s.kind === "poly"}<polygon points={s.points} style={fill(s.fill)} />{:else}<rect
        class={s.edge}
        x={s.x}
        y={s.y}
        width={s.w}
        height={s.h}
        style={fill(s.fill)}
      />{/if}
  {/each}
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
  .marks > rect.none {
    stroke: none;
  }
  .dashed {
    fill: none;
    stroke-width: 1.5px;
    stroke-dasharray: 3 2;
  }
</style>
