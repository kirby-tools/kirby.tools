## Install

```bash
composer require johannschopplich/kirby-seo-audit
```

Or extract the ZIP from the releases page into `site/plugins/`.

<https://kirby.tools/docs/seo-audit/getting-started/installation.md>

## Add It to a Blueprint

The view button and the field can coexist. The view button is the recommended one:

```yaml [site/blueprints/pages/default.yml]
buttons:
  seo-audit:
    keyphraseField: metaKeyphrase
  open: true
  preview: true
  settings: true
  languages: true
  status: true
```

`buttons` is an allow-list, so Kirby's defaults for the view have to be named alongside `seo-audit` or they disappear. To reach the site view and every page view without editing blueprints, list the button names in Kirby's `panel.viewButtons.site` and `panel.viewButtons.page` options. A Kirby query in `keyphrase` or `synonyms` resolves only in the blueprint. A blueprint's `buttons` wins over the option.

`theme` belongs to the button alone. The field renders results inline instead of in a dialog and adds `persisted`:

```yaml [site/blueprints/pages/default.yml]
fields:
  seoAudit:
    type: seo-audit
```

<https://kirby.tools/docs/seo-audit/configuration/local.md>

## Wiring the Keyphrase

Keyphrase assessments are skipped until the page supplies a keyphrase, unless `assessments` names them explicitly. Two ways, and they answer different questions:

- `keyphraseField` names a blueprint field the editor fills in. Reach for this when each page has its own target term.
- `keyphrase` sets it from the blueprint or a Kirby query. Reach for this when the term is derived, e.g. from the page title.

`synonymsField` and `synonyms` mirror the pair. A Kirby query resolves only in a string; a `{{ }}` inside a `synonyms` list stays unresolved, so a query goes in `synonyms: "{{ page.metaSynonyms }}"`.

`assessments` narrows the report to the checks that matter for the template. `contentSelector` scopes the analysis to the markup that is content, e.g. `#main`.

<https://kirby.tools/docs/seo-audit/configuration/local.md>

## Keeping the Rating Current

Each analysis leaves a rating per page and language:

- A dot on the view button
- `{{ page.seoAuditRating }}` in blueprints
- `sortBy: seoAuditScore asc` to list unrated pages first, then the ones that need work

Publishing the page again marks the rating stale until the next analysis. `analyzeOn: publish` runs that analysis after every publish, silently. Set it once under `johannschopplich.seo-audit.analyzeOn` or per button and field, where `false` switches it off. Ratings live in the plugin cache, so clearing the cache unrates every page.

<https://kirby.tools/docs/seo-audit/guide/ratings.md>

## When the Analysis Fails

The analysis reads the page behind the model's preview URL, so a decoupled frontend is analyzed by pointing the blueprint's `options.preview` at it. While the form has unsaved changes, the URL carries Kirby's `_version=changes` and `_token` query, a custom preview URL included. A frontend that ignores them renders the published content. A preview URL on the Panel's own origin is fetched by the browser. Any other origin is fetched by Kirby on the server, so anything that hides the frontend from the server hides it from the analysis:

- Kirby in Docker reaching a host-machine frontend: rewrite the URL with `johannschopplich.seo-audit.proxy.urlResolver`, a closure that receives the URL and returns the one to fetch. Return the URL unchanged when it needs no rewrite.
- Preview URL behind HTTP auth: pass `basicAuth` through `johannschopplich.seo-audit.proxy.params`.

The error of a failed fetch names the URL actually fetched. The browser console always shows the URL the analysis starts from, which is the preview URL before any `urlResolver` rewrite.

Failures that are not the fetch:

- A missing preview URL stops the analysis: `options.preview: false` in the blueprint, or a role without the `pages.preview` or `site.preview` permission.
- An assessment listed in `assessments` that does not support the page's `lang` aborts the analysis with an error naming the languages it supports. Unlisted, it is skipped silently.
- `logLevel: info` prints the elements `contentSelector` matched and the extracted HTML to the browser console, which is the check for the selector and for a rewrite that reaches the wrong page.

<https://kirby.tools/docs/seo-audit/configuration/global.md>
<https://kirby.tools/docs/seo-audit/guide/preview-url.md>
<https://kirby.tools/docs/seo-audit/guide/assessments.md>
