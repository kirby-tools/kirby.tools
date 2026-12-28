import type { ProductIdWithThemeColor } from './products.ts'
import { PRODUCT_THEME_COLORS } from './products.ts'
import { THEME_COLORS } from './theme.ts'

export const SLIDE_SIZE = { width: 1280, height: 800 } as const

export const SLIDE_PRODUCT_IDS = [
  'content-translator',
  'copilot',
  'seo-audit',
] as const satisfies readonly ProductIdWithThemeColor[]

export const SLIDE_IDS = ['logo', ...SLIDE_PRODUCT_IDS] as const

export type SlideId = (typeof SLIDE_IDS)[number]

// Warmer than the cream of johann.schopplich.com, so the Slide keeps an edge on that page.
const LOGO_SLIDE_GROUND = '#fdf3e6'

export function slideGround(id: SlideId): string {
  if (id === 'logo') return LOGO_SLIDE_GROUND

  // Close to the most chroma that keeps every ground in sRGB.
  return `oklch(80% 0.1 ${THEME_COLORS[PRODUCT_THEME_COLORS[id]].h})`
}

export function isSlideId(value: string | undefined): value is SlideId {
  return (SLIDE_IDS as readonly string[]).includes(value ?? '')
}
