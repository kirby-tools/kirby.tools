<script setup lang="ts">
import type { SlideId } from '#shared/slides'
import { isSlideId, SLIDE_SIZE, slideGround } from '#shared/slides'

definePageMeta({
  layout: false,
  standalone: true,
  validate(route) {
    const slide = 'slide' in route.params ? route.params.slide : undefined
    return import.meta.dev && typeof slide === 'string' && isSlideId(slide)
  },
})

const route = useRoute()
const slideId = computed(() => route.params.slide as SlideId)

provide(panelMockInertKey, true)
provide(panelMockFramedKey, true)

useSeoMeta({ title: 'Slide' })
</script>

<template>
  <div
    class="slide relative overflow-hidden"
    :style="{
      width: `${SLIDE_SIZE.width}px`,
      height: `${SLIDE_SIZE.height}px`,
      backgroundColor: slideGround(slideId),
    }"
  >
    <component :is="SLIDES[slideId]" />
  </div>
</template>

<style>
.slide {
  --slide-ink: var(--ui-color-neutral-900);
  /* The zoom at which the carousel on johann.schopplich.com shows the Panel at
     about its real size. */
  --slide-zoom: 1.5;
}

.slide > .panel-mock {
  zoom: var(--slide-zoom);
  background: none;
}

.slide .panel-mock .panel-mock-stage {
  --overlay-color-back: transparent;
  --overlay-color-back-dimmed: transparent;
  background-color: transparent;
}

/* `PanelDialog` sets a dialog at the top of its stage. */
.slide .panel-mock .panel-mock-stage:has(> .panel-mock-view > .panel-dialog) {
  align-items: center;
}

.slide .panel-mock :is(.k-dialog, .k-copilot-composer, .k-dropdown) {
  box-shadow: none;
  outline: calc(1.5px / var(--slide-zoom)) solid var(--slide-ink);
}
</style>
