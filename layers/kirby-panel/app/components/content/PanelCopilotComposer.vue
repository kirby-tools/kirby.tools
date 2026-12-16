<script setup lang="ts">
import type { FilePreview, InsertOption } from '#kirby-plugin/copilot'
import {
  ComposerBody,
  createComposerLabels,
  createInsertOptions,
  createSessionBarLabels,
  findPromptTokens,
  SessionBar,
} from '#kirby-plugin/copilot'
import { translate } from '#panel-mock/translate'
// Where `--dialog-rounded` and `--dialog-shadow` are declared.
import '#kirby-panel/components/Dialogs/Dialog.vue?vue&type=style&index=0&lang.css'

const props = defineProps<{
  userPrompt?: string
  /** The resolved prompt, which the plugin fills in from the page. */
  preview?: string
  previewOpen?: boolean
  filePreviews?: FilePreview[]
  fields?: PanelFieldProps[]
  selection?: string
  /**
   * The one dropdown the Mock shows open. A prop rather than a slot, because MDC
   * binds a named slot to the outermost open component.
   */
  dropdown?: PanelCopilotComposerDropdown
  session?: PanelCopilotComposerSession
  /** The field a composer without `fields` writes to. */
  sinkFieldName?: string
  /** Only for a composer the reader opens: one shown on load would take the page's focus. */
  autofocus?: boolean
  /** A drawn caret with the plugin's focus outline, for a Mock that types the prompt without taking the focus. */
  hasCaret?: boolean
}>()

const emit = defineEmits<{
  cancel: []
  step: [offset: -1 | 1]
  retry: []
  stop: []
  submit: [value: { selectedFieldNames: string[] }]
}>()

const LABELS = createComposerLabels(translate)
const SESSION_BAR_LABELS = createSessionBarLabels(translate)
const INSERT_OPTIONS = createInsertOptions(translate)

// In the plugin's toolbar order.
const TOOLS = [
  { under: 'placeholders', icon: 'copilot-text-snippet' },
  { under: 'templates', icon: 'bookmark' },
  { under: 'history', icon: 'clock' },
] as const

const KNOWN_SKILLS = { has: () => true }
// A skill reference without its id yet, at the caret, where the plugin opens
// its suggestions.
const SKILL_TRIGGER = '@skill://'

provide(panelPicklistDropdownOpenKey, props.dropdown?.under === 'fields')
// The plugin docks the composer at the bottom of the Panel, which leaves no
// room below an opener, so Kirby opens every dropdown of it upward.
provide(panelPicklistDropdownAlignYKey, 'top')

const root = useTemplateRef<HTMLElement>('root')
const editor = useTemplateRef<HTMLElement>('editor')
const selectedFieldNames = ref(
  props.dropdown?.under === 'fields' ? [...(props.dropdown.value ?? [])] : [],
)
const insertOption = ref<InsertOption['value']>('replace')
const { notification, open: openNotification, close: closeNotification } = usePanelNotification()

// With the original on screen, a prompt starts over as a first prompt.
const isRevising = computed(
  () => props.session !== undefined && (props.session.index >= 0 || !!props.session.isRunning),
)

// The Mock types no further than the prompt's end, so that is where a trigger sits.
const tokens = computed(() => {
  const prompt = props.userPrompt ?? ''
  const parts: { text: string; className?: string; isTrigger?: boolean }[] = []
  let index = 0

  for (const { from, to, className } of findPromptTokens(prompt, KNOWN_SKILLS)) {
    parts.push({ text: prompt.slice(index, from) }, { text: prompt.slice(from, to), className })
    index = to
  }

  const rest = prompt.slice(index)
  if (rest.endsWith(SKILL_TRIGGER)) {
    parts.push(
      { text: rest.slice(0, -SKILL_TRIGGER.length) },
      { text: SKILL_TRIGGER, isTrigger: true },
    )
  } else {
    parts.push({ text: rest })
  }

  return parts.filter((part) => part.text)
})

const placeholder = computed(() => {
  if (isRevising.value) return LABELS.followUp

  return props.selection
    ? `${translate('johannschopplich.copilot.prompt.placeholder')} (${translate('johannschopplich.copilot.prompt.selectionContext')})`
    : translate('johannschopplich.copilot.prompt.placeholder')
})

