## Install

```bash
composer require johannschopplich/kirby-copilot
```

Or extract the ZIP from the releases page into `site/plugins/`.

<https://kirby.tools/docs/copilot/getting-started/installation.md>

## Minimum Working Config

One provider with a valid key, under `johannschopplich.copilot`. Nothing generates in the Panel or from PHP until this exists.

```php [site/config/config.php]
return [
    'johannschopplich.copilot' => [
        'provider' => 'google',
        'providers' => [
            'google' => [
                'apiKey' => 'your-google-api-key',
            ],
        ],
    ],
];
```

`provider` names the active one of `openai`, `anthropic`, `google`, or `mistral`. `providers` holds credentials for each. Every provider takes `model` for generation and `completionModel` for inline suggestions. Both have per-provider defaults, so omit them unless the project needs specific versions. `reasoningEffort`, set beside `provider` (default `medium` in the Panel, unset from PHP), trades speed for depth.

<https://kirby.tools/docs/copilot/configuration/global.md>

## Gateways and OpenAI-Compatible Endpoints

Any endpoint that speaks the OpenAI shape is `provider: 'openai'` with a custom `baseUrl` – Vercel AI Gateway, Cloudflare AI Gateway, OpenRouter, llama.cpp, vLLM, LiteLLM. Copilot defaults to the Responses API; an endpoint that only exposes `/v1/chat/completions` needs `api: 'chat'`. Without it, requests fail with 404 or JSON parse errors.

| Endpoint                                     | `api`  |
| -------------------------------------------- | ------ |
| Direct OpenAI, Vercel AI Gateway, OpenRouter | –      |
| Cloudflare AI Gateway `…/openai`             | –      |
| OpenCode                                     | `chat` |

**Set `completionModel` explicitly unless `model` is an OpenAI model.** Copilot otherwise requests OpenAI's default completion model, and throws where `model` carries a foreign prefix such as `google/…`. Inline suggestions then fail while everything else works.

Structured output and `reasoningEffort` only reach a non-OpenAI model as far as the gateway translates them. For full control over Anthropic or Google models, configure that provider directly.

<https://kirby.tools/docs/copilot/configuration/global.md>

## Choosing a Panel Surface

The surfaces are independent. Pick what the blueprint needs rather than adding all of them:

| Surface            | Fits                                                                                           |
| ------------------ | ---------------------------------------------------------------------------------------------- |
| View button        | generating several fields at once from one prompt                                              |
| Toolbar buttons    | rewriting a selection inside a writer or textarea field                                        |
| Inline suggestions | ghost text while typing, on in every writer field                                              |
| Copilot field      | one field; can lock the prompt (`editable: false`) and attach the current file (`files: auto`) |

Every surface but the inline suggestions takes follow-ups that revise a result; a Copilot field with `editable: false` takes none. The view button sends the view's field values with a prompt, unsaved changes included, so a prompt about the page needs no placeholder; `viewContent: false` on the button or in `config.php` sends the prompt alone.

```yaml [site/blueprints/pages/default.yml]
buttons:
  copilot: true
  open: true
  preview: true
  settings: true
  languages: true
  status: true
```

`buttons` and a writer's `toolbar.marks` are allow-lists: Kirby's default buttons have to be named alongside `copilot`, or they disappear. The writer button goes in `toolbar.marks`. A `marks` list on the field strips every mark it leaves out from stored content on the next save, so add none for the button; a field that already has one names `copilot` there too. To reach every view without editing blueprints, list the button names in Kirby's `panel.viewButtons.<view>` option. A Kirby query in `userPrompt` or `systemPrompt` resolves only in the blueprint. A blueprint's `buttons` wins over the option.

`'completion' => false` in `config.php` stops ghost text appearing on its own while the shortcut still requests one.

<https://kirby.tools/docs/copilot/configuration/local.md> and <https://kirby.tools/docs/copilot/usage/inline-suggestions.md>

## Generating Blocks and Layouts

A view button or Copilot field writing to a `blocks` or `layout` field generates whole blocks from the site's own block blueprints. `excludedBlocks` in `config.php` keeps block types such as custom forms out everywhere, for connected agents too. `copilot: false` at the top of a block blueprint does the same from the blueprint, which suits a theme or plugin that ships its blocks. `copilot: false` on a blueprint field keeps that one field out, at any depth, and a generated block holds the field's single-value `default`. `copilot: { generate: false }` keeps a field or block type out of Panel generations alone, `copilot: { agents: false }` from agents alone: put `generate: false` on design fields such as spacing and animations. None of them is access control: an agent still reads a nested field's stored value inside its parent's. A `description` key on a custom block blueprint tells the AI model what the block is for, and is what a connected agent picks a type by. Generated content is appended to the field; only a Copilot field with `insertMode: replace` overwrites it.

<https://kirby.tools/docs/copilot/advanced/blocks-and-layouts.md> and <https://kirby.tools/docs/copilot/configuration/local.md>

## Driving Generation From PHP

`Client::instance()` reads the same `johannschopplich.copilot` options as the Panel and keeps them until `Client::reset()`. `generateText` and `generateObject` are the calls. The provider's `timeout` (120 seconds, set per provider alongside `apiKey`) bounds one request, and a request that hits it is retried up to three times; in a hook or controller the web server's read timeout applies to the whole call.

