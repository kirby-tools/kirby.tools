<script setup lang="ts">
import type { ExhibitionPageContent } from '~/utils/exhibition'

const isInert = inject(panelMockInertKey, false)
// Copilot appends to the `text` blocks, which a Crop would hide below saved
// ones.
const page = useExhibitionPage(isInert ? {} : { text: [], description: '' })
const typedLength = ref(0)
const {
  cursor,
  isPending,
  notification,
  openNotification,
  closeNotification,
  isDialogOpen,
  openCount,
  hasReaderOpenedDialog,
  closeDialog,
  restart,
} = useScene('copilot', page, [
  { click: 'Copilot' },
  { run: typePrompt },
  { click: 'Fields' },
  { click: 'Text' },
  { click: 'Description' },
  { click: 'Generate' },
])

// The fields the session writes to, what they held before it, and the page
// as the session last left it.
let fieldNames: (keyof ExhibitionPageContent)[] = []
let startContent = page.content.value
let renderedContent = startContent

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
  prompt: () => (isPending.value ? COPILOT_PROMPT.slice(0, typedLength.value) : COPILOT_PROMPT),
  answers: COPILOT_ANSWERS,
  render,
  open: restart,
  close: closeDialog,
  notify: openNotification,
})

const preview = computed(() => userPrompt.value.replace('{title}', page.content.value.title))

// In Kirby, a language switch loads another view, which ends the session.
watch(page.languageCode, closeComposer)

// The plugin drops a field the editor changes from the session and ends the
// session with its last field. The Scene ends it with the first.
watch(page.content, (content) => {
  if (session.value && fieldNames.some((name) => content[name] !== renderedContent[name])) {
    closeComposer()
  }
})

const viewButton = computed<PanelViewButton>(() => ({
  plugin: 'copilot',
  isGenerating: isRunning.value,
  click: openComposer,
  abort: stop,
}))

function start(value: { selectedFieldNames: string[] }) {
  startContent = renderedContent = page.content.value
  fieldNames = value.selectedFieldNames as (keyof ExhibitionPageContent)[]
  submit()
}

// One structured answer streams its fields in the order of the page's blueprint.
function render(answer: ExhibitionPageContent | undefined, tokenCount: number) {
  const { take, hasTokensLeft } = createTokenBudget(tokenCount)

  const changes: Partial<ExhibitionPageContent> = {}
  if (fieldNames.includes('text'))
    changes.text = [
      ...startContent.text,
      ...(answer?.text ?? []).flatMap((block) => {
        const text = take(block.text)
        return text ? [{ ...block, text }] : []
      }),
    ]
  if (fieldNames.includes('description'))
    changes.description = (answer && take(answer.description)) || startContent.description
  if (fieldNames.includes('dates'))
    changes.dates = (answer && take(answer.dates)) || startContent.dates
  page.update(changes)
  renderedContent = page.content.value

  return hasTokensLeft()
}

// Types from where a paused run stopped.
async function typePrompt(signal: AbortSignal) {
  while (typedLength.value < COPILOT_PROMPT.length) {
    await sleep(keystrokeDuration(typedLength.value), signal)
    typedLength.value++
  }
}
</script>

<template>
  <ExhibitionScene
    :key="openCount"
    :page="page"
    :view-button="viewButton"
    :notification="notification"
    :cursor="cursor"
    :is-dialog-modal="!session"
    @cancel="cancel"
    @discard="closeComposer"
    @save="closeComposer"
    @close-notification="closeNotification"
  >
    <template v-if="isDialogOpen" #dialog>
      <!-- The plugin clears the picked fields on every open, so only the
           composer open on load shows them picked. -->
      <PanelCopilotComposer
        :autofocus="hasReaderOpenedDialog"
        :has-caret="isPending && typedLength < COPILOT_PROMPT.length"
        :fields="COPILOT_FIELDS"
        :user-prompt="userPrompt"
        :preview="preview"
        :dropdown="openCount > 0 ? undefined : COPILOT_FIELDS_DROPDOWN"
        :session="session"
        @cancel="closeComposer"
        @step="step"
        @retry="retry"
        @stop="stop"
        @submit="start"
      />
    </template>
  </ExhibitionScene>
</template>
