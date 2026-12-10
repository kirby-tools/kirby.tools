<script setup lang="ts">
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
const {
  isGenerating,
  generate,
  abort: abortGeneration,
  stopAndRestore,
} = useSceneGeneration(page, openNotification)

const {
  session,
  submittedPrompt,
  start: startSession,
  returnPrompt,
  end: endSession,
} = useCopilotSession(isGenerating)

const userPrompt = computed(() => {
  if (submittedPrompt.value !== undefined) return ''
  return isPending.value ? COPILOT_PROMPT.slice(0, typedLength.value) : COPILOT_PROMPT
})
const preview = computed(() => userPrompt.value.replace('{title}', page.content.value.title))

// In Kirby, a language switch loads another view, which ends the session.
watch(page.languageCode, closeComposer)

const viewButton = computed<PanelViewButton>(() => ({
  plugin: 'copilot',
  isGenerating: isGenerating.value,
  click: openComposer,
  abort: stopRun,
}))

function openComposer() {
  abortGeneration()
  endSession()
  restart()
}

// A session that ends leaves the fields as its run got them.
function closeComposer() {
  abortGeneration()
  endSession()
  closeDialog()
}

// In the plugin, Escape stops a run before it closes the composer.
function cancel() {
  if (isGenerating.value) stopRun()
  else closeComposer()
}

function submit(value: { selectedFieldNames: string[] }) {
  startSession(COPILOT_PROMPT)
  generate(value.selectedFieldNames)
}

function stopRun() {
  stopAndRestore()
  returnPrompt()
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
        :fields="COPILOT_FIELDS"
        :user-prompt="userPrompt"
        :preview="preview"
        :dropdown="openCount > 0 ? undefined : COPILOT_FIELDS_DROPDOWN"
        :session="session"
        @cancel="closeComposer"
        @stop="stopRun"
        @submit="submit"
      />
    </template>
  </ExhibitionScene>
</template>
