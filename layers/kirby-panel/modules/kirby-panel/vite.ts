import type { AtRule, Rule } from 'postcss'
import type { Plugin } from 'vite'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import postcss from 'postcss'

export const SCOPE = '.panel-mock'
export const CSS_LAYER = 'kirby'
export const PLUGIN_CSS_LAYER = 'kirby-plugins'

// The same order `app/assets/css/main.css` declares: a layer takes its place
// from the first statement that names it, and a Panel style block reaches the
// document ahead of the site's own stylesheet.
const CSS_LAYER_ORDER = `@layer theme, base, components, ${CSS_LAYER}, ${PLUGIN_CSS_LAYER}, utilities;`

const KIRBY_ALIAS = /(["'])@\//g

const UNSTAGED_TRANSLATIONS =
  /^(?:account|error|installation|languages?|license|login|role|system|upload|user)\./

/**
 * Rewrites the `@/` prefix Kirby's SFCs import their own source with, which in
 * Nuxt points at the site instead.
 *
 * A transform rather than `resolve.alias`, because Vite runs its alias plugin
 * ahead of every `pre` plugin and a `resolveId` hook never sees the prefix. Every
 * `"@/` in the Panel source opens an import path, so a plain swap is enough.
 */
export function kirbyAliasPlugin(srcDir: string): Plugin {
  return {
    name: 'kirby-panel:alias',
    enforce: 'pre',
    transform(code, id) {
      if (!id.startsWith(srcDir) || !code.includes('@/')) return
      return { code: code.replaceAll(KIRBY_ALIAS, `$1${srcDir}/`), map: null }
    },
  }
}

/**
 * Drops the `<docs>` blocks Kirby writes for its Lab, as the Panel's own
 * `kirby-remove-docs-block` plugin does; Vite would otherwise parse them as
 * JavaScript.
 */
export function kirbyDocsBlockPlugin(): Plugin {
  return {
    name: 'kirby-panel:docs-block',
    enforce: 'pre',
    transform(_code, id) {
      if (!id.includes('?vue&type=docs')) return
      return { code: 'export default {};', map: null }
    },
  }
}

export function kirbyTranslationsPlugin(file: string): Plugin {
  return {
    name: 'kirby-panel:translations',
    enforce: 'pre',
    transform(code, id) {
      if (id !== file) return

      const translations = Object.entries(JSON.parse(code)).filter(
        ([key]) => !UNSTAGED_TRANSLATIONS.test(key),
      )
      return { code: JSON.stringify(Object.fromEntries(translations)), map: null }
    },
  }
}

function scopeSelector(selector: string) {
  // `:root:has(.k-panel[data-theme="dark"])` carries the dark mode switch, so
  // whatever follows `:root` has to survive.
  if (selector.startsWith(':root')) return SCOPE + selector.slice(5)
  if (selector === 'html' || selector === 'body') return SCOPE
  return `${SCOPE} ${selector}`
}

/** At-rules that wrap ordinary rules, as opposed to keyframes or descriptors. */
const NESTS_RULES = new Set(['media', 'supports', 'container', 'layer', 'scope'])

function isTopLevel(rule: Rule) {
  for (let node = rule.parent; node?.type === 'atrule'; node = node.parent) {
    if (!NESTS_RULES.has((node as AtRule).name)) return false
  }
  return rule.parent?.type !== 'rule'
}

const PANEL_DARK = '.k-panel[data-theme="dark"]'
const PANEL_SYSTEM = '.k-panel[data-theme="system"]'

/**
 * Inlines Kirby's relative `@import`s. Vite resolves them inside its own CSS
 * plugin, reading each file straight off disk, so anything pulled in that way
 * would never reach the scoping below.
 */
function inlineImports(root: postcss.Root, file: string) {
  root.walkAtRules('import', (rule) => {
    // Kirby writes `@import url("./config/colors.css")`, quotes inside `url()`.
    const target = rule.params.match(/^(?:url\()?\s*["']([^"']+)["']\s*\)?$/)?.[1]
    if (!target?.startsWith('.')) return

    const path = resolve(dirname(file), target)
    const nested = postcss.parse(readFileSync(path, 'utf8'), { from: path })
    inlineImports(nested, path)
    rule.replaceWith(nested.nodes)
  })
}

/** Declarations that need a document: the container has neither scrollbar nor viewport. */
const DOCUMENT_ONLY = /^(?:overflow(?:-[xy])?|min-height|height|width)$/

export function scopeStylesheet(css: string, file: string, layer = CSS_LAYER) {
  const root = postcss.parse(css, { from: file })

  inlineImports(root, file)

  root.walkRules((rule) => {
    if (!isTopLevel(rule)) return

    if (rule.selectors.some((selector) => selector === 'html' || selector === 'body')) {
      rule.walkDecls((decl) => {
        if (DOCUMENT_ONLY.test(decl.prop)) decl.remove()
      })
    }

    rule.selectors = rule.selectors.map((selector) => {
      const scoped = scopeSelector(selector)

      // A Mock's Panel is always `system`, so Kirby's dark rules follow the
      // site's color mode.
      return scoped.includes(PANEL_DARK)
        ? `.dark ${scoped.replace(PANEL_DARK, PANEL_SYSTEM)}`
        : scoped
    })
  })

  return `${CSS_LAYER_ORDER}\n@layer ${layer} {\n${root.toString()}\n}\n`
}

/**
 * Runs `scopeStylesheet` over every stylesheet and style block under
 * `scopedDirs`. Kirby's are written for a document Kirby owns: a `*` reset,
 * `body` rules, and `:root` blocks whose `--color-*`, `--spacing-*` and
 * `--text-*` names collide with Tailwind's. A plugin's get the same prefix and
 * `PLUGIN_CSS_LAYER`: the Panel loads plugin CSS after its own, so a plugin rule
 * beats a Kirby rule of the same specificity, which source order can't promise
 * here – Nuxt puts a plugin's `index.css` ahead of Kirby's style blocks.
 */
export function kirbyCssPlugin(scopedDirs: string[], layer = CSS_LAYER): Plugin {
  return {
    name: 'kirby-panel:css',
    enforce: 'pre',
    transform(code, id) {
      const file = id.split('?')[0]!
      if (!scopedDirs.some((dir) => file.startsWith(`${dir}/`))) return
      if (!/\.css$/.test(file) && !id.includes('type=style')) return

      return { code: scopeStylesheet(code, file, layer), map: null }
    },
  }
}
