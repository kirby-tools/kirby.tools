<script setup lang="ts">
import { translate } from '#panel-mock/translate'
</script>

<template>
  <PanelMock>
    <PanelBlocksField name="text" label="Text" :value="EXHIBITION_PAGE.text" />
    <PanelNotification :text="translate('johannschopplich.copilot.notification.success')" />
  </PanelMock>
</template>
