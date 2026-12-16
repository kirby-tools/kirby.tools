<script setup lang="ts">
/* eslint-disable perfectionist/sort-imports -- Kirby's own order decides
   which rules win. */

// Imported here rather than in the layer's plugin, so only pages that show a
// Mock carry Kirby's stylesheet.
import '#kirby-panel/styles/config.css'
import '#kirby-panel/styles/reset.css'
import '#kirby-panel/components/View/Panel.vue?vue&type=style&index=0&lang.css'
// The `--item-*` tokens `k-choice-input` and `k-empty` read.
import '#kirby-panel/components/Collection/Item.vue?vue&type=style&index=0&lang.css'
// The `--overlay-color-*` tokens the portal dims the page with.
import '#kirby-panel/components/Layout/Overlay.vue?vue&type=style&index=0&lang.css'
import '#kirby-panel/styles/utilities.css'
import { extensions } from '#panel-mock/extensions'

withDefaults(
  defineProps<{
    label?: string
    isDialogModal?: boolean
  }>(),
  { isDialogModal: true },
)

const emit = defineEmits<{ cancel: [] }>()

const isInert = inject(panelMockInertKey, false)
const isFramed = inject(panelMockFramedKey, false)

// Kirby's dropdown is a modal `<dialog>`: Escape and a press outside of it
// close the dropdown and reach nothing behind it.
function cancelFromBackdrop(event: MouseEvent) {
  if (!(event.currentTarget as HTMLElement).querySelector('.k-picklist-dropdown')) emit('cancel')
}

function cancelFromKeyboard(event: KeyboardEvent) {
  if (!(event.target as HTMLElement).closest('.k-dropdown')) emit('cancel')
}
</script>

<template>
  <figure
    class="panel-mock"
    :class="isFramed ? 'h-full' : 'my-6 rounded-(--ui-radius) border border-default'"
  >
    <!-- As tall as a Window's tab strip, in its tabs' size. Kirby redeclares
         `--font-sans` on `.panel-mock`, so the chrome reads Tailwind's
         `--default-font-family`, resolved at the document root. -->
    <figcaption
      v-if="!isFramed"
      class="panel-mock-chrome flex h-11 items-center gap-1.5 border-b border-default bg-default px-3 font-(family-name:--default-font-family) text-sm font-medium text-highlighted"
    >
      <k-icon type="kirby" class="size-4" />
      <span>Kirby Panel</span>
      <span v-if="label" class="ms-auto text-dimmed">{{ label }}</span>
      <slot name="chrome" />
    </figcaption>

    <div class="k-panel" :class="isFramed && 'h-full'" data-theme="system" :inert="isInert">
      <div class="panel-mock-stage" :class="isFramed && 'h-full'">
        <!-- Kirby's overlay is a `<dialog>` opened with `showModal()`, so the
             platform inerts the view behind it. Nothing here is in the top
             layer. The view keeps its wrapper without a dialog, so one that
             opens or closes leaves the view mounted. -->
        <div class="panel-mock-view" :inert="!!$slots.dialog && isDialogModal">
          <slot />
        </div>

        <!-- Kirby's dialog takes focus as it opens, so Escape cancels it.
             A Mock's dialog takes it only when the reader opens it, and
             answers Escape once the reader is in it. -->
        <div
          v-if="$slots.dialog"
          class="panel-mock-portal"
          :data-modal="isDialogModal"
          @mousedown.self="cancelFromBackdrop"
          @keydown.esc="cancelFromKeyboard"
        >
          <slot name="dialog" />
        </div>
      </div>

      <slot name="sidebar" />
    </div>

    <!-- Where `k-icon` resolves a plugin icon: a `<use>` pointing at a symbol
         the Panel inlines into its own document. -->
    <svg hidden aria-hidden="true">
      <symbol
        v-for="(body, name) in extensions.icons"
        :id="`icon-${name}`"
        :key="name"
        viewBox="0 0 24 24"
        v-html="body"
      />
    </svg>
  </figure>
</template>

<style>
/* The class Kirby's stylesheet is scoped to: everything it puts on `:root`,
   `html` and `body` lands here instead. */
.panel-mock {
  /* Kirby's sheet stacks a Panel against the viewport – `.k-header` alone sits
     at `z-index: 300`, which outranks the docs navigation. */
  isolation: isolate;
  overflow: clip;
}

/* Kirby only ever declares `color-scheme: dark`, because a Panel sits in a
   document that is otherwise light. Here the page around it may be either. */
:root:not(.dark) .panel-mock {
  color-scheme: light;
}

/* `display: contents` drops the box, not the node: a rule about what the stage
   holds names the wrapper, `:has(> .panel-mock-view > …)`. */
.panel-mock .panel-mock-view {
  display: contents;
}

/* Kirby opens its portal over the viewport; a Mock's Panel reaches no further
   than the stage. */
.panel-mock .panel-mock-portal {
  position: absolute;
  inset: 0;
  z-index: var(--z-dialog);
  display: flex;
  /* `.k-overlay[open]` also sets `overscroll-behavior: contain`, against a
     viewport it fills. Kept here, it would stop the page under a pointer over
     the stage even when nothing overflows. */
  overflow: auto;
  /* In place of `--dialog-margin`, which Kirby sizes for a viewport: the dialog
     keeps the inset of everything else on the stage. */
  padding: var(--panel-stage-inset);
}

.panel-mock .panel-mock-portal > * {
  margin: auto;
}

/* Kirby dims the page in its overlay's portal. An overlay with a lighter dim
   redeclares the token, as Kirby's drawer does. */
.panel-mock .panel-mock-portal[data-modal='true'] {
  background: var(--overlay-color-back);
}

.panel-mock .panel-mock-portal[data-modal='false'] {
  pointer-events: none;
}

.panel-mock .panel-mock-portal[data-modal='false'] > * {
  pointer-events: auto;
}

/* `field-sizing` stands in for Kirby's `$library.autosize` where the browser
   has it. Autosize measures an empty textarea at its default two rows, which
   `field-sizing` ignores, so the minimum is two lines plus
   `--input-padding-multiline` above and below. */
.panel-mock .k-textarea-input-native {
  field-sizing: content;
  min-height: calc(2lh + 0.95rem);
  overflow: hidden;
}

@media (pointer: coarse) {
  .panel-mock .k-textarea-input-native {
    min-height: calc(2lh + 0.75rem);
  }
}

/* Kirby's view buttons, `k-table` and the Mock's own view-header rule query a
   container. In the Panel that is the view; here it is a box inside a page, so
   the stage establishes one. */
.panel-mock .panel-mock-stage {
  /* The anchor for what Kirby fixes to the viewport: the dialog portal and
     the notification. */
  position: relative;
  container-type: inline-size;
  container-name: panel-stage;
  --panel-stage-inset: var(--spacing-4);
  padding: var(--panel-stage-inset);
  background: var(--panel-color-back);
}
</style>
