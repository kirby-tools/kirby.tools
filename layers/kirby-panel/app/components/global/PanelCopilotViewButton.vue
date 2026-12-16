<script setup lang="ts">
import type { PanelCopilotViewButtonProps } from '../../types/plugins'
import { ViewButtonBody } from '#kirby-plugin/copilot'
import { translate } from '#panel-mock/translate'

defineProps<PanelCopilotViewButtonProps>()
</script>

<template>
  <ViewButtonBody
    :label="label || translate('johannschopplich.copilot.label')"
    :icon="icon"
    :theme="theme"
    :is-generating="isGenerating"
    @click="!isGenerating && click?.()"
    @abort="abort?.()"
  />
</template>
