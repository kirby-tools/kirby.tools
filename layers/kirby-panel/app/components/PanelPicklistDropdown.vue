<script setup lang="ts">
import '#kirby-panel/components/Dropdowns/PicklistDropdown.vue?vue&type=style&index=0&lang.css'

defineProps<{
  options?: PanelPicklistOption[]
  value?: string[]
  alignX?: 'start' | 'end'
  alignY?: 'top' | 'bottom'
}>()

const emit = defineEmits<{ escape: []; input: [value: string[]] }>()
</script>

<template>
  <!-- Kirby's dropdown is a `<dialog>`, which the browser closes on Escape. -->
  <div
    class="panel-dropdown k-dropdown k-picklist-dropdown"
    :class="alignY !== 'top' && 'top-full'"
    :data-align-x="alignX"
    :data-align-y="alignY"
    @keydown.esc="emit('escape')"
  >
    <k-picklist-input
      :options="options"
      :value="value"
      @escape="emit('escape')"
      @input="emit('input', $event)"
    />
  </div>
</template>
