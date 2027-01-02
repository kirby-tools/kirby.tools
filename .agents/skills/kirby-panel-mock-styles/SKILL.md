---
name: kirby-panel-mock-styles
description: Building, binding or styling a Mock's Panel components – a `Panel*.vue` under `layers/kirby-panel/app/components/`, or a rule from `app/components/` that styles them – what to name it, where a rule goes, and what to check it against. The site's own UI follows Nuxt UI instead.
---

# Panel Mocks

A stand-in for a Kirby component is `Panel<Name>`. Its props take the names the Kirby component declares – the current ones, where Kirby has since renamed them. A prop that exists only so a Mock can hold a state neither Kirby nor the Plugin names is spelled in prose and says why it exists, the way `PanelCopilotComposer` does with `dropdown`.

A component carries a hook class only where a rule targets it: a stand-in's is `.panel-<name>`, a binding's is the Plugin's own (`.k-serp-preview-field`), or `.panel-<name>` where the Plugin's markup carries none (`.panel-deploy-trigger-view-button`).

## Plugin Components

A Plugin's component comes from the Plugin, through a binding that stands where the Plugin's own container does:

- It is named after what the Panel registers: `PanelSeoAuditField` for `k-seo-audit-field`, `PanelCopilotViewButton` for `k-copilot-view-button`.
- It imports from `#kirby-plugin/<ProductId>`, the Plugin's `src/panel/site.ts`: the presentational half the Plugin splits off, as a rule `Ui/<Name>Body.vue`, or the whole component where that one reads the Panel.
- It passes the props the Plugin's PHP sends by default.
- It takes the labels from the Plugin's label factories, such as `createFieldLabels`, called with the site's `translate`; where the Plugin's container builds them inline, the same keys through `translate`.
- It hands a whole component that reads the page off the Panel – its title, its content – that page through `providePanelPage`, the way `PanelSerpPreviewField` does.

The Plugin's `translations` export is spread into `runtime/translate.ts`, its `icons` export into `runtime/extensions.ts`.

## Where a Rule Goes

A rule spends Kirby's tokens wherever Kirby has one. Three places it can live, in the order to try them: a class Kirby already ships, a Tailwind utility on the element the Mock renders, a `<style>` block for everything else.

Kirby's sheet and the Plugins' sit in the `kirby` and `kirby-plugins` cascade layers, below `utilities` (`app/assets/css/main.css`), so a utility beats any Kirby or Plugin rule on the same element, whatever the specificity.

## Borrowed Kirby Classes

Kirby ships styling that no component exposes to a Mock: `.k-panel-notification` lives in the style block of `View/Notifications.vue`. Every component in `runtime/components.ts` carries its styles into the bundle; a component outside it lends its styles through an explicit `<Component>.vue?vue&type=style&index=0&lang.css` import. Put the class on the element and add utilities for the declarations that differ, the way `PanelNotification.vue` does with `k-panel-notification absolute` on its button.

## Tailwind

A rule over an element the Mock itself renders goes on that element as a utility. Spend Kirby's token through the `(--var)` shorthand, and take the bracket form where the shorthand cannot carry it:

```
gap-(--spacing-2)
text-[length:var(--text-font-size)]/[var(--text-line-height)]
text-[color:var(--color-text-dimmed)]
```

Kirby's scale is coarse and its steps are declared in `layers/kirby-panel/kirby/panel/src/styles/config/`. Off-scale steps (`gap-1.5`, `size-3`) and anything outside the Panel – the Mock's own page margin – take the plain utility.

A class mirrored from a Plugin has to mean the same on both sides, and the Plugins compile with UnoCSS Wind3, not Tailwind v4. So the token takes its bracket form, the prefix goes on the utility alone, and sibling spacing is spelled out as `[&>*+*]:mt-[var(--spacing-4)]` on both sides, because the two engines compile `space-*` to different selectors.

## `<style>`

A rule earns a block when it

- reaches an element the Mock does not render – `.panel-mock .k-field-type-preview [data-theme="passive"]:empty`
- needs a selector no element can carry – `:has()`, an attribute selector, `@container`, a media query
- sets a custom property – `--minimap-width`, `--copilot-composer-outline` – unless it mirrors a Plugin's utility, which stays a utility

Scope it under `.panel-mock`: Kirby's and the Plugins' selectors are rewritten to that prefix, and the rule should reach nothing outside a Mock.

A Mock renders into the Stage, `.panel-mock-stage`. A rule about what the Panel would supply around a component reaches it from the component's own block: `.panel-mock .panel-mock-stage:has(> .panel-mock-view > .panel-dialog)` – the view sits in a wrapper without a box, `.panel-mock-view`, and a dialog over it in `.panel-mock-portal`. A container query names `panel-stage`: Kirby's dialogs are containers too, and an unnamed query measures whichever is nearest.

A block that departs from Kirby or the Plugin names what that side does and why the Mock differs, the way `PanelLivePreviewField.vue` does.

## Controls and Tests

A Mock shows every control Kirby shows at rest, hover styles included. One the Mock doesn't stage does nothing on click: that is no defect, so it is neither removed nor made inert by itself; only a Still Mock is inert, as a whole. A control Kirby shows only on hover, focus, or selection stays out unless the Mock is about it.

Mock and Scene logic gets no Vitest test; its proof is the browser.

## Checking a Mock

A running Plugin playground is authoritative for the Plugin's own markup and for Kirby's rendering. A divergence between a Mock and the Plugin it depicts is a finding about both repos; settle which side is wrong before patching either. Kirby's templates, props and defaults are also readable in `layers/kirby-panel/kirby`.
