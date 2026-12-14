<script setup lang="ts">
import type { ProductId } from '#shared/products'
import type { SocialCardFormat } from '#shared/social-card'
import { isExhibitionProductId } from '#shared/exhibition'
import { PRODUCTS } from '#shared/products'
import { SOCIAL_CARD_FORMATS } from '#shared/social-card'

const props = withDefaults(
  defineProps<{
    productId: ProductId
    format?: SocialCardFormat
  }>(),
  { format: 'og' },
)

provide(panelMockInertKey, true)
provide(panelMockFramedKey, true)
provide(sceneInPngKey, true)

const product = computed(() => PRODUCTS[props.productId])
const size = computed(() => SOCIAL_CARD_FORMATS[props.format])
const isWide = computed(() => props.format === 'og')
</script>

<template>
  <div
    class="social-card relative isolate flex flex-col overflow-hidden bg-stone-950 font-sans"
    :style="{ width: `${size.width}px`, height: `${size.height}px` }"
  >
    <div
      class="absolute inset-x-0 top-0 -z-10 h-3/4 bg-linear-to-b from-primary-700/80 to-transparent"
    />
    <div class="absolute inset-x-0 top-0 -z-10 h-[3px] bg-primary-500" />

    <div
      class="flex min-h-0 flex-1"
      :class="
        isWide
          ? 'flex-row items-center justify-between px-[75px]'
          : 'flex-col items-start justify-between p-[100px]'
      "
    >
      <div
        class="flex min-w-0 flex-col"
        :class="isWide ? 'order-1 flex-1 gap-[18px]' : 'order-2 gap-[40px]'"
      >
        <h1
          class="leading-none font-semibold tracking-[-0.02em] text-primary-200 [text-box:trim-both_cap_alphabetic]"
          :class="isWide ? 'text-[52px]' : 'text-[100px]'"
        >
          {{ product.name }}
        </h1>
        <p
          class="leading-tight font-medium text-pretty text-primary-200/70 [text-box:trim-both_cap_alphabetic]"
          :class="isWide ? 'max-w-[960px] text-3xl' : 'text-5xl'"
        >
          <template v-if="isWide">{{ product.tagline.join(' ') }}</template>
          <template v-for="(line, index) in product.tagline" v-else :key="line"
            ><br v-if="index > 0" />{{ line }}</template
          >
        </p>
      </div>
      <!-- The negative margin aligns the hexagon's ink, not its box, with the frame. -->
      <UIcon
        name="i-tools-favicon"
        class="size-20 text-primary-400"
        :class="isWide ? 'order-2 -mr-[6px]' : 'order-1 -ml-[6px]'"
      />
    </div>

    <!-- The frame keeps its height, so a Tagline that wraps takes its room from the header and lifts the title. -->
    <div
      class="flex-none rounded-t-[12px] border-b-0 border-black/5 shadow-[0_0_140px] shadow-primary-500/40"
      :class="isWide ? 'mx-[75px] h-[400px] border-4' : 'mx-[100px] h-[640px] border-6'"
    >
      <!-- Chrome clips each layer on its own and leaves a light seam in the corners; a no-op mask clips the subtree in one pass. -->
      <div class="relative h-full overflow-hidden rounded-t-[8px] mask-[linear-gradient(#000_0_0)]">
        <div class="h-full" :style="{ zoom: isWide ? 1 : 1.4 }">
          <component
            :is="EXHIBITION_SCENES[productId]"
            v-if="isExhibitionProductId(productId)"
            theme="light"
          />
          <SocialCardCode v-else v-bind="SOCIAL_CARD_CODE[productId]" />
        </div>
        <div class="absolute inset-x-0 bottom-0 h-14 bg-linear-to-b from-transparent to-black/50" />
      </div>
    </div>
  </div>
</template>

<style>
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

/* Kirby pins the header while the view scrolls; a card does not scroll, and a
   pinned header would cover a quarter of the frame. */
.social-card .panel-mock:has(.k-serp-preview-field) .k-header {
  position: static;
}

/* Anchored right, so the header's view buttons stay in the frame. */
.social-card .panel-mock:has(.panel-deploy-trigger-button) {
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
