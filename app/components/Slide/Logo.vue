<script setup lang="ts">
import { PRODUCTS } from '#shared/products'
import { SLIDE_PRODUCT_IDS, slideGround } from '#shared/slides'
</script>

<template>
  <div
    class="flex h-full flex-col justify-between p-(--slide-margin) text-(--slide-ink) [--slide-margin:88px]"
  >
    <UIcon
      name="i-tools-logo"
      class="-ml-[calc(var(--slide-margin)/16)] size-(--slide-margin) text-primary"
    />
    <div>
      <div
        class="-ml-[0.022em] font-display text-[230px] leading-none tracking-[-0.01em] whitespace-nowrap [text-box:trim-both_cap_alphabetic]"
      >
        Kirby Tools
      </div>
      <ul class="mt-[103px] grid grid-cols-3 border-t-[1.5px] border-(--slide-ink) pt-7">
        <li
          v-for="productId in SLIDE_PRODUCT_IDS"
          :key="productId"
          class="flex items-center gap-3.5 text-[26px] leading-none font-medium tracking-[-0.015em]"
        >
          <span
            class="size-5.5 rounded-full border-[1.5px] border-(--slide-ink)"
            :style="{ backgroundColor: slideGround(productId) }"
          />
          {{ PRODUCTS[productId].label }}
        </li>
      </ul>
    </div>
  </div>
</template>
