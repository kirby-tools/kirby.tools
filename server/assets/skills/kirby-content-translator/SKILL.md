## Install

```bash
composer require johannschopplich/kirby-content-translator
```

Or extract the ZIP from the releases page into `site/plugins/`.

The site must be multi-language. The plugin translates between Kirby's configured languages and adds none.

<https://kirby.tools/docs/content-translator/getting-started/installation.md>

## Which Strategy Translates

Without `strategy`, PHP and CLI runs use DeepL, and the Panel offers whichever of DeepL and Copilot has an API key. `'ai'` removes DeepL from the Panel.

| `strategy` | Resolves to                   | Needs                                                                          |
| ---------- | ----------------------------- | ------------------------------------------------------------------------------ |
| `'deepl'`  | `DeepLStrategy`               | `DeepL.apiKey`                                                                 |
| `'ai'`     | `CopilotAIStrategy`           | the Kirby Copilot plugin installed and configured                              |
| `Closure`  | wrapped in `CallableStrategy` | signature `fn (string $text, string $target, ?string $source): string`         |
| `Strategy` | used as-is                    | an implementation of `JohannSchopplich\ContentTranslator\Translation\Strategy` |

A closure or `Strategy` instance enables the translation buttons without a `DeepL.apiKey`. `'ai'` runs through Copilot's provider configuration. Shape its output with the global `ai.systemPrompt`, or per blueprint with `systemPrompt`. A closure that cannot translate a text returns an empty string, and the field keeps its source text.

<https://kirby.tools/docs/content-translator/configuration/global.md>
<https://kirby.tools/docs/content-translator/providers/deepl.md>
<https://kirby.tools/docs/content-translator/providers/ai-translation.md>
<https://kirby.tools/docs/content-translator/providers/custom-translator.md>

## Adding It to the Panel

A view button, a field, or both:

```yaml [site/blueprints/pages/default.yml]
buttons:
  content-translator: true
  open: true
  preview: true
  settings: true
  languages: true
  status: true

fields:
  contentTranslator:
    type: content-translator
```

`buttons` is an allow-list, so Kirby's defaults have to be named alongside `content-translator` or they disappear. To reach every view without editing blueprints, list the button names in Kirby's `panel.viewButtons.<view>` option. A blueprint's `buttons` wins over the option. Where a blueprint's view button and field set the same property, the view button wins.

Kirby's language view, where the button translates language variables, has no blueprint: only `panel.viewButtons.language` puts the button there, listed alongside Kirby's `open`, `settings`, and `delete`. The button saves directly, and Kirby rewrites the language definition file as a plain array: a file that builds its variables in PHP, such as from a YAML file, loses that code.

<https://kirby.tools/docs/content-translator/configuration/local.md>
<https://kirby.tools/docs/content-translator/panel/language-variables.md>

## What Gets Translated

The defaults translate every text-like field. These settings narrow the set and compose with each other. A blueprint value replaces the global one:

- `fieldTypes` – which field **types** participate. A container type opens its contents but does not translate them: Kirby's text, heading, and quote blocks hold `writer` fields, so they need both `blocks` and `writer` in the list. Kirby's `code` block and a tags field with `accept: options` are never translated.
- `includeFields` and `excludeFields` – which **top-level** field names participate. A field nested in a block, structure, layout, or object is reached through its parent, never by its own name. Both still respect `fieldTypes`.
- `translate: false` in a field's blueprint wins over all of the above. When a field refuses to translate and the config looks right, that flag is the first thing to check.
- `content-translator: false` on a field keeps its value out of translation at any depth, nested fields included. Set it on a block's fields, not on the block type, and on an entries field itself, not on its inner `field`. Use it for class names and other technical values a translation would break: editors can still change them in every language, while `translate: false` disables the field in the secondary languages. An import or a batch translation still overwrites the value with the source language's; a top-level field that has to keep a value per language goes into `excludeFields`.
- `kirbyTags` – excluded by default. Opt in per tag type, naming only the attributes that carry prose: `link: [text, title]`, `image: [alt, title, caption]`.

`title` and `slug` are separate booleans, both `false` by default. `slug` is ignored on file and site models and on the home and error pages.

```php [site/config/config.php]
return [
    'johannschopplich.content-translator' => [
        'strategy' => 'deepl',
        'DeepL' => ['apiKey' => 'your-deepl-api-key'],
        'fieldTypes' => ['blocks', 'list', 'text', 'textarea', 'writer'],
        'title' => true,
        'slug' => true,
    ],
];
```

<https://kirby.tools/docs/content-translator/configuration/local.md>
<https://kirby.tools/docs/content-translator/advanced/kirbytags.md>

## When Something Looks Wrong

- The browser console names the field, the language, and the reason. A `placeholder mismatch` means the translation damaged a KirbyTag placeholder, and the field keeps its source text on every provider. <https://kirby.tools/docs/content-translator/panel/translation-results.md>
- The hooks fire for DeepL, custom strategies, the CLI, and `Translator` calls. AI translation started in the Panel runs in the browser and never reaches them, so terminology or logging wired up in a hook skips it. <https://kirby.tools/docs/content-translator/advanced/hooks.md>
- The coverage dashboard counts each page by the options of its own blueprint, together with the pages and files its `cascade` names. A ring that looks stale after a blueprint change needs `kirby clear:cache johannschopplich.content-translator`. <https://kirby.tools/docs/content-translator/panel/translation-coverage.md>
- Child pages, module pages, or file metadata stay untranslated because they are separate models: name them in the `cascade` option of the view button or field – there is no global `cascade` option. Each is translated by the options of its own blueprint, not the host's. A failing query yields an empty cascade without an error. <https://kirby.tools/docs/content-translator/advanced/cascade.md>
- Batch translation runs two languages in parallel. On provider rate-limit errors set `batchConcurrency` to `1`. <https://kirby.tools/docs/content-translator/configuration/global.md#batchconcurrency>
- `Kirby found no blueprint for this content` means the blueprint lookup failed: the blueprint filename must match the template exactly, including case. <https://kirby.tools/docs/content-translator/panel/translation-results.md>
- `new DeepL()` at the top level of `config.php` throws `AuthException: Missing DeepL API key` even with the key set, because the client reads the key as it is built. Build a strategy instance or a custom client inside Kirby's `ready` callback. <https://kirby.tools/docs/content-translator/php-classes/strategies.md#deeplstrategy>

## Scripting It

`Translator` is the PHP entry point, and the CLI recipes wrap it: single page, all children, whole site, file metadata, and a Janitor command.

<https://kirby.tools/docs/content-translator/cli-automation/single-page.md>
<https://kirby.tools/docs/content-translator/php-classes/translator.md>
