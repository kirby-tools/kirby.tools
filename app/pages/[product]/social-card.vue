<script setup lang="ts">
import type { ProductId } from '#shared/products'
import { isProductId } from '#shared/products'

definePageMeta({
  layout: false,
  standalone: true,
  validate(route) {
    const product = 'product' in route.params ? route.params.product : undefined
    return import.meta.dev && typeof product === 'string' && isProductId(product)
  },
})

const route = useRoute()
const productId = computed(() => route.params.product as ProductId)

useSeoMeta({ title: 'Social Card' })
</script>

<template>
  <SocialCard :product-id="productId" />
</template>
