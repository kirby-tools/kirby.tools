<script setup lang="ts">
import type { PanelSeoAuditViewButtonProps } from '../../types/plugins'
import { ViewButtonBody } from '#kirby-plugin/seo-audit'
import { translate } from '#panel-mock/translate'

defineProps<PanelSeoAuditViewButtonProps>()
</script>

<template>
  <ViewButtonBody
    :label="translate('johannschopplich.seo-audit.label')"
    :rating="rating"
    :is-analyzing="isAnalyzing"
    @click="click?.()"
  />
</template>
