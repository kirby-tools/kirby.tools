<script setup lang="ts">
/** Highest `--row-count` of any breakpoint, not counting the first row. A lower count leaves the surplus rows below the clipped edge. */
const MAX_ROW_COUNT = 32
</script>

<template>
  <div
    aria-hidden="true"
    class="background-copilot pointer-events-none absolute inset-0 z-[-1] overflow-hidden"
  >
    <div class="absolute inset-x-0 inset-y-(--inset)">
      <div
        v-for="index in MAX_ROW_COUNT + 1"
        :key="index"
        :style="{ '--index': index - 1 }"
        class="background-copilot-row"
      />
    </div>
  </div>
</template>

<style>
/* The hexagon is the gap the rows leave; on phones its sides stand off screen to fit the copy. */
.background-copilot {
  --row-color: var(--ui-color-primary-200);
  --row-count: 32;
  --row-height: 5.5px;
  --inset: 12px;
  --hexagon-half-width: calc(50cqw + 20px);
  --max-blur: 9px;
  --glow: 56px;
  --tail: 210px;

  container-type: size;
}

.dark .background-copilot {
  --row-color: var(--ui-color-primary-900);
}

@media (min-width: 40rem) {
  .background-copilot {
    --row-count: 20;
    --row-height: 10px;
    /* Regular hexagon that stands on its tip. */
    --hexagon-half-width: calc((100cqh - 2 * var(--inset)) * 0.433);
    --max-blur: 14px;
    --glow: 80px;
    --tail: 320px;
  }
}

@media (min-width: 64rem) {
  .background-copilot {
    --row-height: 11px;
    --inset: 22px;
    --glow: 95px;
    --tail: 440px;
  }
}

.background-copilot-row {
  --progress: calc(var(--index) / var(--row-count));
  --half-gap: calc(
    var(--hexagon-half-width) * min(1, 4 * var(--progress), 4 * (1 - var(--progress)))
  );
  --blur: min(var(--max-blur), var(--half-gap));
  --lit-offset: calc(var(--half-gap) + var(--blur) / 2);
  --dimmed-offset: calc(var(--half-gap) + var(--glow));
  --end-offset: calc(var(--half-gap) + var(--tail) * min(1, 0.45 + 2.6 * var(--progress)));

  position: absolute;
  inset-inline: 0;
  top: calc(100% * var(--progress));
  height: calc(1px + var(--row-height) * (1 - var(--progress)));
  translate: 0 -50%;
  background-image: linear-gradient(
    to right,
    transparent calc(50% - var(--end-offset)),
    --alpha(var(--row-color) / 25%) calc(50% - var(--dimmed-offset)),
    var(--row-color) calc(50% - var(--lit-offset)),
    transparent calc(50% - var(--half-gap) + var(--blur)),
    transparent calc(50% + var(--half-gap) - var(--blur)),
    var(--row-color) calc(50% + var(--lit-offset)),
    --alpha(var(--row-color) / 25%) calc(50% + var(--dimmed-offset)),
    transparent calc(50% + var(--end-offset))
  );
}

@media (prefers-reduced-motion: no-preference) {
  .background-copilot-row {
    animation: background-copilot-grow 1000ms cubic-bezier(0.16, 1, 0.3, 1)
      calc(300ms * var(--progress)) backwards;
  }
}

/* `clip-path` does not animate to its initial `none`, so the end state is written out. */
@keyframes background-copilot-grow {
  from {
    clip-path: inset(0 calc(50% - var(--half-gap)));
    opacity: 0;
  }
  to {
    clip-path: inset(0);
  }
}
</style>
