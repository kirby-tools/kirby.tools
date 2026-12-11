import type { InjectionKey, Ref } from 'vue'

/** The field a `PanelInput` sits in, which reads back the value for its counter. */
export const panelFieldKey: InjectionKey<{
  id: string
  type: Ref<PanelFieldType>
  value: Ref<string | undefined>
}> = Symbol('kirby-panel.field')

/** A host's claim that its Mock is there to be read, not used. */
export const panelMockInertKey: InjectionKey<boolean> = Symbol('kirby-panel.mock-inert')

/** A host's claim that the Mock needs no frame of its own, so the Mock drops its frame and chrome bar and fills the host. */
export const panelMockFramedKey: InjectionKey<boolean> = Symbol('kirby-panel.mock-framed')

/** A host's claim that a dropdown inside it starts open. */
export const panelDropdownOpenKey: InjectionKey<boolean> = Symbol('kirby-panel.dropdown-open')

/** A host's claim that a picklist dropdown inside it starts open, so its Mock shows the list without a click. */
export const panelPicklistDropdownOpenKey: InjectionKey<boolean> = Symbol(
  'kirby-panel.picklist-dropdown-open',
)

/** A host's claim about the side of its opener a picklist dropdown inside it hangs on, which Kirby measures the viewport for. */
export const panelPicklistDropdownAlignYKey: InjectionKey<'top' | 'bottom'> = Symbol(
  'kirby-panel.picklist-dropdown-align-y',
)
