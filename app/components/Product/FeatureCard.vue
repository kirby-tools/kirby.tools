<script setup lang="ts">
defineProps<{
  name: string
  title: string
  description: string
  to?: string
  target?: string
  wide?: boolean
}>()

provide(panelMockInertKey, true)
</script>

<template>
  <UPageCard
    variant="subtle"
    reverse
    :title="title"
    :description="description"
    :to="to"
    :target="target"
    class="product-feature-card"
    :class="wide && 'sm:col-span-2'"
    :ui="{
      root: 'overflow-hidden bg-muted',
      container: 'gap-0 p-0 sm:p-0',
      wrapper: 'border-t border-accented p-4 sm:p-6',
    }"
  >
    <template #leading>
      <p class="text-sm text-muted">{{ name }}</p>
    </template>

    <div class="relative overflow-clip" :class="wide ? 'min-h-96' : 'min-h-72'">
      <div class="absolute inset-0">
        <slot />
      </div>
    </div>
  </UPageCard>
</template>

<style>
/* A card shows its Mock edge to edge, with the chrome but without the frame
   `PanelMock` draws around a Mock in prose. */
.product-feature-card .panel-mock {
  display: flex;
  flex-direction: column;
  height: 100%;
  margin: 0;
  border: 0;
  border-radius: 0;
}

.product-feature-card .panel-mock .k-panel {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
}

/* Clipped to the card rather than grown to its content, so a dialog aligns to
   what the card shows of the stage. `clip` rather than `hidden`: the crop is
   not a scroll port, and nothing may scroll it back into view. */
.product-feature-card .panel-mock-stage {
  flex: 1;
  min-height: 0;
  overflow: clip;
}
</style>
