<template>
  <PanelMock>
    <PanelCopilotComposer
      :fields="COPILOT_FIELDS"
      :user-prompt="COPILOT_PROMPT"
      :preview="COPILOT_PROMPT.replace('{title}', EXHIBITION_PAGE.title)"
      :dropdown="COPILOT_FIELDS_DROPDOWN"
    />
  </PanelMock>
</template>
