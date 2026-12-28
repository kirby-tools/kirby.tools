import type { Component } from 'vue'
import type { SlideId } from '#shared/slides'
import {
  ProductCopilotSlide,
  ProductSeoAuditSlide,
  ProductTranslatorDialog,
  SlideLogo,
} from '#components'

export const SLIDES: Record<SlideId, Component> = {
  logo: SlideLogo,
  'content-translator': ProductTranslatorDialog,
  copilot: ProductCopilotSlide,
  'seo-audit': ProductSeoAuditSlide,
}
