<script setup lang="ts">
import type { TranslationTreeEntry } from '#kirby-plugin/content-translator'
import { translate } from '#panel-mock/translate'

const tree = ref(structuredClone(TRANSLATOR_COVERAGE_TREE))
const { notification, open: openNotification, close: closeNotification } = usePanelNotification()

// The pages of the open dialog, then of the run it starts.
const selectedItems = shallowRef<TranslationTreeEntry[]>([])
const isDialogOpen = ref(false)
let selectedLanguageCodes: string[] = []

const { isTranslating, start: startTranslation } = useBatchTranslation({
  // A step is one page in one language.
  stepDuration: LANGUAGE_TRANSLATION_DURATION / 2,
  notify: openNotification,
  complete: translateSelectedItems,
})

const languages = computed(() => translatorCoverageLanguages(tree.value))

const dialogLanguages = computed(() => [
  EXHIBITION_DEFAULT_LANGUAGE,
  ...EXHIBITION_LANGUAGES.filter(({ code }) =>
    selectedItems.value.some((item) =>
      item.missingLanguages.some((language) => language.code === code),
    ),
  ),
])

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
  selectedLanguageCodes = value.languages ?? []
  startTranslation(
    selectedItems.value.reduce(
      (count, item) =>
        count +
        item.missingLanguages.filter(({ code }) => selectedLanguageCodes.includes(code)).length,
      0,
    ),
  )
}

// The plugin reads the coverage again once the run has saved.
function translateSelectedItems() {
  tree.value = translateCoverageTree(
    tree.value,
    new Set(selectedItems.value.map(({ id }) => id)),
    selectedLanguageCodes,
  )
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
