---
title: License & Plugin Compatibility
description: Which plugin versions each license generation covers, which Kirby versions they run on, the upgrade discount, and the format of a license key.
navigation.icon: i-ri-key-2-line
---

Every Kirby Tools license belongs to a generation, set by the date you bought it. The generation decides which plugin versions the license covers, and with them the Kirby versions you can run. A license you buy today is Generation 3, which covers every plugin version on this page.

| Generation | Purchased                        | Kirby Versions |
| ---------- | -------------------------------- | -------------- |
| Gen 3      | From August 1, 2026              | Kirby 4–6      |
| Gen 2      | December 1, 2024 – July 31, 2026 | Kirby 4 & 5    |
| Gen 1      | Before December 1, 2024          | Kirby 4        |

All dates on this page are in UTC.

A newer generation covers every plugin version an older one does. Updates within the versions your license covers are free. A Generation 1 or Generation 2 license upgrades to Generation 3 at a [discount](#upgrade-discount).

::card{title="Manage Your Licenses" icon="i-ri-key-2-line" to="https://hub.kirby.tools" target="\_blank"}
View your licenses, check your generation, and get upgrade discounts.
::

## Plugin Versions

A plugin version runs on the Kirby versions at the top of its column, and the license in the first row covers it.

| Runs on                  | Kirby 6 | Kirby 4 & 5    | Kirby 4 only   |
| ------------------------ | ------- | -------------- | -------------- |
| License                  | Gen 3   | Gen 2 or newer | Any generation |
| Kirby Copilot            | v4      | v2, v3         | v1             |
| Kirby SEO Audit          | v4      | v2, v3         | v1             |
| Kirby Content Translator | v4      | v3             | v2             |
| Kirby Live Preview       | v3      | v2             | v1             |

A license also covers every major of its plugin released before the next generation starts. On a newer major, the Panel shows **License upgrade available**.

## Upgrade Discount

A Generation 2 license upgrades to Generation 3 at **50% off** through May 24, 2027, and at **25% off** after that. A Generation 1 license upgrades at **25% off**. Sign in at [hub.kirby.tools](https://hub.kirby.tools) with the email address from your purchase, open the **Upgrade Discount** on your license card, and click **Upgrade Now**: the plugin's buy page opens the checkout with your discount code applied, at the discount it was created with. Each license gets one single-use code, for its own plugin.

::callout{icon="i-ri-arrow-up-circle-line" to="/upgrading-to-kirby-6"}
**Upgrading to Kirby 6** lists the PHP version, the license, and the blueprint change for each plugin.
::

## Updates and Upgrades

An update is a release of any major your license covers, at no cost. `composer update` installs bug fixes, security patches, and new features. A new major needs its own version constraint: `composer require johannschopplich/kirby-copilot:^3` moves Copilot from v2 to v3.

An upgrade moves to a major your generation doesn't cover, usually the one for a new Kirby version. You buy a license of the current generation, at the upgrade discount if you hold an older one.

## License Key Format

License keys follow the format `KT{generation}-{hash}-{hash}`: the digit after `KT` is the generation, so `KT3-xxxxx-xxxxx` is a Generation 3 key.