// The plugin previews a prompt only once it holds a placeholder to resolve.
const hasPlaceholders = computed(() =>
  tokens.value.some((token) => token.className === 'k-copilot-token-placeholder'),
)

const placeholderFields = computed(() => [
  { name: 'title', label: translate('title') },
  ...(props.fields ?? []),
])

// The plugin shows the history button once a prompt is stored.
const recentPrompts = computed(() =>
  props.dropdown?.under === 'history'
    ? (props.dropdown.options ?? []).flatMap((option) =>
        option !== '-' && option.text ? [option.text] : [],
      )
    : [],
)

// Kirby's dropdown keeps its open state internal and places itself by
// measuring its opener, so a Mock that shows a toolbar dropdown open repeats
// the buttons up to its opener as invisible placeholders and hangs the items
// above them.
const toolsThroughOpener = computed(() => {
  const under = props.dropdown?.under
  const openIndex = TOOLS.findIndex((tool) => tool.under === under)
  return openIndex === -1 ? [] : TOOLS.slice(0, openIndex + 1)
})

const dropdownProps = computed(() => {
  if (!props.dropdown || props.dropdown.under === 'fields') return
  const { under, ...rest } = props.dropdown
  return rest
})

// Room for the dropdown, which floats over the view above the composer in the
// Panel and would be clipped by a Mock that stages the composer alone. The
// field picker opens and closes, so its room is kept while it is closed.
const dropdownRoom = computed(() => {
  const dropdown: PanelCopilotComposerDropdown | undefined =
    props.dropdown ?? (props.fields?.length ? { under: 'fields' } : undefined)
  if (!dropdown) return undefined

  // Every dropdown but the typeahead hangs from the toolbar row, so the
  // composer above that row already covers the lower part of the list.
  const toolbarRowHeight = 'var(--button-height) + var(--spacing-2)'

  // The field picker is a picklist: a search field over a rule, then rows that
  // Kirby sets 2px apart and caps on their own.
  if (dropdown.under === 'fields') {
    const rows = props.fields?.length ?? 0
    const header = '2 * var(--dropdown-padding) + var(--button-height) + 1px'
    const body = `${rows} * var(--button-height) + ${Math.max(rows - 1, 0)} * 2px + 2 * var(--dropdown-padding)`

    return {
      minHeight: `calc(${header} + min(${body}, var(--panel-dropdown-cap)) + ${toolbarRowHeight})`,
    }
  }

  const options = dropdown.options ?? []
  const separators = options.filter((option) => option === '-').length
  // Kirby's separator is a 1px rule with 0.5rem of margin on each side.
  const height = `${options.length - separators} * var(--height-sm) + ${separators} * (1rem + 1px) + 2 * var(--dropdown-padding)`

  // The typeahead hangs from the trigger in the editor, which can sit in the
  // first line of the composer. It caps its own list the way
  // `SkillSuggestDropdown` does.
  if (dropdown.under === 'skills') {
    return { paddingTop: `min(${height}, 16rem)` }
  }

  return {
    minHeight: `calc(min(${height}, var(--panel-dropdown-cap)) + ${toolbarRowHeight})`,
  }
})

onMounted(() => {
  if (props.autofocus) editor.value?.focus({ preventScroll: true })
})

// The plugin outlines the fields a prompt writes to, and pulses the outline
// while a run fills them.
watchPostEffect((onCleanup) => {
  const stage = root.value?.closest('.panel-mock-stage')
  const names = props.fields
    ? selectedFieldNames.value
    : props.sinkFieldName
      ? [props.sinkFieldName]
      : []
  const elements = names.flatMap(
    (name) => stage?.querySelector<HTMLElement>(`.k-field-name-${name}`) ?? [],
  )

  for (const element of elements) {
    element.dataset.copilotSink = props.session?.isRunning ? 'generating' : ''
  }

  onCleanup(() => {
    for (const element of elements) delete element.dataset.copilotSink
  })
})

