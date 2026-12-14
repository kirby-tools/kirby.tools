<script setup lang="ts">
import type { ProductId } from '#shared/products'
import { computed } from 'vue'
import { PRODUCTS } from '#shared/products'
import { DEFAULT_THEME_COLOR, THEME_COLORS } from '#shared/theme'
import { createFaviconDataUri } from '~/utils/favicon'

const props = defineProps<{
  title: string
  description: string
  productId: ProductId
}>()

const product = computed(() => PRODUCTS[props.productId])
const color = computed(() => THEME_COLORS[product.value.color ?? DEFAULT_THEME_COLOR])
</script>

<template>
  <div class="relative flex h-full w-full overflow-hidden bg-stone-950">
    <!-- A glow rising from the bottom edge, behind a frame of hairlines with dots fading in toward it. -->
    <div
      class="absolute top-[330px] -left-[100px] h-[640px] w-[1400px] opacity-[0.55]"
      :style="{
        background: `radial-gradient(ellipse at center, ${color.hex} 0%, transparent 70%)`,
      }"
    />
    <div
      class="absolute inset-x-[48px] inset-y-[32px] opacity-[0.12]"
      :style="{
        backgroundImage: 'radial-gradient(circle, #d6d3d1 1px, transparent 1.4px)',
        backgroundSize: '12px 12px',
        maskImage: 'linear-gradient(to bottom, transparent 20%, black 100%)',
      }"
    />
    <div class="absolute inset-y-0 left-[48px] w-px bg-stone-800" />
    <div class="absolute inset-y-0 right-[48px] w-px bg-stone-800" />
    <div class="absolute inset-x-0 top-[32px] h-px bg-stone-800" />
    <div
      class="absolute inset-x-0 bottom-[32px] h-px"
      :style="{ background: `linear-gradient(to right, #292524, ${color.tints[400]}, #292524)` }"
    />

    <!-- `relative` lifts the content above the decoration in CSS paint order. -->
    <div class="relative flex h-full w-full flex-col px-[96px] py-[76px]">
      <div class="flex flex-row items-center gap-3">
        <img :src="createFaviconDataUri(color.tints[400])" width="30" height="30" />
        <div class="text-[22px] font-semibold" :style="{ color: color.tints[400] }">
          {{ product.name }}
        </div>
      </div>
      <div class="flex flex-1 flex-col justify-center">
        <h1
          class="m-0 font-display text-[100px] leading-none font-normal tracking-[-0.01em]"
          :style="{ color: color.tints[100] }"
        >
          {{ title }}
        </h1>
        <p class="mt-5 line-clamp-2 max-w-[960px] text-[28px] leading-snug text-stone-400">
          {{ description }}
        </p>
      </div>
    </div>
  </div>
</template>
