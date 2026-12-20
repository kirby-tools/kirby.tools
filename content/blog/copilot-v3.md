---
title: Your Quiet Co-Writer
description: Inline suggestions, prompt templates, and API keys that never leave your server – Copilot v3 is a free upgrade for every v2 license.
date: "2026-01-01"
product: copilot
---

When I first built Kirby Copilot in early 2024, there was essentially one AI provider anyone talked about. OpenAI had the market, and the idea of AI-assisted content editing inside a CMS was still novel. I wanted to be the first to bring it to the Kirby Panel – partly out of curiosity, partly because I wanted to see if it could actually be useful.

Honestly? Early sales were low. The product was rough around the edges, and most people weren't yet sure where AI fit into their daily workflows. For a while, Copilot was more of a playground for me than a product – a way to learn how large language models work, how to build good UIs around them, and how to ship something real.

That changed over the course of 2025. AI stopped being a novelty and started becoming infrastructure. People weren't asking "should I use AI?" anymore – they were asking "which tool fits my workflow?" That shift made all the difference.

## What v3 Is

Kirby Copilot v3 is what the plugin was always meant to be: a quiet co-writer, right where content is created. It sits in the background until you need it, then gets out of the way when you don't.

v3 is a **free upgrade**: a license that covers v2 covers v3 too. An older license upgrades at a [discount](/license-compatibility#upgrade-discount).

## What's New

### Server-Side API Proxy

All AI requests now route through a PHP proxy on your server. This means API keys never leave your backend – they're no longer visible in browser network requests. There's nothing to configure. If your project must never expose an API key to the browser, you can use Copilot there now.

### Inline Suggestions

This is probably the most visible change. As you type in a writer field, ghost text appears after a brief pause – a suggestion for how your sentence might continue. Press :kbd{value="tab"} to accept, :kbd{value="escape"} to dismiss. You can also trigger suggestions manually with :kbd{value="meta"} :kbd{value=","} (or :kbd{value="CTRL"} :kbd{value=","} on Windows/Linux).

Inline suggestions use a separate, faster model than the one that generates content.

:product-copilot-suggestions

[Read more about inline suggestions](/docs/copilot/usage/inline-suggestions)

### Prompt Templates

v3 ships with five built-in prompt templates: **Fix Grammar**, **Make Concise**, **Simplify**, **Extend**, and **Summarize**. Each one is a single click from the prompt dialog.

You can also create your own templates, stored in your browser's local storage. Custom templates support the same placeholder syntax as built-in ones, so their placeholders are filled from your fields the same way.

All templates are available in English, German, French, and Dutch.

:::panel-mock
::panel-copilot-composer
---
selection: We are six people in a former print shop in Leipzig.
userPrompt: |-
  Fix all spelling and grammar errors in the given text. IMPORTANT: Preserve all formatting (bold, italic, links, code, headings, lists, etc.) exactly as in the original. Only output the corrected text, nothing else.
dropdown:
  under: templates
  options:
    - icon: add
      text: Save as template
    - icon: settings
      text: Edit templates
    - "-"
    - text: Fix Grammar & Spelling
    - text: Make Concise
    - text: Simplify
    - text: Extend
    - text: Summarize
---
::
:::

[Explore prompt templates](/docs/copilot/composer/templates)

### Prompt Preview

Ever wondered what the AI model actually receives when you hit send? The new prompt preview lets you expand a **Preview** section in the prompt dialog to see all placeholders resolved with your actual field values. It makes debugging custom prompts much easier.

[Learn about prompt preview](/docs/copilot/composer/placeholders#prompt-preview)

### Writer Mark Preservation

When you select text in a writer field and replace it via Copilot, all formatting is now preserved – bold, italic, links, custom marks. Previous versions could strip formatting during replacement. That's fixed.

## Looking Ahead

For me, Kirby Copilot is still partly a playground – a place to learn, experiment, and ship ideas. But for everyone creating content with Kirby, it should be one thing above all: an unobtrusive writing aid that respects your workflow.

If you're new to Copilot, the [documentation](/docs/copilot) covers everything you need to get started. If you're upgrading, check the [full changelog](/copilot/changelog) for every detail in v3.
