---
title: License & Plugin Compatibility
description: Which plugin versions each license generation covers, which Kirby versions they run on, the upgrade discount, and the Composer constraints behind a license key.
navigation.icon: i-ri-key-2-line
---

Every Kirby Tools license belongs to a generation, set by the date you bought it. The generation decides which plugin versions the license covers, and with them the Kirby versions you can run:

| Generation | Purchased                        | Kirby Versions |
| ---------- | -------------------------------- | -------------- |
| Gen 1      | Before December 1, 2024          | Kirby 4        |
| Gen 2      | December 1, 2024 – July 31, 2026 | Kirby 4 & 5    |
| Gen 3      | From August 1, 2026              | Kirby 4–6      |

A newer generation covers every plugin version an older one does. Updates within the versions your license covers are free. A Generation 1 or Generation 2 license upgrades to Generation 3 at a [discount](#upgrade-discount).

::card{title="Manage Your Licenses" icon="i-ri-key-2-line" to="https://hub.kirby.tools" target="\_blank"}
View your licenses, check your generation, and get upgrade discounts.
::

## Plugin Versions per Generation

| Plugin                   | Gen 1 | Gen 2 | Gen 3 |
| ------------------------ | ----- | ----- | ----- |
| Kirby Copilot            | v1    | v1–v3 | v1–v4 |
| Kirby SEO Audit          | v1    | v1–v3 | v1–v4 |
| Kirby Content Translator | v2    | v2–v3 | v2–v4 |
| Kirby Live Preview       | v1    | v1–v2 | v1–v3 |

A major released within a generation is part of it.

## Plugin Versions per Kirby Version

Every commercial Kirby Tools plugin has one major for Kirby 6, and it runs on Kirby 6 only. The earlier majors run on Kirby 4, Kirby 5, or both:

| Plugin                   | Kirby 4 Version | Kirby 5 Version | Kirby 6 Version |
| ------------------------ | --------------- | --------------- | --------------- |
| Kirby Copilot            | v1, v2, v3      | v2, v3          | v4              |
| Kirby SEO Audit          | v1, v2, v3      | v2, v3          | v4              |
| Kirby Content Translator | v2, v3          | v3              | v4              |
| Kirby Live Preview       | v1, v2          | v2              | v3              |

## Upgrade Discount

A Generation 2 license upgrades to Generation 3 at **50% off** through May 24, 2027, and at **25% off** after that. A Generation 1 license upgrades at **25% off**. Sign in at [hub.kirby.tools](https://hub.kirby.tools) with the email address from your purchase, open the **Upgrade Discount** on your license card, and click **Upgrade Now**: the plugin's buy page opens the checkout with your discount code applied, at the discount it was created with. Each license gets one single-use code, for its own plugin.

::callout{icon="i-ri-arrow-up-circle-line" to="/upgrading-to-kirby-6"}
Upgrading to Kirby 6 – the PHP versions, the license, and the blueprint change for each plugin
::

## Updates and Upgrades

An update is a minor or patch release of a major your license covers – bug fixes, security patches, and new features. `composer update` installs it at no cost.

An upgrade moves to a major your generation doesn't cover, usually the one for a new Kirby version. It buys a license of the current generation, at the upgrade discount for an older one.

## Technical Reference

### License Key Format

License keys follow the format `KT{generation}-{hash}-{hash}`: the digit after `KT` is the generation, so `KT3-xxxxx-xxxxx` is a Generation 3 key.

### Version Constraints

A license key activates a plugin version only if the version matches its generation's constraint. On a major newer than the constraint, the Panel shows **License upgrade available**, on any other version **License does not cover this plugin version**.

| Plugin                   | Gen 1 Constraint | Gen 2 Constraint     | Gen 3 Constraint             |
| ------------------------ | ---------------- | -------------------- | ---------------------------- |
| Kirby Content Translator | `^2`             | `^2 \|\| ^3`         | `^2 \|\| ^3 \|\| ^4`         |
| Kirby Copilot            | `^1`             | `^1 \|\| ^2 \|\| ^3` | `^1 \|\| ^2 \|\| ^3 \|\| ^4` |
| Kirby SEO Audit          | `^1`             | `^1 \|\| ^2 \|\| ^3` | `^1 \|\| ^2 \|\| ^3 \|\| ^4` |
| Kirby Live Preview       | `^1`             | `^1 \|\| ^2`         | `^1 \|\| ^2 \|\| ^3`         |

Generation 3 adds each plugin's Kirby 6 major to the versions Generation 2 covers.
