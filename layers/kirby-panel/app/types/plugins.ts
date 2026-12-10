import type { TranslatorAction } from '#kirby-plugin/content-translator'
import type { Rating } from '#kirby-plugin/seo-audit'
import type { PanelDropdownOption } from './kirby'

// #region SEO Audit
export interface PanelSeoAuditButtonProps {
  rating?: Rating
  isAnalyzing?: boolean
  click?: () => void
}
// #endregion

// #region Content Translator
/** The blueprint options and the view's language the plugin derives its actions from. */
export interface PanelContentTranslatorOptions {
  language?: string
  /** The site's language codes, the default language first. */
  languages?: string[]
  import?: boolean
  importFrom?: 'all'
  batch?: boolean
}

export interface PanelContentTranslatorDropdownButtonProps extends PanelContentTranslatorOptions {
  label?: string
  theme?: string
  isTranslating?: boolean
  /** The dropdown held open, for a Mock the reader doesn't click. */
  open?: boolean
  run?: (action: TranslatorAction) => void
}
// #endregion

// #region Copilot
export interface PanelCopilotButtonProps {
  label?: string
  icon?: string
  theme?: string
  isGenerating?: boolean
  click?: () => void
  abort?: () => void
}

/**
 * Under `fields` the dropdown is a picklist of the composer's `fields`, which
 * carries a selection rather than actions.
 */
export type PanelCopilotComposerDropdown =
  | {
      under: 'placeholders' | 'templates' | 'history' | 'skills'
      options?: PanelDropdownOption[]
      selected?: number
    }
  | {
      under: 'fields'
      value?: string[]
    }

export interface PanelCopilotComposerSession {
  /** Prompt of the run in progress, else of the result on screen. */
  prompt: string
  /** Whether that run or result came from **Try again**, which the bar names in place of a prompt. */
  isRetry?: boolean
  /** Result on screen among the `count` results, `-1` for what the sink held before the session. */
  index: number
  count: number
  isRunning?: boolean
}
// #endregion

// #region Deploy Trigger
export interface PanelDeployTriggerButtonProps {
  isDeploying?: boolean
  click?: () => void
}
// #endregion
