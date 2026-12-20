---
title: What 12,000 Eval Runs Fixed
description: "Less guessing for the AI model: Content Translator now tells it which field a text comes from, and Copilot what each field accepts."
date: "2026-12-19"
---

One of my test pages for building the plugins has a button labeled "Book". Content Translator sent it to the AI model for a German translation, and "Buch" came back. The thing you read, on a button that should actually take a booking. GPT, Gemini, and both Claude models I tried made that mistake every time.

Reading my prompt, I'd never have noticed. So I started testing the prompts of Content Translator and Copilot, and around 12,000 runs later, both plugins tell the model more than they used to.

## How You Test a Prompt

Executing code is deterministic: it always returns the same result. A model doesn't, so you give it the same task several times and count how often it goes right. That's called an eval.

I set up my tasks to look like real work: translate this page, fill these fields, publish this draft. Some pages I filled with traps, such as one ambiguous label after another. Code checked that every HTML tag and URL was still there, and a second model reviewed the wording without knowing whether it came from the old or the new prompt.

The tasks ran on GPT, Gemini, Claude, and Mistral models. Most of what the evals turned up had the same cause: the model was missing facts that Kirby had all along.

## The Model Never Saw the Field Name

These four labels went wrong in every German run, with GPT, Gemini, and Claude alike:

| Field            | English | Before | Now      |
| ---------------- | ------- | ------ | -------- |
| `cta.button`     | Book    | Buch   | Buchen   |
| `store.status`   | Open    | Öffnen | Geöffnet |
| `product.weight` | Light   | Licht  | Leicht   |
| `board.role`     | Chair   | Stuhl  | Vorsitz  |

Content Translator only sent the text, not the field it belongs to. Now it sends the field name with each text, so the model knows that "Book" in `cta.button` is an action.

The region was missing, too. The prompt only said "Deutsch", so Swiss pages got an "ß" no Swiss reader uses. Now the model gets the language's locale as well, such as `de_CH`.

And nothing told the model how to address the reader, so Claude Sonnet mixed "du" and "Sie" within one site. The new prompt says which form to use.

Sometimes Claude returned invalid JSON, and the whole page stayed untranslated. Now the model returns one key per text instead of a list, and in the final tests no page stayed untranslated.

## Copilot Left the Model Guessing, Too

Copilot gave the model less information than an editor sees in the Panel. If a select field stores "Dark" as `a7`, the model only got `a7` and almost always picked the wrong option. Copilot also didn't tell it which color format a field expects, or which headings a writer field allows.

Before, every model got something wrong in more than a quarter of my test runs. With those facts in the request, GPT and Claude Opus filled every field correctly in all of them, and Gemini and Claude Sonnet in almost all. Mistral still gets a field wrong in about one run in ten.

## Facts Did More Than Rules

Only the form of address needed a new instruction. The labels, the region, and the Copilot fields got better once the model knew what an editor sees in the Panel. If you write a [system prompt](/docs/copilot/configuration/system-prompt) of your own, I'd start there, too: tell the model about your site before you tell it what to do.

## One Sentence Had to Stay

The description of every tool that lets an [agent](/docs/copilot/agents) publish or delete says "Call it only when the user asks". It looked redundant, so I ran a test round without it, and Claude Opus sometimes published a page it had only been asked to change.

## What the Evals Don't Show

On the pages I used to write the new prompt, traps and all, the translations got a lot better. On ordinary pages that I only tested at the end, the old prompt already did well: only Gemini clearly improved, and the rest could be chance.

In the real Panel, I ran into a Copilot bug no eval had shown: a follow-up on blocks sometimes failed, because Copilot sent the model its last answer with IDs the schema doesn't allow.

A theme with 41 block types showed something else that my test site with four couldn't: each time an agent read a page, Copilot sent it the fields of all 41 block types, used on the page or not. Since [Copilot v4.6](/copilot/changelog), an agent on such a site gets each type with its description and asks for the fields of the ones it writes. On my own test page with 38 block types, the agent gets about a sixth as much text and still solves every task, with Claude, GPT, and Gemini.

The model that reviewed the wording was Claude Opus, which also graded its own translations. It finds a wrong word, but it doesn't know your site the way a native speaker on your team does.

The goal was default prompts that work with GPT, Gemini, and Claude alike. A mistake that only one model makes once in a while didn't get a rule of its own, so some of those still happen.

## "Book" Is Now "Buchen"

With [Content Translator v4.4](/content-translator/changelog), the AI model knows which field a short label belongs to, which region a page is for, and which form of address to use. With [Copilot v4.4](/copilot/changelog), the model knows the options, link types, and formatting each field accepts, and follow-ups on blocks no longer fail because of that bug.

On Kirby 5, Content Translator v3.20 and Copilot v3.16 bring the same changes, and Copilot moves to the newer default models and the higher reasoning effort that Kirby 6 sites already have.

There's nothing to set up. If you've set your own system prompt, it stays as it is, and the model gets the field names and locales as well. Your AI provider bills slightly more input per translation, for the field names and a slightly longer prompt.

Three things are worth a look after the update:

- **Labels you've already translated.** The update doesn't touch existing translations. If AI translated your buttons and other short labels, read through them once.
- **Formal or informal.** English doesn't show how formal a text is, so from English, Content Translator now writes "Sie" in German, "vous" in French, and "tú" in Spanish. If your site says "du", [copy the default prompt and change its address line](/docs/content-translator/providers/ai-translation#formal-or-informal-address).
- **Regional variants.** If your site is written for Switzerland or Brazil, check that the `locale` of the language says so.

[See what the model knows about your texts](/docs/content-translator/providers/ai-translation#what-the-model-knows-about-a-text)