function submit() {
  if (!props.userPrompt?.trim()) return

  if (props.fields?.length && selectedFieldNames.value.length === 0) {
    openNotification({
      icon: 'info',
      text: translate('johannschopplich.copilot.selectFields'),
      theme: 'info',
    })
    return
  }

  emit('submit', { selectedFieldNames: selectedFieldNames.value })
}
</script>

<template>
  <div
    ref="root"
    class="panel-copilot-composer flex w-full max-w-[44rem] flex-col justify-end"
    :style="dropdownRoom"
  >
    <!-- The plugin's composer is a `<dialog>` fixed to the viewport, modal for
         a first prompt. A Mock's Panel reaches no further than the stage, so
         the box stays in flow, free of the viewport's height, and takes the
         layout the plugin gives an `[open]` dialog. -->
    <div
      class="k-copilot-composer relative inset-auto flex max-h-none w-full flex-col"
      :data-modal="!session"
      :data-revising="isRevising"
      :data-caret="hasCaret"
      :data-open-tool="toolsThroughOpener.length ? dropdown?.under : undefined"
    >
      <SessionBar
        v-if="session && (session.count > 0 || session.isRunning)"
        :labels="SESSION_BAR_LABELS"
        :prompt="session.isRetry ? SESSION_BAR_LABELS.retry : session.prompt"
        :index="session.index"
        :count="session.count"
        :is-running="session.isRunning"
        @step="emit('step', $event)"
        @retry="emit('retry')"
        @stop="emit('stop')"
        @done="emit('cancel')"
      />
      <k-button
        v-else-if="session"
        class="k-copilot-composer-close"
        icon="cancel-small"
        size="xs"
        :title="translate('close')"
        @click="emit('cancel')"
      />

      <!-- Inert while the Mock holds a dropdown open, which would otherwise sit
           under the plugin's own that a click opens as a modal. -->
      <ComposerBody
        v-model:selected-field-names="selectedFieldNames"
        v-model:insert-option="insertOption"
        :labels="isRevising ? { ...LABELS, generate: LABELS.revise } : LABELS"
        :prompt="userPrompt"
        :preview="hasPlaceholders ? preview : undefined"
        :preview-open="previewOpen"
        :file-previews="filePreviews"
        :fields="fields"
        :selection="session ? undefined : selection"
        :insert-options="INSERT_OPTIONS"
        :placeholder-fields="placeholderFields"
        :recent-prompts="recentPrompts"
        :inert="dropdownProps !== undefined"
        @submit="submit"
      >
        <!-- Stands in for the plugin's prompt editor, which needs ProseMirror and a live view. -->
        <div class="k-copilot-prompt-editor">
          <div
            ref="editor"
            tabindex="-1"
            class="ProseMirror"
            @keydown.meta.enter="submit"
            @keydown.ctrl.enter="submit"
          >
            <template v-for="(token, index) in tokens" :key="index">
              <span v-if="token.isTrigger" class="relative"
                >{{ token.text
                }}<PanelDropdown
                  v-if="dropdown?.under === 'skills'"
                  v-bind="dropdownProps"
                  align-y="top"
                  class="-mt-(--spacing-1) max-h-[16rem] max-w-[24rem] min-w-[14rem] overflow-y-auto" /></span
              ><span v-else :class="token.className">{{ token.text }}</span>
            </template>
            <span v-if="hasCaret" class="-me-px border-e" /><span
              v-if="!userPrompt"
              class="text-[color:var(--color-text-dimmed)]"
              >{{ placeholder }}</span
            >
          </div>
        </div>

        <div
          v-if="toolsThroughOpener.length"
          class="absolute inset-x-0 bottom-(--spacing-2) flex items-center gap-(--spacing-1) px-(--spacing-2)"
        >
          <k-button icon="attachment" class="invisible" />
          <!-- Kirby's script keeps a dropdown inside the viewport. On a narrow
               stage the row takes the opener's place as the box the dropdown
               hangs from, which keeps it inside the composer. -->
          <span
            v-for="tool in toolsThroughOpener"
            :key="tool.under"
            class="flex @min-[40rem]/panel-stage:relative"
            :class="tool.under !== dropdown?.under && '@max-[40rem]/panel-stage:hidden'"
          >
            <k-button :icon="tool.icon" dropdown class="invisible" />
            <PanelDropdown
              v-if="tool.under === dropdown?.under"
              v-bind="dropdownProps"
              align-y="top"
              class="max-h-[var(--panel-dropdown-cap)] max-w-[30rem] min-w-[8rem] overflow-y-auto @max-[40rem]/panel-stage:left-(--spacing-2) @max-[40rem]/panel-stage:max-w-[calc(100%-2*var(--spacing-2))]"
            />
          </span>
        </div>
      </ComposerBody>
    </div>

    <PanelNotification v-if="notification" v-bind="notification" @click="closeNotification" />
  </div>
