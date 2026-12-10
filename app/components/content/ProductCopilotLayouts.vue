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

const BLOCKS = EXHIBITION_PAGE.text

const ANSWERS: PanelLayout[][] = [
  [
    { columns: [{ width: '1/1', blocks: BLOCKS.slice(0, 2) }] },
    {
      columns: [
        { width: '1/2', blocks: BLOCKS.slice(2, 3) },
        { width: '1/2', blocks: BLOCKS.slice(3) },
      ],
    },
  ],
  [
    {
      columns: [
        { width: '1/2', blocks: BLOCKS.slice(0, 2) },
        { width: '1/2', blocks: BLOCKS.slice(2, 3) },
      ],
    },
    { columns: [{ width: '1/1', blocks: BLOCKS.slice(3) }] },
  ],
]

const isComposerOpen = ref(true)
// The composer's key, so each open by the reader remounts and focuses it.
const openCount = ref(0)
const savedLayouts = shallowRef<PanelLayout[]>([])
const layouts = shallowRef(savedLayouts.value)
const { notification, open: openNotification, close: closeNotification } = usePanelNotification()

const {
  session,
  userPrompt,
  isRunning,
  openComposer,
  closeComposer,
  cancel,
  submit,
  retry,
  step,
  stop,
} = useCopilotComposer({
  prompt: PROMPT,
  answers: ANSWERS,
  render,
  open() {
    closeNotification()
    layouts.value = savedLayouts.value = []
    isComposerOpen.value = true
    openCount.value++
  },
  close() {
    isComposerOpen.value = false
  },
  notify: openNotification,
})

const viewButtons = computed<PanelViewButton[]>(() => [
  {
    plugin: 'copilot',
    isGenerating: isRunning.value,
    click: openComposer,
    abort: stop,
  },
  ...kirbyViewButtons(),
])

// Shows a row, a column, or a block once its first token has streamed. The
// saved rows themselves go back for **Original**, so the header shows no diff.
function render(answer: PanelLayout[] | undefined, tokenCount: number) {
  if (!answer) {
    layouts.value = savedLayouts.value
    return true
  }

  const { take, hasTokensLeft } = createTokenBudget(tokenCount)

  layouts.value = answer.flatMap((layout) => {
    const columns = layout.columns.flatMap((column) => {
      const blocks = column.blocks.flatMap((block) => {
        const text = take(block.text)
        return text ? [{ ...block, text }] : []
      })
      return blocks.length ? [{ ...column, blocks }] : []
    })
    return columns.length ? [{ columns }] : []
  })

  return hasTokensLeft()
}

// In Kirby, saving or discarding the changes ends the session.
function save() {
  savedLayouts.value = layouts.value
  closeComposer()
}

function discard() {
  layouts.value = savedLayouts.value
  closeComposer()
}
</script>

<template>
  <PanelMock :class="STAGE_CLASS" :is-dialog-modal="!session" @cancel="cancel">
    <PanelViewHeader
      :title="EXHIBITION_PAGE.title"
      :buttons="viewButtons"
      :has-diff="layouts !== savedLayouts"
      @discard="discard"
      @save="save"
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
        :key="openCount"
        :fields="FIELDS"
        :user-prompt="userPrompt"
        :preview="PROMPT.replace('{title}', EXHIBITION_PAGE.title)"
        :dropdown="openCount > 0 ? undefined : FIELDS_DROPDOWN"
        :autofocus="openCount > 0"
        :session="session"
        @cancel="closeComposer"
        @step="step"
        @retry="retry"
        @stop="stop"
        @submit="submit"
      />
    </template>
  </PanelMock>
</template>
