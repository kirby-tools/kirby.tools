import { icons as contentTranslatorIcons } from '#kirby-plugin/content-translator'
import { icons as copilotIcons } from '#kirby-plugin/copilot'
import { icons as deployTriggerIcons } from '#kirby-plugin/deploy-trigger'
import { icons as livePreviewIcons } from '#kirby-plugin/live-preview'
import { icons as seoAuditIcons } from '#kirby-plugin/seo-audit'
import { translate } from './translate'

export const extensions = {
  textareaButtons: {
    // Copilot's own runs a composition the site has no Panel for.
    copilot: { icon: 'sparkling', label: translate('johannschopplich.copilot.label') },
  },
  icons: {
    ...contentTranslatorIcons,
    ...copilotIcons,
    ...deployTriggerIcons,
    ...livePreviewIcons,
    ...seoAuditIcons,
  },
}
