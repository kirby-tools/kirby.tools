<script setup lang="ts">
import type { PanelContentTranslatorViewButtonProps } from '../../types/plugins'
import { ViewButtonBody } from '#kirby-plugin/content-translator'
import { translate } from '#panel-mock/translate'

const props = withDefaults(defineProps<PanelContentTranslatorViewButtonProps>(), {
  import: true,
  batch: true,
})

provide(panelDropdownOpenKey, props.open)

const resolution = useTranslatorActions(props)
</script>

<template>
  <!-- The dropdown hangs from this box while the Mock holds it open. -->
  <div class="panel-content-translator-view-button relative">
    <ViewButtonBody
      :actions="resolution.groups"
      :label="label || translate('johannschopplich.content-translator.viewButton.label')"
      :theme="theme"
      :is-translating="isTranslating"
      @run="run?.($event)"
    />
  </div>
</template>

<style>
/* A Mock that stages the header alone has no view for the dropdown to cover, so
   the stage stands in for it. Enough for the dropdowns the docs show open; a
   taller one would clip visibly. */
.panel-mock .panel-mock-stage:has(.panel-content-translator-view-button .panel-dropdown) {
  padding-bottom: var(--spacing-12);
}
</style>
