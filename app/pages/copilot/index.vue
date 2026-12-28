<script setup lang="ts">
const page = await useProductPage()
</script>

<template>
  <PagesProduct :page="page!">
    <template #hero>
      <BackgroundCopilot />
    </template>

    <template #mock-follow-ups>
      <ProductCopilotScene crop="hero" class="shadow-2xl shadow-black/10 dark:shadow-black/60" />
    </template>

    <template #mock-agents-consent>
      <!-- claude.ai asks for every permission, so the two beyond the defaults
           read as requested. -->
      <PanelMock class="shadow-2xl shadow-black/10 dark:shadow-black/60">
        <PanelCopilotConsentView
          :site="EXHIBITION_SITE.title"
          :account="CHAT_ACCOUNT"
          :client="{ host: 'claude.ai' }"
          :redirect="{ label: 'claude.ai' }"
          :default-permissions="['content:read', 'content:prepare']"
          :requested-permissions="['content:publish', 'content:delete']"
        />
      </PanelMock>
    </template>

    <template #mock-agents>
      <ProductCopilotAgents class="shadow-2xl shadow-black/10 dark:shadow-black/60" />
    </template>

    <template #feature-skills>
      <ProductCopilotSkills />
    </template>
    <template #feature-inline-suggestions>
      <ProductCopilotSuggestions />
    </template>
    <template #feature-toolbar-buttons>
      <ProductCopilotToolbarButton />
    </template>
    <template #feature-blocks-and-layouts>
      <ProductCopilotBlocks />
    </template>
  </PagesProduct>
</template>
