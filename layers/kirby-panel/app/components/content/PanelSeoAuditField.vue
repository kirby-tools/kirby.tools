<script setup lang="ts">
import type { ContentVersion, Report } from '#kirby-plugin/seo-audit'
import { createReportLabels, FieldBody } from '#kirby-plugin/seo-audit'
import { translate } from '#panel-mock/translate'

const props = defineProps<{
  results?: Report['results']
  ratings?: Report['ratings']
  version?: ContentVersion
  timestamp?: number
}>()

const labels = createReportLabels(translate, 'en')
const timestamp = useSeoAuditTimestamp(() => props.timestamp)
</script>

<template>
  <!-- The PHP field's defaults for a field keyed `seoAudit`. -->
  <FieldBody
    :label="translate('johannschopplich.seo-audit.label')"
    name="seoaudit"
    :labels="labels"
    :results="results"
    :ratings="ratings"
    :version="version"
    :timestamp="timestamp"
  />
</template>
