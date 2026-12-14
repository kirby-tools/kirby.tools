import { hasThemeColor, PRODUCT_THEME_COLORS, resolveProductId } from './products.ts'

interface ThemeColorValues {
  /** Lightness as the percentage `main.css` writes, chroma and hue bare. */
  l: number
  c: number
  h: number
  /** The same shade as a hex, for the favicon and the OG images, which render outside a stylesheet. */
  hex: string
  /** The lighter shades the OG images draw in, as hex for the same reason. */
  tints: Record<100 | 300 | 400, string>
}

/** The 500 shade of every ramp `app/assets/css/main.css` declares. */
export const THEME_COLORS = {
  pumpkin: {
    l: 71.8,
    c: 0.189,
    h: 48.7,
    hex: '#fe7712',
    tints: { 100: '#fde2d0', 300: '#fcab77', 400: '#fa8a40' },
  },
  orchid: {
    l: 67.5,
    c: 0.247,
    h: 318.6,
    hex: '#d353f5',
    tints: { 100: '#f7e9fd', 300: '#e9affa', 400: '#e27ffc' },
  },
  danube: {
    l: 66.3,
    c: 0.167,
    h: 250.8,
    hex: '#3196f5',
    tints: { 100: '#dfedfc', 300: '#8ecbfb', 400: '#55b2fc' },
  },
  lima: {
    l: 75.4,
    c: 0.197,
    h: 134.6,
    hex: '#75c932',
    tints: { 100: '#e3f6d2', 300: '#a8e077', 400: '#8bd451' },
  },
} satisfies Record<string, ThemeColorValues>

export type ThemeColor = keyof typeof THEME_COLORS

export const DEFAULT_THEME_COLOR: ThemeColor = 'pumpkin'

/** Resolves the color a path is themed in: the product's own, or the site's off product routes. */
export function resolveThemeColor(path: string): ThemeColor {
  const productId = resolveProductId(path)

  return productId && hasThemeColor(productId)
    ? PRODUCT_THEME_COLORS[productId]
    : DEFAULT_THEME_COLOR
}
