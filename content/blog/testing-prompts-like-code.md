---
title: I Tested My Prompts Like Code
description: "Fewer wrong words, and no more pages lost on the way: what 11,000 test runs changed in Content Translator and Copilot, and what I learned."
date: "2026-12-17"
---

One of my test pages has a button labeled "Book". Content Translator sent it to the AI for a German translation, and "Buch" came back: the thing you read, on a button that should take a booking. GPT, Gemini, and both Claude models I tried made that mistake, every single time.

Reading my prompt, I'd never have noticed. It took counting: around 11,000 test runs of Content Translator and Copilot, with GPT, Gemini, Claude, and Mistral.

## What an Eval Is

An eval is a test for the text a model works from – a prompt, a field hint, the description of a tool. Code gives the same result twice, so one test run is enough. A model doesn't, so an eval repeats each task and counts how often it goes right.

It takes three things:

- **Tasks** that look like real work: translate this page, fill these fields, publish this draft.
- **A baseline**: the text you ship today, run on the same tasks. Without it, a new prompt only feels better.
- **A grader**. Code checks what code can check: is every HTML tag, placeholder, and URL still there? For the wording, a second model reads the translation like a reviewer and lists the errors, without knowing which prompt wrote it.

Claude Code built the evals and ran them, for about $220 on the Claude models alone.

## The Model Didn't Know What It Was Translating

Four labels, and what every model made of them in every German run, before and after:

| Field            | English | Before | Now      |
| ---------------- | ------- | ------ | -------- |
| `cta.button`     | Book    | Buch   | Buchen   |
| `store.status`   | Open    | Öffnen | Geöffnet |
| `product.weight` | Light   | Licht  | Leicht   |
| `board.role`     | Chair   | Stuhl  | Vorsitz  |

The models weren't bad at German. Content Translator sent them the text and left out where it came from. Now each text travels with the name of its field, and "Book" in `cta.button` is an action.

Two more gaps turned up:

- **The region.** The request said "Deutsch" and kept `de_CH` to itself, so Swiss pages got an "ß" no Swiss reader uses. Brazilian or European Portuguese, British or American English: the model had to guess. The language's locale is now part of the request.
- **The address.** My prompt never said whether to write "du" or "Sie". Across one small German site, Claude Sonnet wrote "du" in 18 texts and "Sie" in 9. The new prompt settles on one form.

Only the address took a new rule. For the rest, the model was missing facts that Kirby had all along.

## A Better Prompt That Broke Pages

Then the first improved version made things worse. With the locales added, Claude Sonnet's answer couldn't be read in 13 of 45 runs on two difficult pages, up from 1 of 45, and with more context in 24. Each time, the whole page stayed untranslated.

The cause had nothing to do with language. I asked for the translations as one list, and Claude sometimes closed that list wrongly. Updating the AI library didn't help: 14 of 45 runs still failed. Asking for each text under a name of its own did, with 0 of 45 failing.

The released version had the same flaw. On a second set of pages, it lost 9 of 60 with Sonnet, the new version none.

## How Much Better It Got

Each error the reviewer finds costs points: 1 for a slip, 5 for a wrong meaning, 10 for something that would embarrass the site's owner. This is the average per page and language. I improved the prompt on the tuned pages; the new ones it had never seen:

| Model             | Tuned, before | Tuned, now | New, before | New, now |
| ----------------- | ------------- | ---------- | ----------- | -------- |
| GPT-6.2 Sol       | 9.4           | 0.8        | 2.3         | 2.0      |
| Gemini 4 Hydrogen | 9.5           | 1.7        | 3.2         | 2.1      |
| Claude Opus 5.5   | 9.8           | 0.6        | 2.8         | 2.0      |
| Claude Sonnet 5.5 | 11.7          | 2.3        | 3.1         | 2.0      |

Believe the right half. I filled the tuned pages with traps, and a single page of ambiguous labels made up almost half of the old points. The new pages are closer to a normal site, where the old prompt already did well.

There, only Gemini's gain is clear; the others are small enough to be chance. That includes Mistral, which went from 5.2 to 4.7 in a shorter run. Sonnet's numbers leave out one page in Polish and Turkish, which the old version lost every time. With those two, the new version is at 2.7.

