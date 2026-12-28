import type { ProductId } from './products.ts'

export const SOCIAL_CARD_SIZE = { width: 1200, height: 630 } as const

export function socialCardPath(id: ProductId): string {
  return `/social-card/${id}.png`
}
