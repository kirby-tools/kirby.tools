## Install

```bash
composer require johannschopplich/kirby-headless
```

Or extract the ZIP from the releases page into `site/plugins/`.

<https://kirby.tools/docs/headless/getting-started/installation.md>

## Configuration

Its config namespace is the bare `headless` key, not `johannschopplich.headless`.

```php [site/config/config.php]
return [
    'headless' => [
        'token' => 'your-secret-token',
        'globalRoutes' => true,
    ],
];
```

`globalRoutes` is the fork in the road. Left off, Kirby routes as usual and the plugin only adds its endpoints. Turned on, a catch-all serves **every** page as JSON and Kirby stops rendering HTML – which is what a decoupled site wants and what a hybrid site must avoid.

CORS is Kirby's own, under the top-level `cors` key. `'cors' => true` alone sends no `Access-Control-Allow-Headers`, so the browser stops a request carrying `Authorization`, `X-Language`, or `Content-Type: application/json` at preflight; `'cors' => ['allowHeaders' => true]` fixes it.

<https://kirby.tools/docs/headless/configuration/cors.md>

## Token

Without a `headless.token`, every route the token guards is open: under `globalRoutes`, the whole site. `null` counts as no token, so an env helper that returns `null` for a missing variable opens the site; `env('…') ?? ''` closes it. A token that is set but blank answers every guarded request with `401`, so check the env before the code.

Under `globalRoutes`, clean file URLs like `/about/hero.jpg` need the token and additionally Kirby's `content.fileRedirects`, which is off by default.

`/api/__sitemap__` and `/api/__template__` require the token too. They sit outside the catch-all and stay available with `globalRoutes` off.

<https://kirby.tools/docs/headless/configuration/authentication.md>

## JSON Templates

A JSON template is an ordinary Kirby template that returns JSON. On a page URL, the `X-Language` header only applies with one language at the site root; where every language carries a prefix, Kirby redirects an unprefixed path before the header is read.

<https://kirby.tools/docs/headless/usage/json-templates.md>

## KQL

`/api/kql` needs the official plugin installed (`composer require getkirby/kql`). Bearer auth needs both `kql.auth` set to `'bearer'` and a `headless.token`; without the token, `/api/kql` silently falls back to Kirby's native API auth.

A request names its language through the `X-Language` header or a `?language=` query parameter, and the query parameter wins when both are sent.

<https://kirby.tools/docs/headless/usage/kql.md>

## Resolving UUIDs

`toResolvedBlocks()` and `toResolvedLayouts()` turn the `page://` and `file://` UUIDs inside a field into URLs and objects. `resolvePermalinks()` turns the `/@/page/…` and `/@/file/…` permalinks and the `page://`, `file://`, and `site://` UUIDs in `href` and `src` attributes into URLs. Their options live under the top-level `blocksResolver` and `permalinksResolver` keys, not under `headless`. Out of the box only the `image` field of Kirby's `image` block resolves; other file fields go in `blocksResolver.files`, page fields in `blocksResolver.pages`. A `blocksResolver.files` list replaces that default rather than extending it. Without `'image' => 'image'` in the list, the image block hands out UUIDs again.

`frontendUrl()`, `breadcrumbMeta()`, and `i18nMeta()` build the navigation data a frontend needs.

<https://kirby.tools/docs/headless/usage/field-methods.md>
<https://kirby.tools/docs/headless/usage/page-methods.md>

## Sitemap

`/api/__sitemap__` lists the indexable pages. Filters under `headless.sitemap` narrow it: `exclude.templates`, `exclude.pages` (IDs or regex, or a callable returning them), and an `isIndexable` closure.

On a multi-language site it lists only the pages translated into the request's language, the default unless `?language=` or `X-Language` names another, and `headless.sitemap.hreflang` maps a language code that is not an ISO 639-1 code to its `lang` value: `['jp' => 'ja']`. A sitemap covering every language fetches once per language.

<https://kirby.tools/docs/headless/usage/json-templates.md>

## Building Your Own Endpoint

`Api::createHandler()` runs middlewares in order and returns as soon as one yields anything but `null` or an array. `Middlewares::hasBearerToken()` therefore comes first, or a resolver answers before the token is checked. `hasBearerToken()` is called (it returns the middleware); every other middleware is passed as a callable, `Middlewares::tryResolvePage(...)`. On a multi-language site, a route using `applyLanguageHeader()`, `tryResolveFiles()`, or `tryResolvePage()` needs `'language' => '*'`, or every path resolves to the home page.

<https://kirby.tools/docs/headless/usage/api-builder.md>

## Panel Preview

`headless.panel.frontendUrl` is what `page.frontendUrl` and `site.frontendUrl` rebase onto. Without it both return `null`, and a blueprint `preview` built from them leads nowhere. `headless.panel.redirect` sends a browser that opens the backend URL to the Panel, but only inside the catch-all (`globalRoutes` on) or a route built with `hasBearerToken(true)`.

<https://kirby.tools/docs/headless/configuration/panel.md>
