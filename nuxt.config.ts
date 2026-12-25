import { readdir } from 'node:fs/promises'
import { join, relative } from 'node:path'
import { alternatePath } from './shared/alternate.ts'
import {
  PRODUCT_LIST,
  PRODUCT_THEME_COLORS,
  productChangelogPath,
  productDocsPath,
  productPath,
} from './shared/products.ts'
import { UNLISTED_PATHS } from './shared/unlisted.ts'

const SITE_URL = 'https://kirby.tools'
const IMMUTABLE_CACHE_CONTROL = 'public, max-age=31536000, immutable'

export default defineNuxtConfig({
  modules: [
    '@nuxtjs/robots',
    '@nuxtjs/sitemap',
    '@nuxt/image',
    // Listed ahead of `nuxt-og-image`, which looks for it at setup; `@nuxt/ui` installs it only afterwards.
    '@nuxt/fonts',
    '@nuxt/ui',
    '@nuxt/content',
    '@vueuse/nuxt',
    'motion-v/nuxt',
    'nuxt-llms',
    'nuxt-og-image',
  ],

  compatibilityDate: '2026-11-23',

  future: {
    compatibilityVersion: 5,
  },

  css: ['~/assets/css/main.css'],

  ui: {
    theme: {
      colors: [
        'primary',
        'success',
        'info',
        'warning',
        'error',
        ...Object.keys(PRODUCT_THEME_COLORS),
      ],
    },
  },

  runtimeConfig: {
    public: {
      paddle: {
        clientToken: 'live_92e480cc12385b49df50126b4b9',
      },
    },
  },

  $development: {
    runtimeConfig: {
      public: {
        paddle: {
          clientToken: 'test_16183d48cd7354531054a782859',
        },
      },
    },
  },

  $production: {
    ignore: ['app/pages/illustrations.vue'],
  },

  icon: {
    clientBundle: {
      // Code block icons derive from the info string at runtime, so no scan finds them.
      icons: [
        'vscode-icons:file-type-php',
        'vscode-icons:file-type-yaml',
        'vscode-icons:file-type-js',
        'vscode-icons:file-type-css',
        'vscode-icons:file-type-config',
      ],
      scan: {
        // `ts` for `app.config.ts` and `shared/`, which the default scan skips.
        globInclude: ['**/*.{vue,jsx,tsx,ts,md,mdc,mdx,yml,yaml}'],
      },
    },
    customCollections: [
      {
        prefix: 'tools',
        dir: './app/assets/icons',
      },
    ],
  },

  content: {
    build: {
      markdown: {
        highlight: {
          theme: {
            default: 'github-light',
            light: 'github-light',
            dark: 'github-dark',
          },
          /// keep-sorted
          langs: ['bash', 'diff', 'json', 'php', 'yaml'],
        },
      },
    },

    experimental: {
      sqliteConnector: 'native',
    },
  },

  mdc: {
    highlight: {
      noApiRoute: false,
    },
  },

  image: {
    quality: 80,
    none: {},
  },

  site: {
    url: SITE_URL,
    name: 'Kirby Tools',
  },

  hooks: {
    // The entry chunk imports every illustration lazily, so each page would
    // prefetch all of them.
    'build:manifest': function (manifest) {
      for (const chunk of Object.values(manifest)) {
        if (chunk.src?.startsWith('assets/illustrations/')) {
          chunk.prefetch = false
        }
      }
    },
    // The crawler reads `x-nitro-prerender` only off HTML responses, so the
    // Markdown skill files below the JSON index are listed up front.
    'prerender:routes': async function ({ routes }) {
      const skillsDir = join(import.meta.dirname, 'server/assets/skills')
      const entries = await readdir(skillsDir, {
        recursive: true,
        withFileTypes: true,
      })

      for (const entry of entries) {
        if (!entry.isFile()) continue

        const file = relative(skillsDir, join(entry.parentPath, entry.name))
        routes.add(`/.well-known/agent-skills/${file}`)
      }
    },
  },

  llms: {
    domain: SITE_URL,
    title: 'Kirby Tools',
    description:
      'Plugins for Kirby CMS: AI content generation, an MCP server for agents, translation, SEO auditing, Panel navigation, and a headless API toolkit.',
    // Our own middleware serves the raw Markdown instead of `@nuxt/content`'s `/raw/**` route.
    contentRawMarkdown: false,
    full: {
      title: 'Kirby Tools Full Documentation',
      description: `Every documentation page for all ${PRODUCT_LIST.length} plugins, concatenated as Markdown.`,
    },
    sections: [
      ...PRODUCT_LIST.map((product) => ({
        title: product.name,
        description: [
          `${product.tagline.join(' ')}.`,
          product.configKey
            ? `Composer package \`${product.composerPackage}\`, options under \`${product.configKey}\` in \`config.php\`.`
            : `Composer package \`${product.composerPackage}\`, configured through blueprints rather than \`config.php\`.`,
          product.license === 'commercial'
            ? 'Commercial plugin – free to run locally, licensed for production.'
            : 'Free and open source.',
          `Not for: ${product.notFor}`,
          `Keywords: ${product.keywords.join(', ')}.`,
        ].join(' '),
        contentCollection: 'docs',
        contentFilters: [
          {
            // No slash before the wildcard, so a flat documentation tree keeps
            // its index page at `/docs/<id>`.
            field: 'path',
            operator: 'LIKE' as const,
            value: `/docs/${product.id}%`,
          },
        ],
      })),
      {
        title: 'Blog',
        description: 'Release announcements and background articles.',
        contentCollection: 'posts',
        contentFilters: [{ field: 'path', operator: 'LIKE' as const, value: '/blog/%' }],
      },
      {
        title: 'Licensing',
        description:
          'The license agreement and which plugin generation runs on which Kirby version.',
        contentCollection: 'pages',
        contentFilters: [
          { field: 'path', operator: 'LIKE' as const, value: '/license%' },
          ...UNLISTED_PATHS.map((path) => ({
            field: 'path',
            operator: '<>' as const,
            value: path,
          })),
        ],
      },
      {
        title: 'Upgrading',
        description: 'Moving a Kirby Tools site to Kirby 6.',
        contentCollection: 'pages',
        contentFilters: [
          {
            field: 'path',
            operator: '=' as const,
            value: '/upgrading-to-kirby-6',
          },
        ],
      },
    ],
    notes: [
      'These plugins install via Composer or as a ZIP into `site/plugins/`.',
      "Commercial plugins run unlicensed in local development. Production needs a license key, activated in the Panel's system view and stored in `site/config/.kirby-tools-licenses`. Each plugin is licensed separately.",
      'Append `.md` to any documentation or blog URL to retrieve its Markdown source, for example `https://kirby.tools/docs/copilot/getting-started.md`.',
      `Changelogs, newest release first: ${PRODUCT_LIST.filter((product) => product.hasChangelog)
        .map(
          (product) =>
            `${product.name} ${SITE_URL}${alternatePath(productChangelogPath(product.id))}`,
        )
        .join(', ')}.`,
      `Releases for the remaining plugins live on GitHub: ${PRODUCT_LIST.filter(
        (product) => !product.hasChangelog,
      )
        .map((product) => `${product.name} https://github.com/${product.githubRepo}/releases`)
        .join(', ')}.`,
      `An agent skill per plugin – install with \`npx skills add ${SITE_URL}\`, or read the index at ${SITE_URL}/.well-known/agent-skills/index.json.`,
      `Every entry point above is documented at ${SITE_URL}/ai.md.`,
    ],
  },

  sitemap: {
    zeroRuntime: true,
  },

  ogImage: {
    zeroRuntime: true,
  },

  typescript: {
    nodeTsConfig: {
      compilerOptions: { types: ['node'] },
      include: ['../*.config.ts', '../scripts/**/*', '../layers/*/scripts/**/*'],
    },
  },

  fonts: {
    defaults: { subsets: ['latin', 'latin-ext'] },
    families: [
      { name: 'Inter', weights: [400, 500, 600, 700], global: true, preload: true },
      { name: 'JetBrains Mono', weights: [400, 600] },
      // `global` hands the family to the OG image renderer, which reads no stylesheet.
      { name: 'Instrument Serif', weights: [400], global: true, preload: true },
    ],
  },

  routeRules: {
    // Global
    '/': {
      prerender: true,
      headers: {
        Link: [
          `<${SITE_URL}/sitemap.xml>; rel="sitemap"; type="application/xml"`,
          `<${SITE_URL}/sitemap.md>; rel="sitemap"; type="text/markdown"`,
          `<${SITE_URL}/llms.txt>; rel="describedby"; type="text/plain"`,
          `<${SITE_URL}/llms-full.txt>; rel="describedby"; type="text/plain"`,
        ].join(', '),
      },
    },
    '/llms.txt': { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
    '/llms-full.txt': {
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    },
    '/robots.txt': { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
    '/*.md': {
      headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
    },
    // Cloudflare serves assets with `max-age=0` unless `_headers` says otherwise.
    // Everything below carries a build hash in its name.
    ...Object.fromEntries(
      ['/_nuxt/**.js', '/_nuxt/**.css', '/_nuxt/**.wasm'].map((pattern) => [
        pattern,
        { headers: { 'Cache-Control': IMMUTABLE_CACHE_CONTROL } },
      ]),
    ),
    '/_nuxt/builds/meta/**': {
      headers: { 'Cache-Control': IMMUTABLE_CACHE_CONTROL },
    },
    '/_nuxt/fonts/**': { headers: { 'Cache-Control': IMMUTABLE_CACHE_CONTROL } },
    '/__nuxt_content/**': {
      headers: { 'Cache-Control': IMMUTABLE_CACHE_CONTROL },
    },
    // Unversioned, so a week rather than a year.
    ...Object.fromEntries(
      ['/_ipx/**', '/img/**'].map((pattern) => [
        pattern,
        { headers: { 'Cache-Control': 'public, max-age=604800' } },
      ]),
    ),
    ...Object.fromEntries(UNLISTED_PATHS.map((path) => [path, { prerender: true, robots: false }])),
    // @nuxtjs/robots adds `noindex` to `/404.html` on its own, but renders the
    // server-rendered error page as indexable unless a rule says otherwise.
    '/404.html': { robots: false },
    // Playgrounds
    ...Object.fromEntries(
      PRODUCT_LIST.filter((product) => product.playground).map(({ id, playground }) => [
        `${productPath(id)}/playground`,
        { redirect: { to: playground!, statusCode: 302 } },
      ]),
    ),
    // Core
    '/docs': { redirect: '/' },
    ...Object.fromEntries(
      PRODUCT_LIST.filter((product) => product.docsEntry).map(({ id }) => [
        `/docs/${id}`,
        { redirect: productDocsPath(id) },
      ]),
    ),
    // Copilot
    '/docs/copilot/usage/placeholders': {
      redirect: '/docs/copilot/composer/placeholders',
    },
    '/docs/copilot/usage/files': {
      redirect: '/docs/copilot/composer/files',
    },
    ...Object.fromEntries(
      ['placeholders', 'templates', 'files', 'page-references', 'skills'].flatMap((page) => {
        const from = `/docs/copilot/prompt-dialog/${page}`
        const to = `/docs/copilot/composer/${page}`

        // Agents hold links to the Markdown alternates of these pages.
        return [
          [from, { redirect: to }],
          [alternatePath(from), { redirect: alternatePath(to) }],
        ]
      }),
    ),
    ...Object.fromEntries(
      ['gemini', 'mistral'].flatMap((page) => {
        const from = `/docs/copilot/php-classes/providers/${page}`
        const to = '/docs/copilot/php-classes/providers/openai'

        return [
          [from, { redirect: to }],
          [alternatePath(from), { redirect: alternatePath(to) }],
        ]
      }),
    ),
    '/docs/copilot/usage/blocks-and-layouts': {
      redirect: '/docs/copilot/advanced/blocks-and-layouts',
    },
    '/docs/copilot/usage/reference': {
      redirect: '/docs/copilot/advanced/reference',
    },
    '/docs/copilot/usage/section': {
      redirect: '/docs/copilot/usage/field',
    },
    // Content Translator
    '/docs/content-translator/changelog': {
      redirect: '/content-translator/changelog',
    },
    '/docs/content-translator/configuration': {
      redirect: '/docs/content-translator/configuration/global',
    },
    '/docs/content-translator/php-api': {
      redirect: '/docs/content-translator/php-classes',
    },
    '/docs/content-translator/hooks': {
      redirect: '/docs/content-translator/advanced/hooks',
    },
    '/docs/content-translator/kirbytags': {
      redirect: '/docs/content-translator/advanced/kirbytags',
    },
    '/docs/content-translator/configuration/translator-function': {
      redirect: '/docs/content-translator/providers/custom-translator',
    },
    '/docs/content-translator/configuration/deepl': {
      redirect: '/docs/content-translator/providers/deepl',
    },
    '/docs/content-translator/providers': {
      redirect: '/docs/content-translator/providers/deepl',
    },
    '/docs/content-translator/migration': {
      redirect: '/docs/content-translator/getting-started/migration',
    },
    '/docs/content-translator/php-classes/strategies/deepl-strategy': {
      redirect: '/docs/content-translator/php-classes/strategies#deeplstrategy',
    },
    '/docs/content-translator/php-classes/strategies/copilot-ai-strategy': {
      redirect: '/docs/content-translator/php-classes/strategies#copilotaistrategy',
    },
    '/docs/content-translator/php-classes/strategies/callable-strategy': {
      redirect: '/docs/content-translator/php-classes/strategies#callablestrategy',
    },
    '/docs/content-translator/cli-automation/ai-strategy': {
      redirect: '/docs/content-translator/cli-automation/single-page#translate-with-ai-for-one-run',
    },
    // SEO Audit
    '/docs/seo-audit/guide/audit-url': {
      redirect: '/docs/seo-audit/guide/preview-url',
    },
    // Headless
    '/docs/headless/migration': {
      redirect: '/docs/headless/getting-started/migration',
    },
    '/docs/headless/advanced/api-builder': {
      redirect: '/docs/headless/usage/api-builder',
    },
    // Other plugins
    '/docs/live-preview/changelog': { redirect: '/live-preview/changelog' },
  },

  prerender: {
    crawlLinks: true,
    routes: ['/robots.txt', '/sitemap.md', '/.well-known/agent-skills/index.json'],
  },

  experimental: {
    prerenderErrorPages: true,
  },
})
