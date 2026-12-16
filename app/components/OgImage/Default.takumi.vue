<script setup lang="ts">
import { computed } from 'vue'
import { isProductId, PRODUCTS } from '#shared/products'
import { DEFAULT_THEME_COLOR, THEME_COLORS } from '#shared/theme'
import { createFaviconDataUri } from '~/utils/favicon'

const props = withDefaults(
  defineProps<{
    title?: string
    description?: string
    headline?: string
    productId?: string
  }>(),
  {
    title: 'Kirby Tools',
    description: 'AI, Translation & SEO Plugins for Kirby CMS',
    headline: undefined,
    productId: undefined,
  },
)

// Wide enough where the headline sits for the longest Product name to stay inside the light.
const BEAM_CLIP_PATH = 'polygon(410px 0, 790px 0, 1150px 600px, 50px 600px)'

// nuxt-og-image lists the declared props from the script bindings, so a local
// named like a prop hides that prop from the renderer.
const product = computed(() =>
  isProductId(props.productId) ? PRODUCTS[props.productId] : undefined,
)
const resolvedHeadline = computed(() => props.headline ?? product.value?.name ?? 'Kirby Tools')
const color = computed(() => THEME_COLORS[product.value?.color ?? DEFAULT_THEME_COLOR])
// Past this length the title wraps to a third line at full size and pushes the description into the footer.
const isLongTitle = computed(() => props.title.length > 60)
</script>

<template>
  <div class="relative flex h-full w-full overflow-hidden bg-stone-950">
    <!-- The home page's Spotlight, a glow above the edge and a beam widening downward, over a dot grid. -->
    <div
      class="absolute inset-0 opacity-20"
      :style="{
        backgroundImage: `radial-gradient(circle, ${color.tints[300]} 1.1px, transparent 1.5px)`,
        backgroundSize: '14px 14px',
        maskImage: 'radial-gradient(ellipse 70% 90% at 50% 0%, black 10%, transparent 75%)',
      }"
    />
    <!-- The ground again under the beam, so the light falls on a clean surface rather than on the dots. -->
    <div class="absolute inset-0 bg-stone-950" :style="{ clipPath: BEAM_CLIP_PATH }" />
    <div
      class="absolute -top-[520px] left-[150px] size-[900px] opacity-[0.38]"
      :style="{ background: `radial-gradient(circle, ${color.hex} 0%, transparent 65%)` }"
    />
    <div
      class="absolute inset-0 opacity-[0.26]"
      :style="{
        background: `linear-gradient(to bottom, ${color.hex} 0%, transparent 78%)`,
        clipPath: BEAM_CLIP_PATH,
      }"
    />
    <div
      class="absolute inset-x-0 top-0 h-[2px]"
      :style="{
        background: `linear-gradient(to right, transparent, ${color.tints[400]}, transparent)`,
      }"
    />

    <!-- `relative` lifts the content above the decoration in CSS paint order. The type sizes hold up at the roughly 500px a feed shows the card at. -->
    <div
      class="relative flex h-full w-full flex-col items-center px-20 pt-[60px] pb-[44px] text-center"
    >
      <div class="flex flex-row items-center gap-3.5">
        <img :src="createFaviconDataUri(color.tints[400])" width="36" height="36" />
        <div class="text-[28px] font-semibold" :style="{ color: color.tints[300] }">
          {{ resolvedHeadline }}
        </div>
      </div>
      <div class="flex-1" />
      <h1
        class="m-0 font-display leading-none font-normal tracking-[-0.01em] text-balance"
        :class="isLongTitle ? 'text-[76px]' : 'text-[92px]'"
        :style="{ color: color.tints[100] }"
      >
        {{ title }}
      </h1>
      <p
        class="mt-7 line-clamp-3 max-w-[1000px] text-[34px] leading-snug text-pretty text-stone-300"
      >
        {{ description }}
      </p>
      <div class="flex-1" />
      <div class="text-2xl font-semibold text-stone-500">kirby.tools</div>
    </div>
  </div>
</template>
