<script setup lang="ts">
import type { ProductId } from '#shared/products'
import { isExhibitionProductId } from '#shared/exhibition'
import { PRODUCTS } from '#shared/products'
import { SOCIAL_CARD_SIZE } from '#shared/social-card'

const props = defineProps<{
  productId: ProductId
}>()

provide(panelMockInertKey, true)
provide(panelMockFramedKey, true)
provide(sceneInPngKey, true)

const product = computed(() => PRODUCTS[props.productId])
</script>

<template>
  <div
    class="social-card relative flex flex-col overflow-hidden font-sans"
    :style="{ width: `${SOCIAL_CARD_SIZE.width}px`, height: `${SOCIAL_CARD_SIZE.height}px` }"
  >
    <div
      class="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-primary-300 to-transparent"
    />

    <!-- The top padding sets the title as far from the top edge as from the side, and the Tagline closer to the frame, so both belong to what it shows. -->
    <div class="flex min-h-0 flex-1 flex-row items-center justify-between px-[75px] pt-[30px]">
      <div class="flex min-w-0 flex-1 flex-col gap-[24px]">
        <h1
          class="text-[48px] leading-none font-semibold tracking-[-0.02em] text-primary-100 [text-box:trim-both_cap_alphabetic]"
        >
          {{ product.name }}
        </h1>
        <p
          class="text-[28px] leading-tight font-normal text-(--social-card-muted-color) [text-box:trim-both_cap_alphabetic]"
        >
          {{ product.tagline }}
        </p>
      </div>
      <!-- The negative margin aligns the hexagon's ink, not its box, with the frame. -->
      <UIcon
        name="i-tools-logo"
        class="-mr-[6px] size-20 shrink-0 text-(--social-card-logo-color)"
      />
    </div>

    <div
      class="mx-[75px] h-[430px] flex-none rounded-t-[12px] border-4 border-b-0 border-transparent shadow-[0_0_170px] shadow-primary-500/42"
    >
      <!-- Chrome clips each layer on its own and leaves a light seam in the corners; a no-op mask clips the subtree in one pass. -->
      <div class="relative h-full overflow-hidden rounded-t-[8px] mask-[linear-gradient(#000_0_0)]">
        <component :is="EXHIBITION_SCENES[productId]" v-if="isExhibitionProductId(productId)" />
        <SocialCardCode v-else v-bind="SOCIAL_CARD_CODE[productId]" />
        <div class="absolute inset-x-0 bottom-0 h-14 bg-linear-to-b from-transparent to-black/50" />
      </div>
    </div>
  </div>
</template>

<style>
.social-card {
  /* Below the title's chroma, so it recedes behind the title. */
  --social-card-muted-color: oklch(
    from var(--ui-color-primary-200) calc(l * 0.94) calc(c * 0.45) h
  );
  /* Desaturated toward the ground, so the logo sits in it rather than standing out beside the near-neutral text. */
  --social-card-logo-color: oklch(from var(--ui-color-primary-400) l calc(c * 0.6) h);
  /* Flat and at one lightness for every hue, so the only light on the card comes from the Panel's glow. */
  background: oklch(from var(--ui-color-primary-900) 33% calc(c * 0.8) h);
}

/* Rendered larger without reflowing, so the columns keep their layout. */
.social-card .panel-mock:has(.k-serp-preview-field) {
  --social-card-zoom: 1.52;
  zoom: var(--social-card-zoom);
  width: calc(100% * var(--social-card-zoom));
}

.social-card .panel-mock:has(.k-serp-preview-field) .panel-mock-stage {
  overflow: hidden;
  scroll-padding-top: var(--panel-stage-inset);
}

.social-card .k-serp-preview-field {
  scroll-initial-target: nearest;
}

/* Kirby pins the header, which would cover a quarter of the scrolled stage. */
.social-card .panel-mock:has(.k-serp-preview-field) .k-header {
  position: static;
}

/* Anchored right, so the header's view buttons stay in the frame. */
.social-card .panel-mock:has(.panel-deploy-trigger-view-button) {
  --social-card-zoom: 1.35;
  zoom: var(--social-card-zoom);
  width: calc(100% * var(--social-card-zoom));
  margin-inline-start: calc(100% - 100% * var(--social-card-zoom));
}

.social-card .k-panel:has(> .k-panel-minimap) > .panel-mock-stage {
  filter: blur(3px);
  opacity: 0.85;
}
</style>
