<template>
  <PanelMock>
    <PanelViewHeader :title="EXHIBITION_PAGE.title" :buttons="kirbyViewButtons()" />
    <PanelSerpPreviewField
      :view-title="EXHIBITION_PAGE.title"
      :content="EXHIBITION_PAGE"
      :favicon-url="EXHIBITION_SITE.faviconUrl"
      :site-title="EXHIBITION_SITE.title"
      :site-url="EXHIBITION_URL.origin"
      :preview-path="EXHIBITION_URL.pathname"
      description-content-key="description"
    />
  </PanelMock>
</template>
