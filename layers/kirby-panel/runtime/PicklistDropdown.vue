<script setup lang="ts">
import type { ComponentPublicInstance } from 'vue'
import type { PanelPicklistOption } from '../app/types/kirby'
import { useEventListener } from '@vueuse/core'
import { inject, ref, useTemplateRef } from 'vue'
import PanelPicklistDropdown from '../app/components/PanelPicklistDropdown.vue'
import {
  panelPicklistDropdownAlignYKey,
  panelPicklistDropdownOpenKey,
} from '../app/utils/injection-keys'

defineOptions({ inheritAttrs: false })

// Kirby's own opens as a modal `<dialog>` its script positions at the opener;
// this one renders at the opener in flow, as `PanelPicklistDropdown` does.
defineProps<{ options?: PanelPicklistOption[]; value?: string[] }>()

const emit = defineEmits<{ input: [value: string[]] }>()

const dropdown = useTemplateRef<ComponentPublicInstance>('dropdown')
const isOpen = ref(inject(panelPicklistDropdownOpenKey, false))
const alignY = inject(panelPicklistDropdownAlignYKey, 'bottom')

// Kirby closes a dropdown on a click outside of it. One on the opener, the
// element before the dropdown, toggles it instead. A click outside the Mock's
// Panel leaves alone a dropdown the Mock holds open for the page.
useEventListener(
  () => (dropdown.value?.$el as HTMLElement | undefined)?.closest('.k-panel'),
  'click',
  (event) => {
    const element: HTMLElement = dropdown.value!.$el
    const target = event.target as Node
    if (element.contains(target) || element.previousElementSibling?.contains(target)) return
    isOpen.value = false
  },
  { capture: true },
)

// Kirby's `<dialog>` hands the focus back to the opener as it closes.
function closeFromKeyboard() {
  const opener = dropdown.value?.$el.previousElementSibling as HTMLElement | null
  isOpen.value = false
  opener?.focus()
}

defineExpose({
  open: () => (isOpen.value = true),
  close: () => (isOpen.value = false),
  toggle: () => (isOpen.value = !isOpen.value),
})
</script>

<template>
  <PanelPicklistDropdown
    v-if="isOpen"
    ref="dropdown"
    :options="options"
    :value="value"
    :align-y="alignY"
    @escape="closeFromKeyboard"
    @input="emit('input', $event)"
  />
</template>
