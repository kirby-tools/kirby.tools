import type { SocialCardFormat } from '../shared/social-card.ts'
import { mkdir, readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import process from 'node:process'
import { chromium } from 'playwright-core'
import { EXHIBITION_PRODUCT_IDS } from '../shared/exhibition.ts'
import { PRODUCT_LIST } from '../shared/products.ts'
import { SOCIAL_CARD_FORMATS, socialCardPath } from '../shared/social-card.ts'

const origin = process.env.PNG_ORIGIN ?? 'http://localhost:3000'
const publicDirectory = resolve(import.meta.dirname, '../public')

const isServerUp = await fetch(origin, { method: 'HEAD' })
  .then((response) => response.ok)
  .catch(() => false)

if (!isServerUp) {
  console.error(
    `No dev server at ${origin}. Run \`pnpm dev\` first, or point \`PNG_ORIGIN\` at it.`,
  )
  process.exit(1)
}

await mkdir(resolve(publicDirectory, 'social-card'), { recursive: true })
await mkdir(resolve(publicDirectory, 'scene-still'), { recursive: true })

const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({
  viewport: SOCIAL_CARD_FORMATS['4x3'],
  deviceScaleFactor: 2,
  colorScheme: 'light',
})
page.on('pageerror', (error) => console.error(`[chrome] ${error.message}`))
page.on('console', (message) => {
  if (message.type() === 'error') console.error(`[chrome] ${message.text()}`)
})

async function capture(url: string, selector: string, path: string) {
  await page.goto(`${origin}${url}`)
  await page.evaluate(async () => {
    await document.fonts.ready
    // Two frames: the first schedules the paint, the second runs after it.
    await new Promise((settle) => requestAnimationFrame(() => requestAnimationFrame(settle)))
  })
  await page.locator(selector).screenshot({
    path: resolve(publicDirectory, `.${path}`),
    type: 'png',
    style: '#nuxt-devtools-container, devframes-onboard { display: none; }',
    // Hiding the caret writes an inline style to every input, which the
    // hydration still under way then reports as a mismatch. Nothing captured
    // has focus.
    caret: 'initial',
  })
  console.log(path)
}

for (const { id: productId } of PRODUCT_LIST) {
  for (const format of Object.keys(SOCIAL_CARD_FORMATS) as SocialCardFormat[]) {
    await capture(
      `/${productId}/social-card?format=${format}`,
      '.social-card',
      socialCardPath(productId, format),
    )
  }
}

for (const productId of EXHIBITION_PRODUCT_IDS) {
  await capture(`/${productId}/scene-still`, '.scene-still', `/scene-still/${productId}.png`)
}

// Mail clients don't render SVG, so the emails load the logo as a PNG, white for their dark ground.
const logoSvg = await readFile(resolve(import.meta.dirname, '../app/assets/icons/logo.svg'), 'utf8')
const logoPage = await browser.newPage()
await logoPage.setContent(logoSvg.replace('stroke="currentColor"', 'stroke="#fff"'))
await logoPage.locator('svg').screenshot({
  path: resolve(publicDirectory, 'logo-white-64w.png'),
  omitBackground: true,
  style: 'svg { display: block; width: 64px; height: 64px; }',
})
console.log('/logo-white-64w.png')

await browser.close()
