<script setup lang="ts">
import '#kirby-panel/components/Dropdowns/PicklistDropdown.vue?vue&type=style&index=0&lang.css'

defineProps<{
  options?: PanelPicklistOption[]
  value?: string[]
  alignX?: 'start' | 'end'
  alignY?: 'top' | 'bottom'
}>()

const emit = defineEmits<{ input: [value: string[]] }>()
</script>

<template>
  <div
    class="panel-dropdown k-dropdown k-picklist-dropdown"
    :class="alignY !== 'top' && 'top-full'"
    :data-align-x="alignX"
    :data-align-y="alignY"
  >
    <k-picklist-input :options="options" :value="value" @input="emit('input', $event)" />
  </div>
</template>
