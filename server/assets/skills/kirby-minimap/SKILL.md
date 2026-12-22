## Install

```bash
composer require johannschopplich/kirby-minimap
```

Or extract the ZIP from the releases page into `site/plugins/`.

The minimap appears next to the site view and every page view. Below Kirby's 960-pixel menu breakpoint it becomes an overlay that starts closed. There is no `config.php` namespace and nothing to add to a blueprint.

<https://kirby.tools/docs/minimap.md>

## When a Field or Block Is Missing From the Outline

`gap`, `hidden`, and `line` are never listed, nor are `headline` and `info` fields. Everything else follows the open tab, so a field on another tab is not missing, only elsewhere. A field also drops out while its `when` condition hides it. A `blocks` or `layout` field unfolds into its blocks. A `structure` or `object` field is one entry, and the blocks inside it stay hidden.

<https://kirby.tools/docs/minimap/fields-support.md>
