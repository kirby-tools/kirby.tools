---
name: kirby-tools-content
description: Writing or editing anything a visitor or an agent reads on kirby.tools – documentation under `content/1.docs/`, the changelogs, landing and home YAML, blog, buy pages, the plugin READMEs, the agent skills under `server/assets/skills/`. Which register and voice a sentence takes by where it sits, and how a documentation page is built from Nuxt UI Prose components.
---

# kirby.tools Content

## Register

A sentence's register follows its place. Titles and CTA labels may claim or joke. Everything else, down to a CTA's description and every meta description but a post's, says what the editor or developer does, what happens, and where it stops, taken from the Plugin source rather than from adjectives. A price is stated, never graded. Headless, Helpers, and Live Preview carry code identifiers in their landing page's feature grid, and the Yoast assessments are described, never counted.

## Blog

Every sentence carries a fact of its own, said literally. Headings carry the point – "One Line in the Blueprint", "The Verdict First" – and the post closes on a link to the documentation page it summarises. A cost in money or data is stated plainly, and a Panel action is its full click path as the Panel labels it: **Translate → Deutsch**.

A post's description is its standfirst – under the title, on the blog index, and on the share image, which clamps it to two lines of about 145 characters. It says the reader's gain in plain words and may open warm, as in "Hello, Kirby 6!".

The blog may judge, once per point; an adjective still does not replace behavior, and a pet phrase belongs to one post – the post that already has it keeps it.

## Voice

One person speaks on the site, as I – footer, contact page, blog, and every recommendation in a FAQ answer or docs note. Kirby Tools is the brand that person runs; the contact page is the one place that says who I is. A commitment or a disclaimer has no subject: "Every purchase comes with a 30-day money-back guarantee". License, privacy policy, and legal notice keep their own voice, and an editor inside a Mock speaks in character.

The person sounds like one: contractions in titles and warm sentences, "you don't have to" where a form says "not required".

## Punctuation

Terminal punctuation follows form, not place: a sentence takes a period, a noun phrase or fragment takes none. A title is the exception – it ends without a period, though a question or exclamation mark may close it.

A list of three or more takes the serial comma: "generate, translate, and audit".

## Documentation

A documentation page is built from Nuxt UI Prose components: https://ui.nuxt.com/docs/typography. Read neighbouring pages for shape.

A documentation page describes Kirby 6 without naming it. No other major or minor version appears, not even as a caveat for a feature Kirby 5 lacks.

Plain prose is the default. A component earns its place by doing a job no other component on the page is already doing. A configuration guide has one `###` heading per option, then prose, default, and example. A reference page – PHP classes, exceptions – is tables and `::field-group`, one sentence per entry.

Call the Skill tool with "writing-docs" before writing or cutting a documentation page. Kirby editors and developers read it. What costs them money is provider usage: the translations or generations an action triggers – per model, per language, per retry – are stated, while how the Plugin batches them and the SDK exceptions its own exceptions wrap are mechanism. What costs them data is content an action overwrites or deletes, which is always stated. The skill's vanished-facts script runs from the repo root with `--per-dir <base> content/1.docs`, each Product's documentation its own corpus.

- `::callout` is link-out only and always carries `to=`; advice without a link is `::tip`, `::note`, or `::warning`.
- `::code-group` holds alternatives for one task; `::tabs` holds axes that are not substitutes.
- `::steps` numbers an ordered set of three or more. Documentation pages leave `::accordion` out, since folding hides content from search.
- Code blocks of 30 or more lines go in `::code-collapse`.

A feature heading is a noun phrase. The frontmatter description summarises rather than echoes the first sentence, and keeps backticked identifiers only where an editor types them.

A blueprint key that takes a list of names – `marks`, `buttons`, `fields` – is an allow-list: the snippet's entries replace Kirby's defaults. An example that lists a plugin's own entry says so at the snippet.

## Changelog

A website changelog entry is for the editor or developer who upgrades, and it earns its place through value to them: a feature they can use, a fix for something that failed or went wrong, or a change they have to act on. Polish – an autofocused input, a reworded label, a click saved, a missing space – stays in the GitHub release notes, which changelogithub writes from the commits.

An entry is a short bold label to scan by ("Hosting compatibility", "A translation stays on its page"), then as few sentences as say it, four at most. A feature entry names the capability and assumes the Kirby concept behind it. A release may open with a headline `::tip`, which stays even where it overlaps the first feature.

Call the Skill tool with "writing-docs" before writing or trimming an entry.

## READMEs

A Plugin README opens with its documentation intro; a change to one is a change to both. Kirby Headless is the exception and opens with its Tagline.

## Code Examples

A code example – in a documentation page or a skill body – is a contract: pasted into the file its info string names, it works unchanged. An example you cannot check against the Plugin source is one you go and read the source for.

## Skills

The file under `server/assets/skills/` is only the body of a Product's agent skill: the route adds frontmatter, heading, provenance, not-for line, and license note from `products.ts`, so the body carries none of them and opens at `## Install`. The pointer is `skillDescription` in `products.ts`: it names the branches the body has a section for. The body is the decisions a setup makes, in the order it makes them, then the gotchas from support, each section closing with the `.md` page it summarises; what that page already says is a link, not a copy. A mechanism fact stays only where it retires a wrong fix. The Plugin on `main` is the truth.
