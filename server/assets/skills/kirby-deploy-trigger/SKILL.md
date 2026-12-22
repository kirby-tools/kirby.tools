## Install

```bash
composer require johannschopplich/kirby-deploy-trigger
```

Or extract the ZIP from the releases page into `site/plugins/`.

Then set the hook URL and add the button to the site blueprint:

```php [site/config/config.php]
return [
    'johannschopplich.deploy-trigger' => [
        'deployUrl' => 'https://api.netlify.com/build_hooks/<hook-id>'
    ]
];
```

```yaml [site/blueprints/site.yml]
buttons:
  - open
  - preview
  - deploy-trigger
  - languages
```

`buttons` is an allow-list, so Kirby's defaults have to be named alongside `deploy-trigger` or they disappear. A page blueprint takes the same entry. To reach every page view without editing blueprints, list the button names in Kirby's `panel.viewButtons.page` option. A blueprint's `buttons` wins over the option.

<https://kirby.tools/docs/deploy-trigger.md>

## Sending a Token or a Body

`requestOptions` takes the options of Kirby's `Remote` class: a token goes in `headers`, a body in `data`, and a hook slower than the 10-second default needs `timeout`. An array in `data` is sent as form fields, so a JSON hook takes `json_encode()` and a `Content-Type: application/json` header.

<https://kirby.tools/docs/deploy-trigger/configuration.md>

## Vercel, Netlify, and GitHub Actions

Vercel and Netlify hand out a URL that needs no token. GitHub Actions takes `https://api.github.com/repos/<owner>/<repo>/dispatches` with an `agent`, a bearer token with write access to **Contents**, and `json_encode(['event_type' => 'deploy'])` matching the workflow's `repository_dispatch` types. The workflow file has to be on the default branch; on any other, GitHub answers 204 and runs nothing.

<https://kirby.tools/docs/deploy-trigger/platforms.md>

## Keeping a Role From Deploying

In a role blueprint's `permissions`, `deploy: false` under `johannschopplich.deploy-trigger` hides the button and makes the server refuse the request. `"*": false` turns `deploy` off too; `deploy: true` under `johannschopplich.deploy-trigger`, next to the wildcard, grants it back.

<https://kirby.tools/docs/deploy-trigger/permissions.md>

## When a Deployment Fails

For an error status, the Panel error names the hook's status code and its response body, unless the body is an HTML page. For an unknown host or a timeout, it names the connection error. `Missing "johannschopplich.deploy-trigger.deployUrl" plugin option` means `deployUrl` is absent or empty in the config the Panel runs with, as with an unset environment variable.

<https://kirby.tools/docs/deploy-trigger.md>
