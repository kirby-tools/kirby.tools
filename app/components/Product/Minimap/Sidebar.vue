<template>
  <PanelMock class="product-minimap-sidebar flex min-h-96 flex-col">
    <PanelFieldset>
      <PanelBlocksField name="text" label="Text" :value="EXHIBITION_PAGE.text" />

      <PanelField label="Description" name="description" type="textarea">
        <PanelInput
          :value="EXHIBITION_PAGE.description"
          :buttons="EXHIBITION_DESCRIPTION_BUTTONS"
        />
      </PanelField>

      <PanelField label="Dates" name="dates" type="text">
        <PanelInput :value="EXHIBITION_PAGE.dates" />
      </PanelField>
    </PanelFieldset>

    <template #sidebar>
      <PanelMinimapSidebar :fields="minimapFields(EXHIBITION_PAGE.text)" />
    </template>
  </PanelMock>
</template>

<style>
/* Here the sidebar sets the Mock's height and crops the fields to it: it takes
   the place in flow that `PanelMinimapSidebar` gives the stage, and the stage
   fills the Panel beside it. */
.product-minimap-sidebar.panel-mock .k-panel {
  display: flex;
  flex: 1;
}

.product-minimap-sidebar.panel-mock .k-panel-minimap {
  position: relative;
  inset: auto;
  margin-inline-start: auto;
}

.product-minimap-sidebar.panel-mock .panel-mock-stage {
  position: absolute;
  inset: 0;
  overflow: clip;
}
</style>