<https://kirby.tools/docs/copilot/php-classes/client.md> and <https://kirby.tools/docs/copilot/php-classes/providers/openai.md>

## Prompt Templates and Skills

`promptTemplates` and `skills` in `config.php` give every editor the same prompts: a template is a whole prompt, a skill a house rule layered onto any prompt with `@skill://<id>`.

<https://kirby.tools/docs/copilot/composer/templates.md> and <https://kirby.tools/docs/copilot/composer/skills.md>

## Connecting Agents

`'agents' => true` under `johannschopplich.copilot` lets Panel users connect an agent to the MCP URL, by default `https://<site>/api/copilot/mcp`, if the agent can log in to remote MCP servers with OAuth. The agent logs in through the Panel, works as that Kirby user within their role, and brings its own model, so it needs no provider. Keep a role out with `copilot-agents: false` under `permissions.access` in its blueprint.

```bash
claude mcp add --transport http kirby https://example.com/api/copilot/mcp
```

Then `/mcp` in Claude Code or `claude mcp login kirby` opens the Panel's login.

The user picks the connection permissions in the Panel's consent view, capped by their role, and changes them later in the **Agents** view. House rules for agents go where editors read them: a field's `help` or `placeholder`, or an info field. A rule for agents alone is `copilot: { instructions: '…' }` on a field or at the top of a block blueprint; a `{{ … }}` query in it must read a value only developers set, since the agent follows the result. A plugin field type that extends no core field is writable once a `Kirby::plugin()` call maps it to a core type in its extensions, not in `config.php`: `'johannschopplich.copilot' => ['fieldTypes' => ['rating' => 'number']]`. A role blueprint withholds publishing or deleting from agents with `agentsPublish: false` or `agentsDelete: false` under `permissions.johannschopplich.copilot`. Remove Copilot's permissions from the role blueprints before uninstalling the plugin: with `debug` on, a permission no plugin defines stops the Panel with an error.

The hosting has to pass the `/.well-known/` discovery paths and the `Authorization` header to Kirby. The Panel's **Agents** view checks this from the browser and names the fix. HTTP basic auth has to exempt the paths agents use. An agent connected through its provider reaches the MCP URL from the provider's servers, so it needs a site reachable from the internet, which the browser check doesn't test. An agent may remember the login server of an earlier connection: after a server fix, remove the MCP URL from the agent and add it again.

<https://kirby.tools/docs/copilot/agents.md>, <https://kirby.tools/docs/copilot/agents/tools.md>, <https://kirby.tools/docs/copilot/agents/hosting.md>, and <https://kirby.tools/docs/copilot/configuration/local.md>

## When Generation Fails

**A generation times out** – before any text appears: the web server's read timeout ran out before the response started, such as nginx's `fastcgi_read_timeout`. Midway, with _Failed to process successful response_, _No object generated_, or _Unterminated string_: a limit on the request's total time, such as PHP-FPM's `request_terminate_timeout`. The troubleshooting page has the setting for each web server. For a Panel generation, raising PHP's `max_execution_time` helps only where the host disables `set_time_limit`; otherwise Copilot lifts it. From PHP, a run that stops at the output token limit is no timeout – raise `providers.anthropic.maxTokens` or lower `reasoningEffort`.

**A missing API key** – the PHP `Client` fails with `Missing API key in "johannschopplich.copilot.providers.<name>.apiKey"`, the Panel with `Missing API key for the "<name>" provider`. The key sits under `providers.<name>.apiKey`. A key read from an environment variable resolves in the environment the **Panel** runs under, which routinely differs from the CLI's.

**An option that is silently wrong** – with Kirby's `debug` off, the Panel does this without an error:

- It swaps an option value it cannot use for the default.
- It drops a `promptTemplates` or `skills` entry it cannot read.

With `debug` on, the exception names the option. An unknown `provider` fails either way, in the Panel and from PHP: `Unknown provider "<name>"`.

**Blocks come back malformed** – generate fewer blocks per prompt and set `logLevel: 'debug'` to see the prompts that were sent in the browser console. Through a gateway, confirm it translates `json_schema` at all.

**A generation with many fields fails** – `The fields are more than Google Gemini generates in one run.`, or the same for Anthropic Claude. Pick fewer fields, allow fewer block types (`fieldsets`, `excludedBlocks`, `copilot: false` on a block blueprint), or put `copilot: { generate: false }` on design fields.

**Inline suggestions never appear** – in order: a writer field with its own `marks` lists `copilot-suggestions`, `completion` is not `false`, and for a `model` that isn't an OpenAI model, `completionModel` is set.

<https://kirby.tools/docs/copilot/advanced/troubleshooting.md>

## When an Agent's Write Goes Wrong

A refused write or delete tells the connected agent why and what to do. One failure doesn't explain itself:

**An agent's write is overwritten** – a field the editor also changed in an open Panel view keeps the value saved last. With `cache.agents: false`, or behind several servers without a shared cache, the open view never reloads, and **Save** or **Discard** there drops the agent's write.

<https://kirby.tools/docs/copilot/agents/permissions-and-review.md> and <https://kirby.tools/docs/copilot/agents/hosting.md>
