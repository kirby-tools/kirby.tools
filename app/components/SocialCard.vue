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
    class="social-card relative isolate flex flex-col overflow-hidden font-sans"
    :style="{ width: `${size.width}px`, height: `${size.height}px` }"
  >
    <!-- Full height, so the header doesn't darken between the light at the top and the frame. -->
    <div class="social-card-wash absolute inset-0 -z-10 opacity-80" />
    <div
      class="absolute inset-x-0 top-0 -z-10 h-px bg-linear-to-r from-transparent via-primary-300 to-transparent"
    />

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
        :class="isWide ? 'order-1 flex-1 gap-[24px]' : 'order-2 gap-[40px]'"
      >
        <h1
          class="leading-none font-semibold tracking-[-0.02em] text-primary-100 [text-box:trim-both_cap_alphabetic]"
          :class="isWide ? 'text-[56px]' : 'text-[100px]'"
        >
          {{ product.name }}
        </h1>
        <p
          class="font-medium text-pretty whitespace-pre-line text-(--social-card-muted-color) [text-box:trim-both_cap_alphabetic]"
          :class="isWide ? 'text-[32px] leading-[1.15]' : 'text-5xl leading-tight'"
        >
          {{ product.tagline.join('\n') }}
        </p>
      </div>
      <!-- The negative margins align the hexagon's ink, not its box, with the frame. -->
      <UIcon
        v-if="isWide"
        name="i-tools-logo"
        class="order-2 -mr-[6px] size-20 shrink-0 text-(--social-card-logo-color)"
      />
      <div v-else class="order-1 flex items-center gap-5">
        <UIcon name="i-tools-logo" class="-ml-[5px] size-16 text-(--social-card-logo-color)" />
        <span
          class="text-[44px] leading-none font-semibold text-(--social-card-muted-color) [text-box:trim-both_cap_alphabetic]"
        >
          Kirby Tools
        </span>
      </div>
    </div>

    <!-- The frame keeps its height, so a Tagline that wraps takes its room from the header and lifts the title. -->
    <div
      class="flex-none rounded-t-[12px] border-b-0 border-transparent shadow-[0_0_140px] shadow-primary-500/30"
      :class="isWide ? 'mx-[75px] h-[380px] border-4' : 'mx-[100px] h-[640px] border-6'"
    >
      <!-- Chrome clips each layer on its own and leaves a light seam in the corners; a no-op mask clips the subtree in one pass. -->
      <div
        class="relative h-full overflow-hidden mask-[linear-gradient(#000_0_0)]"
        :class="isWide ? 'rounded-t-[8px]' : 'rounded-t-[6px]'"
      >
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
.social-card {
  --social-card-wash-color: oklch(from var(--ui-color-primary-700) l calc(c * 0.7) h);
  /* Below the title's chroma, so it recedes behind the title. */
  --social-card-muted-color: oklch(
    from var(--ui-color-primary-200) calc(l * 0.94) calc(c * 0.45) h
  );
  /* Desaturated by a quarter, so the logo carries the product's hue without lighting up as a third color beside the near-neutral text. */
  --social-card-logo-color: oklch(from var(--ui-color-primary-400) calc(l * 1.02) calc(c * 0.75) h);
  /* The ground keeps the product's hue, so the wash fades into a shade of it rather than a neutral black. */
  background: oklch(from var(--ui-color-primary-950) calc(l * 0.72) calc(c * 0.55) h);
}

/* Eased stops, since a linear ramp's kink where it ends reads as an edge. Stops from Andreas Larsen's "Easing Linear Gradients" on CSS-Tricks. */
.social-card-wash {
  background-image: linear-gradient(
    to bottom,
    oklch(from var(--social-card-wash-color) l c h / 0.8) 0%,
    oklch(from var(--social-card-wash-color) l c h / 0.59) 19%,
    oklch(from var(--social-card-wash-color) l c h / 0.433) 34%,
    oklch(from var(--social-card-wash-color) l c h / 0.306) 47%,
    oklch(from var(--social-card-wash-color) l c h / 0.222) 56.5%,
    oklch(from var(--social-card-wash-color) l c h / 0.155) 65%,
    oklch(from var(--social-card-wash-color) l c h / 0.101) 73%,
    oklch(from var(--social-card-wash-color) l c h / 0.06) 80.2%,
    oklch(from var(--social-card-wash-color) l c h / 0.034) 86.1%,
    oklch(from var(--social-card-wash-color) l c h / 0.017) 91%,
    oklch(from var(--social-card-wash-color) l c h / 0.006) 95.2%,
    oklch(from var(--social-card-wash-color) l c h / 0.002) 98.2%,
    transparent 100%
  );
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
