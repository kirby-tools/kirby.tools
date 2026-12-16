---
name: kirby-panel-mock-styles
description: Building or styling a stand-in for a Kirby Panel component (`Panel*.vue` under `layers/kirby-panel/app/components/`), or binding a plugin's own component in its place – what to name it, where a rule goes, how to spell it so it compiles in the plugin too, and what to check it against. The docs site's own components under `app/components/` follow Nuxt UI instead.
---

# Panel Mock Styling

A stand-in for a Kirby component is `Panel<Name>`, and its hook class `.panel-<name>`. Its props take the names the Kirby component declares – the current ones, where Kirby has since renamed them. A prop that exists only so a Mock can hold a state neither Kirby nor the plugin names is spelled in prose and says why it exists, the way `PanelCopilotComposer` does with `dropdown`.

A plugin's component comes from the plugin: a binding named after what the Panel registers – `PanelSeoAuditField` for `k-seo-audit-field` – imports it from `#kirby-plugin/<ProductId>`, the plugin's `src/panel/site.ts`. What it imports is the presentational half the plugin splits off, `Ui/<Name>Body.vue`, and the binding stands where the plugin's own container does: it passes the props the plugin's PHP sends by default and the labels from the plugin's factory, called with the site's `translate`. A component that reads the Panel itself comes whole, and its binding passes the page through `providePanelPage`, the way `PanelSerpPreviewField` does. The plugin's `translations` export is spread into `runtime/translate.ts`, its `icons` export into `runtime/extensions.ts`. The hook class is the plugin's own, `.k-serp-preview-field`; a binding adds one, `.panel-deploy-trigger-button`, only where the plugin's markup carries none.

The Mocks render Kirby's Panel from Kirby's own components, so a rule spends Kirby's tokens wherever Kirby has one. Three places it can live, in the order to try them: a class Kirby already ships, a Tailwind utility on the element the Mock renders, a `<style>` block for everything else.

Kirby's whole sheet sits in the `kirby` cascade layer, below `utilities` (`app/assets/css/main.css`), so a utility beats any Kirby rule on the same element, whatever the specificity.

## Borrowed Kirby Classes

Kirby ships styling that no component exposes to a Mock: `.k-textarea-input-native` lives in the style block of `Forms/Input/TextareaInput.vue`. Every component in `runtime/components.ts` carries its styles into the bundle; a component outside it lends its styles through an explicit `<Component>.vue?vue&type=style&index=0&lang.css` import. Put the class on the element and add utilities for the declarations that differ, the way `PanelNotification.vue` does with `k-panel-notification absolute` on its button.

## Tailwind

A rule over an element the Mock itself renders goes on that element as a utility. Spend Kirby's token through the `(--var)` shorthand, and take the bracket form where the shorthand cannot carry it:

```
gap-(--spacing-2)
text-[length:var(--text-font-size)]/[var(--text-line-height)]
text-[color:var(--color-text-dimmed)]
```

Kirby's scale is coarse and its steps are declared in `layers/kirby-panel/kirby/panel/src/styles/config/`. Off-scale steps (`gap-1.5`, `size-3`) and anything outside the Panel – the Mock's own page margin – take the plain utility.

A class mirrored from a plugin has to mean the same on both sides, and the plugins compile with UnoCSS Wind3, not Tailwind v4. So the token takes its bracket form, the prefix goes on the utility alone, and sibling spacing is spelled out as `[&>*+*]:mt-[var(--spacing-4)]` on both sides, because the two engines compile `space-*` to different selectors.

## `<style>`

A rule earns a block when it

- reaches an element the Mock does not render – `.panel-mock .k-field-type-preview [data-theme="passive"]:empty`
- needs a selector no element can carry – `:has()`, an attribute selector, `@container`, a media query
- sets a custom property – `--dialog-padding`, `--copilot-composer-outline` – unless it mirrors a plugin's utility, which stays a utility

Scope it under `.panel-mock`: Kirby's own selectors are rewritten to that prefix, and the rule should reach nothing outside a Mock. Keep the component's hook class (`.panel-dialog`) on the element so sibling components can target it.

A Mock renders into the Stage, `.panel-mock-stage`. A rule about what the Panel would supply around a component reaches it from the Mock's own block: `.panel-mock .panel-mock-stage:has(> .panel-mock-view > .panel-dialog)` – the view sits in a wrapper without a box, `.panel-mock-view`, and a dialog over it in `.panel-mock-portal`. A container query names `panel-stage`: Kirby's dialogs are containers too, and an unnamed query measures whichever is nearest.

A block that departs from Kirby or the plugin names what that side does and why the Mock differs, the way `PanelLivePreviewField.vue` does: the Panel always shows the plugin's frame, empty until the first render, and a Mock that stages the header alone would carry an empty frame below it.

## Checking a Mock

A running plugin playground is authoritative for the plugin's own markup and for Kirby's rendering. A divergence between a Mock and the plugin it depicts is a finding about both repos; settle which side is wrong before patching either. Kirby's templates, props and defaults are also readable in `layers/kirby-panel/kirby`.
