<script setup lang="ts">
import type { FilePreview } from '#kirby-plugin/copilot'
import { createFieldLabels, FieldBody } from '#kirby-plugin/copilot'
import { translate } from '#panel-mock/translate'

const props = withDefaults(
  defineProps<{
    editable?: boolean
    files?: boolean | 'auto'
    userPrompt?: string
    isGenerating?: boolean
    filePreviews?: FilePreview[]
  }>(),
  { editable: true, files: true },
)

const LABELS = createFieldLabels(translate)

const prompt = ref(props.userPrompt ?? '')
// The plugin's note for `files: auto` on an image's view.
const modelFileText = computed(() =>
  props.files === 'auto' ? translate('johannschopplich.copilot.context.file.model') : undefined,
)
</script>

<template>
  <!-- The PHP field's defaults for a field keyed `copilot`. -->
  <FieldBody
    v-model:prompt="prompt"
    :label="translate('johannschopplich.copilot.label')"
    name="copilot"
    :labels="LABELS"
    :editable="editable"
    :files="files"
    :user-prompt="userPrompt"
    :is-generating="isGenerating"
    :file-previews="filePreviews"
    :model-file-text="modelFileText"
  />
</template>
