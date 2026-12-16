<script setup lang="ts">
import type { PanelDeployTriggerViewButtonProps } from '../../types/plugins'
import { ViewButtonBody } from '#kirby-plugin/deploy-trigger'
import { translate } from '#panel-mock/translate'

defineProps<PanelDeployTriggerViewButtonProps>()
</script>

<template>
  <ViewButtonBody
    :label="translate('johannschopplich.deploy-trigger.label')"
    :is-deploying="isDeploying"
    class="panel-deploy-trigger-view-button"
    @click="click?.()"
  />
</template>
