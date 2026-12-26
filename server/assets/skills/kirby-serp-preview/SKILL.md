## Install

```bash
composer require johannschopplich/kirby-serp-preview
```

Or extract the ZIP from the releases page into `site/plugins/`.

Then add the field to a blueprint:

```yaml [site/blueprints/pages/default.yml]
fields:
  serpPreview:
    type: serp-preview
```

<https://kirby.tools/docs/serp-preview.md>

## Pointing It at a Meta Title and Description

`titleContentKey` and `descriptionContentKey` name the fields the snippet reads.

```yaml [site/blueprints/pages/default.yml]
fields:
  serpPreview:
    type: serp-preview
    titleContentKey: metaTitle
    descriptionContentKey: metaDescription
    defaultDescription: '{{ site.metaDescription }}'
```

A content key takes a field name, not a query – a `{{ ... }}` there is read literally and finds nothing. Without a `titleContentKey` or `defaultTitle`, the title line is the page title as last saved, followed by the site title.

<https://kirby.tools/docs/serp-preview/configuration.md>

## Favicon & URL Line

`faviconUrl`, `siteTitle`, and `siteUrl` accept Kirby queries. Point `faviconUrl` at the site's ICO or PNG, since Google Search does not support SVG favicons. `siteUrl` defaults to the URL Kirby runs under, so a staging install sets the production URL, its subfolder included. The path of the page's preview URL below the Kirby install follows, language prefix included. A blueprint whose `options.preview` is `false` leaves the line at the site URL.

```yaml [site/blueprints/pages/default.yml]
fields:
  serpPreview:
    type: serp-preview
    faviconUrl: '{{ site.favicon.toFile.url }}'
    siteUrl: https://example.com
```

<https://kirby.tools/docs/serp-preview/configuration.md>

## Shortening the Text Rather Than Clipping It

The field clamps the title to one line and the description to two. A formatter closure shortens the text before the clamp:

```php [site/config/config.php]
use Kirby\Toolkit\Str;

return [
    'johannschopplich.serp-preview' => [
        'formatters' => [
            'description' => fn (string $value, \Kirby\Cms\Page $page) => Str::short(strip_tags($value), 160)
        ]
    ]
];
```

A formatter that throws shows no error in the Panel: the snippet keeps the last text a formatter returned, or the unformatted text before the first success, and the failed request is in the browser's network tab. On the site view the page is the home page.

<https://kirby.tools/docs/serp-preview/formatters.md>
