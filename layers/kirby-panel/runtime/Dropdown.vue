<script setup lang="ts">
import type { ComponentPublicInstance } from 'vue'
import { useEventListener } from '@vueuse/core'
import { inject, ref, useTemplateRef } from 'vue'
import KirbyDropdown from '#kirby-panel/components/Dropdowns/Dropdown.vue'
import PanelDropdown from '../app/components/PanelDropdown.vue'
import { panelDropdownOpenKey } from '../app/utils/injection-keys'

defineOptions({ inheritAttrs: false })

defineProps<{ alignY?: 'top' | 'bottom' }>()

// Kirby's own is a modal `<dialog>` its script positions at the opener on a
// click, so one a Mock holds open is a `PanelDropdown` until then.
const isHeldOpen = ref(inject(panelDropdownOpenKey, false))
const heldDropdown = useTemplateRef<ComponentPublicInstance>('heldDropdown')
const dropdown = useTemplateRef<InstanceType<typeof KirbyDropdown>>('dropdown')

// Kirby closes a dropdown on any click, inside or outside of it, and its
// opener toggles it.
useEventListener(
  () => (heldDropdown.value?.$el as HTMLElement | undefined)?.closest('.k-panel'),
  'click',
  (event) => {
    const opener = (heldDropdown.value!.$el as HTMLElement).previousElementSibling
    if (!opener?.contains(event.target as Node)) isHeldOpen.value = false
  },
  { capture: true },
)

defineExpose({
  open: (opener?: HTMLElement) => dropdown.value?.open(opener),
  close() {
    isHeldOpen.value = false
    dropdown.value?.close()
  },
  toggle(opener?: HTMLElement) {
    if (isHeldOpen.value) isHeldOpen.value = false
    else dropdown.value?.toggle(opener)
  },
  focus: (index?: number) => dropdown.value?.focus(index),
})
</script>

<template>
  <PanelDropdown v-if="isHeldOpen" ref="heldDropdown" :align-y="alignY" :class="$attrs.class">
    <slot />
  </PanelDropdown>
  <KirbyDropdown v-else ref="dropdown" :align-y="alignY" v-bind="$attrs">
    <template v-for="(_, name) in $slots" #[name]="scope">
      <slot :name="name" v-bind="scope" />
    </template>
  </KirbyDropdown>
</template>
