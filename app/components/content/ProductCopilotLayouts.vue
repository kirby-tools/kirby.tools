<script setup lang="ts">
const PROMPT = 'Generate a landing page for "{title}". Use 1/1 and 1/2 columns.'

const FIELDS: PanelFieldProps[] = [{ name: 'layout', label: 'Layout' }]

const FIELDS_DROPDOWN = {
  under: 'fields',
  value: ['layout'],
} as const satisfies PanelCopilotComposerDropdown

// A Panel view fills the viewport, so the composer docked at its bottom leaves
// an empty layout field in sight. The view alone is too short for that, and a
// narrow one pushes the field down by wrapping its header.
const STAGE_CLASS = '[&_.panel-mock-stage]:min-h-112 max-sm:[&_.panel-mock-stage]:min-h-136'

const GENERATED_LAYOUTS: PanelLayout[] = [
  { columns: [{ width: '1/1', blocks: EXHIBITION_PAGE.text.slice(0, 2) }] },
  {
    columns: [
      { width: '1/2', blocks: EXHIBITION_PAGE.text.slice(2, 3) },
      { width: '1/2', blocks: EXHIBITION_PAGE.text.slice(3) },
    ],
  },
]

const isComposerOpen = ref(true)
const hasReaderOpenedComposer = ref(false)
const layouts = shallowRef<PanelLayout[]>([])
const { notification, open: openNotification, close: closeNotification } = usePanelNotification()
const {
  isStreaming: isGenerating,
  start: generate,
  stop: abortGeneration,
} = useTokenStream(streamLayouts)
const {
  session,
  submittedPrompt,
  start: startSession,
  returnPrompt,
  end: endSession,
} = useCopilotSession(isGenerating)

const viewButtons = computed<PanelViewButton[]>(() => [
  {
    plugin: 'copilot',
    isGenerating: isGenerating.value,
    click: openComposer,
    abort: stopRun,
  },
  ...kirbyViewButtons(),
])

function openComposer() {
  closeNotification()
  abortGeneration()
  endSession()
  layouts.value = []
  isComposerOpen.value = true
  hasReaderOpenedComposer.value = true
}

// A session that ends leaves the field as its run got it.
function closeComposer() {
  abortGeneration()
  endSession()
  isComposerOpen.value = false
}

// In the plugin, Escape stops a run before it closes the composer.
function cancel() {
  if (isGenerating.value) stopRun()
  else closeComposer()
}

function submit() {
  startSession(PROMPT)
  generate()
}

// A stopped run puts back what the field held before it.
function stopRun() {
  abortGeneration()
  layouts.value = []
  returnPrompt()
}

// Shows a row, a column, or a block once its first token has streamed.
function streamLayouts(tokenCount: number) {
  const { take, hasTokensLeft } = createTokenBudget(tokenCount)

  layouts.value = GENERATED_LAYOUTS.flatMap((layout) => {
    const columns = layout.columns.flatMap((column) => {
      const blocks = column.blocks.flatMap((block) => {
        const text = take(block.text)
        return text ? [{ ...block, text }] : []
      })
      return blocks.length ? [{ ...column, blocks }] : []
    })
    return columns.length ? [{ columns }] : []
  })

  const isComplete = hasTokensLeft()
  if (isComplete) openNotification({ text: 'Content generated' })
  return isComplete
}
</script>

<template>
  <PanelMock :class="STAGE_CLASS" :is-dialog-modal="!session" @cancel="cancel">
    <PanelViewHeader
      :title="EXHIBITION_PAGE.title"
      :buttons="viewButtons"
      :has-diff="layouts.length > 0"
    />

    <PanelFieldset>
      <PanelLayoutField
        name="layout"
        label="Layout"
        help="Describe the page to Copilot, and it builds the rows from our blocks."
        :value="layouts"
      />
    </PanelFieldset>

    <PanelNotification v-if="notification" v-bind="notification" @click="closeNotification" />

    <template v-if="isComposerOpen" #dialog>
      <!-- The plugin clears the picked fields on every open, so only the
           composer open on load shows them picked. -->
      <PanelCopilotComposer
        :fields="FIELDS"
        :user-prompt="submittedPrompt === undefined ? PROMPT : ''"
        :preview="PROMPT.replace('{title}', EXHIBITION_PAGE.title)"
        :dropdown="hasReaderOpenedComposer ? undefined : FIELDS_DROPDOWN"
        :autofocus="hasReaderOpenedComposer"
        :session="session"
        @cancel="closeComposer"
        @stop="stopRun"
        @submit="submit"
      />
    </template>
  </PanelMock>
</template>
