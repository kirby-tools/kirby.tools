<script setup lang="ts">
import type { TranslationTreeEntry } from '#kirby-plugin/content-translator'
import { translate } from '#panel-mock/translate'

// A step here is one page in one language, not a whole language as in the Scene.
const TRANSLATION_DURATION = LANGUAGE_TRANSLATION_DURATION / 2

const reducedMotion = usePreferredReducedMotion()
const tree = ref(structuredClone(TRANSLATOR_COVERAGE_TREE))
const { notification, open: openNotification, close: closeNotification } = usePanelNotification()

// The pages of the open dialog, then of the run it starts.
const selectedItems = shallowRef<TranslationTreeEntry[]>([])
const selectedLanguageCodes = shallowRef<string[]>([])
const isDialogOpen = ref(false)
const isTranslating = ref(false)
const completedCount = ref(0)

const { pause: stopTranslation, resume: startTranslation } = useIntervalFn(
  translateNext,
  TRANSLATION_DURATION,
  { immediate: false },
)

const languages = computed(() => translatorCoverageLanguages(tree.value))

const dialogLanguages = computed(() => [
  EXHIBITION_DEFAULT_LANGUAGE,
  ...EXHIBITION_LANGUAGES.filter(({ code }) =>
    selectedItems.value.some((item) =>
      item.missingLanguages.some((language) => language.code === code),
    ),
  ),
])

const translationCount = computed(() =>
  selectedItems.value.reduce(
    (count, item) =>
      count +
      item.missingLanguages.filter(({ code }) => selectedLanguageCodes.value.includes(code)).length,
    0,
  ),
)

// The plugin loads a page's children when it opens; the Mock holds them all.
function toggle(item: TranslationTreeEntry) {
  item.isOpen = !item.isOpen
}

function openDialog(items: TranslationTreeEntry[]) {
  closeNotification()
  selectedItems.value = items
  isDialogOpen.value = true
}

function submit(value: { languages?: string[] }) {
  isDialogOpen.value = false
  selectedLanguageCodes.value = value.languages ?? []
  if (translationCount.value === 0) return

  isTranslating.value = true

  if (reducedMotion.value === 'reduce') {
    // A tick later, so the plugin's coverage sees the run it ends its selection on.
    nextTick(completeTranslation)
    return
  }

  completedCount.value = 0
  notifyProgress()
  startTranslation()
}

function translateNext() {
  if (completedCount.value < translationCount.value) {
    completedCount.value++
    notifyProgress()
    return
  }

  completeTranslation()
}

function notifyProgress() {
  openNotification({
    text: translate('johannschopplich.content-translator.notification.batchTranslating', {
      current: completedCount.value,
      total: translationCount.value,
    }),
    icon: 'loader',
    theme: 'info',
  })
}

// The plugin reads the coverage again once the run has saved.
function completeTranslation() {
  stopTranslation()
  isTranslating.value = false
  tree.value = translateCoverageTree(
    tree.value,
    new Set(selectedItems.value.map(({ id }) => id)),
    selectedLanguageCodes.value,
  )
  openNotification({
    text: translate('johannschopplich.content-translator.notification.batchTranslated'),
  })
}
</script>

<template>
  <PanelMock label="Languages" :is-dialog-modal="isDialogOpen" @cancel="isDialogOpen = false">
    <PanelContentTranslatorCoverage
      :languages="languages"
      :tree="tree"
      :is-translating="isTranslating"
      @toggle="toggle"
      @translate="openDialog"
    />

    <PanelNotification v-if="notification" v-bind="notification" @click="closeNotification" />

    <!-- The slot is always filled: a slot that comes and goes remounts the
         plugin's coverage, which holds the selection. -->
    <template #dialog>
      <PanelContentTranslatorDialog
        v-if="isDialogOpen"
        batch
        :languages="dialogLanguages"
        :help="
          translate('johannschopplich.content-translator.dialog.coverageHelp', {
            language: EXHIBITION_DEFAULT_LANGUAGE.name,
          })
        "
        autofocus
        @cancel="isDialogOpen = false"
        @submit="submit"
      />
    </template>
  </PanelMock>
</template>

<style>
/* Kirby's `k-stats` fits as many columns as `minmax(14rem, 1fr)` allows, which
   orphans a ring on a Stage too narrow for three. Three columns that narrow
   leave Kirby's `--spacing-6` inline padding no room for the ring. */
.panel-mock .k-content-translator-coverage .k-stats {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.panel-mock .k-content-translator-coverage .k-stat {
  padding-inline: var(--spacing-3);
}
</style>
