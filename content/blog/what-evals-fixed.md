---
title: What 11,000 Eval Runs Fixed
description: "The AI has less to guess: Content Translator now tells it which field a text comes from, and Copilot what each field accepts."
date: "2026-12-17"
---

One of my test pages has a button labeled "Book". Content Translator sent it to the AI for a German translation, and "Buch" came back: the thing you read, on a button that should take a booking. GPT, Gemini, and both Claude models I tried made that mistake every single time.

Reading my prompt, I'd never have noticed. So I started testing the prompts of Content Translator and Copilot the way I test code, and around 11,000 runs later, both plugins tell the model a good deal more than they used to.

## How You Test a Prompt

Code gives the same result twice, so one test run is enough. A model doesn't, so you give it the same task several times and count how often it goes right. That's called an eval.

My tasks looked like real work: translate this page, fill these fields, publish this draft. Some pages I filled with traps, such as one ambiguous label after another. Code checked that every HTML tag and URL was still there, and a second model reviewed the wording without knowing whether the old or the new prompt had written it.

Claude Code built the evals and ran them, for about $220 on the Claude models alone. Most of what they turned up had the same cause: the model was missing facts that Kirby had all along.

## The Model Never Saw the Field Name

"Book" wasn't the only label that went wrong. These four did in every German run, with GPT, Gemini, and Claude alike:

| Field            | English | Before | Now      |
| ---------------- | ------- | ------ | -------- |
| `cta.button`     | Book    | Buch   | Buchen   |
| `store.status`   | Open    | Öffnen | Geöffnet |
| `product.weight` | Light   | Licht  | Leicht   |
| `board.role`     | Chair   | Stuhl  | Vorsitz  |

Content Translator sent the text and left out where it came from. Now each text travels with the name of its field, and "Book" in `cta.button` is an action.

The region was missing, too. The request said "Deutsch" and kept `de_CH` to itself, so Swiss pages got an "ß" no Swiss reader uses. Now the model gets the language's locale as well.

And nothing told it how to address the reader, so Claude Sonnet mixed "du" and "Sie" within one small site. The new prompt settles on one form.

## Copilot Had to Guess, Too

Copilot fills fields, and there the model saw less than an editor does. If a select field stores "Dark" as `a7`, it only saw `a7`, and it almost always picked the wrong option. Copilot didn't tell it which color format a field wants, or which headings a writer field allows.

Before, every model got something wrong in more than a quarter of my test runs. With those facts in the request, GPT and Claude Opus filled every field correctly in all of them, and Gemini and Claude Sonnet in almost all. Mistral still slips up in about one run in ten.

## Facts Did More Than Rules

Only the form of address needed a new instruction. The labels, the region, and the Copilot fields got better once the model knew what an editor sees in the Panel. If you write a [system prompt](/docs/copilot/configuration/system-prompt) of your own, I'd start there, too: tell the model about your site before you tell it what to do.

## Two Ideas That Backfired

Not everything I tried was an improvement. When I first added the missing facts to the prompt, Claude Sonnet's answer often couldn't be read on difficult pages, and the whole page stayed untranslated. The facts weren't to blame: I had asked for all translations as one list, and Claude sometimes closed that list wrongly.

The version before this one could leave a page untranslated the same way, only less often. Now the model returns each text under a name of its own, and in the final tests no page stayed untranslated.

The other idea was to cut a sentence that looked redundant. Every tool that lets an [agent](/docs/copilot/agents) publish or delete says "Call it only when the user asks". In a test round without it, Claude Opus sometimes published a page it had only been asked to change. So the sentence stays.

## Where the Numbers Stop

On the pages I worked on, traps and all, the translations got a lot better. On ordinary pages I only tried at the end, the old prompt already did well: only Gemini clearly improved, and the rest could be chance. Without those pages, I'd be promising you far more here.

The evals missed things, too. In the real Panel, I ran into a Copilot bug none of them had shown: a follow-up on blocks sometimes failed. And the reviewer was Claude Opus, which also graded its own translations. It finds a wrong word, but it doesn't know your site the way a native speaker on your team does.

## "Book" Is Now "Buchen"

With [Content Translator v4.4](/content-translator/changelog), the AI model knows which field a short label belongs to, which region a page is for, and which form of address to use. With [Copilot v4.4](/copilot/changelog), the model knows the options, link types, and formatting each field accepts, and follow-ups on blocks no longer fail because of that bug.

On Kirby 5, Content Translator v3.20 and Copilot v3.16 bring the same changes, and Copilot moves to the newer default models and the higher reasoning effort that Kirby 6 sites already have.

There's nothing to set up. If you've set your own system prompt, it stays as it is, and the model gets the field names and locales as well. Your AI provider bills slightly more input per translation, for the field names and a slightly longer prompt.

Three things are worth a look after the update:

- **Labels you've already translated.** The update doesn't touch existing translations. If AI translated your buttons and other short labels, read through them once.
- **Formal or informal.** English doesn't show how formal a text is, so from English, Content Translator now writes "Sie" in German, "vous" in French, and "tú" in Spanish. If your site says "du", [copy the default prompt and change its address line](/docs/content-translator/providers/ai-translation#formal-or-informal-address).
- **Regional variants.** If your site is written for Switzerland or Brazil, check that the `locale` of the language says so.

[See what the model knows about your texts](/docs/content-translator/providers/ai-translation#what-the-model-knows-about-a-text)