</template>

<style>
/* Kirby's cap on `.k-picklist-input-body`, where the half row leaves the tenth
   item visibly cut so the list reads as scrollable. The plugin caps its own
   dropdowns so. */
.panel-mock .panel-copilot-composer {
  --panel-dropdown-cap: calc(var(--button-height) * 9.5 + 2px * 9 + var(--dropdown-padding));
}

/* The stage stands in for the page where the composer is all there is. */
.panel-mock .panel-mock-stage:has(> .panel-mock-view > .panel-copilot-composer) {
  display: flex;
  /* Cards crop the stage taller than the composer, which `stretch` would fill. */
  align-items: safe center;
  justify-content: center;
}

/* The plugin fixes the composer to the bottom of the Panel. */
.panel-mock .panel-mock-portal > .panel-copilot-composer {
  margin-bottom: 0;
}

/* The plugin outlines the composer while its editor holds the focus. A Mock types
   the prompt without taking it, so its caret stands in for the focus. */
.panel-mock .k-copilot-composer[data-caret='true'] {
  --copilot-composer-outline: var(--input-outline-focus);
}

/* The plugin dims the page only under a first prompt, and lighter than Kirby
   dims it under a dialog: as much as under a drawer. */
.panel-mock .panel-mock-stage:has(> .panel-mock-view > .panel-copilot-composer),
.panel-mock .panel-mock-portal:has(> .panel-copilot-composer) {
  --overlay-color-back: var(--overlay-color-back-dimmed);
}

.panel-mock
  .panel-mock-stage:has(
    > .panel-mock-view > .panel-copilot-composer > .k-copilot-composer[data-modal='true']
  ) {
  background-image: linear-gradient(var(--overlay-color-back) 0 0);
}

/* The room the composer keeps for its dropdowns belongs to what is behind it:
   the view when docked, the backdrop under a first prompt. */
.panel-mock .panel-mock-stage > .panel-mock-portal > .panel-copilot-composer {
  pointer-events: none;
}

.panel-mock .panel-mock-stage > .panel-mock-portal > .panel-copilot-composer > * {
  pointer-events: auto;
}

/* The plugin drops its tool buttons below Kirby's `sm` viewport, for which a
   Mock's stage stands in. The one whose dropdown a Mock opens stays. */
@container panel-stage (width < 40rem) {
  .panel-mock
    .k-copilot-composer:not([data-open-tool='placeholders'])
    .k-button:has([data-type='copilot-text-snippet']),
  .panel-mock
    .k-copilot-composer:not([data-open-tool='templates'])
    .k-button:has([data-type='bookmark']),
  .panel-mock
    .k-copilot-composer:not([data-open-tool='history'])
    .k-button:has([data-type='clock']) {
    display: none;
  }

  .panel-mock
    .k-copilot-composer[data-open-tool='placeholders']
    .k-button:has([data-type='copilot-text-snippet']),
  .panel-mock .k-copilot-composer[data-open-tool='templates'] .k-button:has([data-type='bookmark']),
  .panel-mock .k-copilot-composer[data-open-tool='history'] .k-button:has([data-type='clock']) {
    display: inline-flex;
  }
}

/* The plugin scrolls a prompt taller than the window and fades its edges, which
   would clip the dropdowns a Mock hangs into the prompt. */
.panel-mock .k-copilot-composer .k-scrollable[data-axis] {
  overflow: visible;
  mask-image: none;
}

/* Kirby 6 places the field picker at the start of its opener, the first of the
   composer's action buttons. */
.panel-mock .k-copilot-composer :has(> .k-picklist-dropdown) {
  position: relative;
}
</style>