## Copilot Guessed What Your Fields Accept

I asked the same question of Copilot: what does the model know about the field it fills? Less than an editor sees. A select field showed it the stored values but not their labels. If "Dark" is stored as `a7`, the model had to guess, and it almost always guessed wrong.

A color field didn't say it wants hex, so `rgb()` values ended up in it. A link field limited to URLs and pages got email links. A writer field that allows only `<h3>` and `<h4>` got other headings.

Copilot now tells the model all of that. I ran 22 tasks, five times each with Claude and three times with the others, and counted the runs that filled every field correctly:

| Model             | Before    | Now        |
| ----------------- | --------- | ---------- |
| GPT-6.2 Sol       | 48 of 66  | 66 of 66   |
| Gemini 4 Hydrogen | 48 of 66  | 65 of 66   |
| Mistral Large     | 45 of 66  | 60 of 66   |
| Claude Opus 5.5   | 80 of 110 | 110 of 110 |
| Claude Sonnet 5.5 | 75 of 110 | 108 of 110 |

## One Sentence Agents Still Need

Another eval let Claude work as an [agent](/docs/copilot/agents) on a test site, through the same tools your agents use. With the old tool descriptions, Sonnet and Opus each got 199 of 200 runs right, over 40 tasks. My rewrite brought both to 200, so the texts got clearer and the agents hardly better. Two results were worth the effort anyway:

- **A repetition worth keeping.** Every tool that publishes or deletes says "Call it only when the user asks". That looked redundant, so one round ran without it, with an agent that was allowed to publish. In 5 of 60 runs, Opus published what it had only been asked to change, such as a page's new title. With the final descriptions, which keep the sentence, it never did.
- **A helpful addition that hurt.** I listed what each permission covers. In 10 of 15 runs, Opus then read that it lacked one and only said so, instead of making the call that lets the user grant it on the spot. With the old sentence back, it makes that call in 15 of 15.

The second one only showed up with Opus. Haiku, the small model I had tested with first because it's cheap, gave no hint of it.

## What the Evals Missed

An eval sees the request and the answer, not the Panel around them. So every provider also got a round in the real Panel, and that turned up a bug no eval had shown, there since v4.2: when you asked for a follow-up on blocks or a layout, Copilot sent the Panel's internal block IDs along. Opus sometimes copied them into its answer, and the Panel rejected the whole result. Replayed, that was 10 of 40 answers. Without the IDs, it's none.

There's a limit in the grading, too: the reviewer was Claude Opus, so it also graded its own translations. It's good at finding a wrong word and no replacement for a native speaker who knows your site.

## What Changes for You

The translation part comes with Content Translator v4.4, the rest with Copilot v4.3.2 – there's nothing to set up. Your AI provider bills slightly more input per translation, for the field names and a prompt that is 50 words longer. On Kirby 5, Content Translator v3.20 and Copilot v3.16 bring the same changes, and Copilot defaults to Claude Sonnet 5.5 there, as it already does on Kirby 6.

One thing to look at after the update: English doesn't show how formal a text is, so from English, Content Translator now writes "Sie" in German, "vous" in French, and "tú" in Spanish. If your site says "du", [change one line of the prompt](/docs/content-translator/providers/ai-translation#formal-or-informal-address). And if your language has a regional variant, check that its `locale` says so.

If you've set your own system prompt, it stays as it is, and the model gets the field names and locales as well.

## What I Take From It

- **Keep pages aside.** Had I measured only the pages I worked on, I'd be claiming five to sixteen times fewer error points.
- **Cut what makes no difference.** Of the two final prompts, the one with 370 words did as well as the one with 447, so the short one ships.
- **Stop in time.** On a page that mixes Markdown and HTML, Gemini still turns a `#` into an `<h2>` in 9 of 72 runs. A sentence against it only got that down to 5, and Sonnet lost 12 of 80 pages with it, so I left it out.

[See what the model knows about your texts](/docs/content-translator/providers/ai-translation#what-the-model-knows-about-a-text)
