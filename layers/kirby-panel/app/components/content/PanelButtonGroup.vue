<script setup lang="ts">
defineProps<{
  buttons?: Record<string, unknown>[]
  variant?: string
}>()
</script>

<template>
  <k-button-group v-bind="{ buttons, variant }" />
</template>
