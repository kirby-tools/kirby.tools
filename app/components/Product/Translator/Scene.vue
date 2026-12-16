<script setup lang="ts">
import type { ExhibitionLanguageCode } from '~/utils/exhibition'
import { translate } from '#panel-mock/translate'

const page = useExhibitionPage()
const {
  cursor,
  notification,
  openNotification,
  closeNotification,
  isDialogOpen,
  openCount,
  hasReaderOpenedDialog,
  openDialog,
  closeDialog,
  restart,
} = useScene('content-translator', page, [
  { click: 'Translator' },
  { click: 'EN → All Languages' },
  { click: 'Translate' },
])
const { languageCode } = page
const reducedMotion = usePreferredReducedMotion()
let batchLanguageCodes: ExhibitionLanguageCode[] = []
const {
  isTranslating: isBatchTranslating,
  start: startBatchTranslation,
  stop: stopBatchTranslation,
} = useBatchTranslation({
  stepDuration: LANGUAGE_TRANSLATION_DURATION,
  notify: openNotification,
  complete: () => page.saveTranslations(batchLanguageCodes),
})
const { isPending: isTranslatingContent, start: startContentTranslation } = useTimeoutFn(
  completeContentTranslation,
  LANGUAGE_TRANSLATION_DURATION,
  {
    immediate: false,
  },
)
const isBatchDialog = ref(true)
let targetLanguageCode: ExhibitionLanguageCode

const isTranslating = computed(() => isBatchTranslating.value || isTranslatingContent.value)

const viewButton = computed<PanelViewButton>(() => ({
  plugin: 'content-translator',
  language: languageCode.value,
  languages: EXHIBITION_LANGUAGES.map(({ code }) => code),
  isTranslating: isTranslating.value,
  run: ({ type }) => {
    if (type === 'batch') openBatchDialog()
    else if (type === 'import') importContent()
    else openContentDialog()
  },
}))

function openBatchDialog() {
  stopBatchTranslation()
  isBatchDialog.value = true
  restart()
}

function openContentDialog() {
  isBatchDialog.value = false
  openDialog()
}

function submit(value: { languages?: string[] }) {
  closeDialog()
  if (isBatchDialog.value) translateBatch(value.languages ?? [])
  else translateContent()
}

function translateBatch(languageCodes: string[]) {
  batchLanguageCodes = EXHIBITION_LANGUAGES.map(({ code }) => code).filter((code) =>
    languageCodes.includes(code),
  )
  startBatchTranslation(batchLanguageCodes.length)
}

function importContent() {
  page.update(fieldsWithoutTitle(EXHIBITION_DEFAULT_LANGUAGE.code))
  openNotification({ text: translate('johannschopplich.content-translator.notification.imported') })
}

function translateContent() {
  targetLanguageCode = languageCode.value

  if (reducedMotion.value === 'reduce') {
    completeContentTranslation()
    return
  }

  openNotification({
    text: translate('johannschopplich.content-translator.notification.translating'),
    icon: 'loader',
    theme: 'info',
  })
  startContentTranslation()
}

function completeContentTranslation() {
  // The plugin writes nothing once the editor has switched the language.
  if (languageCode.value !== targetLanguageCode) {
    openNotification({
      text: translate('johannschopplich.content-translator.error.viewChanged'),
      icon: 'alert',
      theme: 'negative',
    })
    return
  }

  page.update(fieldsWithoutTitle(targetLanguageCode))
  openNotification({
    text: translate('johannschopplich.content-translator.notification.translated'),
  })
}

// The plugin leaves the title alone unless its `title` option is set.
function fieldsWithoutTitle(code: ExhibitionLanguageCode) {
  const { title: _title, ...fields } = EXHIBITION_CONTENT[code]
  return fields
}
</script>

<template>
  <ExhibitionScene
    :key="openCount"
    :page="page"
    :view-button="viewButton"
    :notification="notification"
    :cursor="cursor"
    @cancel="closeDialog"
    @close-notification="closeNotification"
  >
    <template v-if="isDialogOpen" #dialog>
      <PanelContentTranslatorDialog
        :batch="isBatchDialog"
        :languages="EXHIBITION_LANGUAGES"
        :autofocus="hasReaderOpenedDialog"
        @cancel="closeDialog"
        @submit="submit"
      />
    </template>
  </ExhibitionScene>
</template>
