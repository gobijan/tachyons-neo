# Tachyons Neo

A small, composable CSS toolkit. Container-query-first responsive layout, 26 native OKLCH/P3 color families, a 12-column CSS Grid layer, explicit cascade layers, and an optional semantic `app.css` layer for light/dark product UI. Zero build step for consumers.

**Docs:** [tachyonsneo.com](https://tachyonsneo.com/) · **Upstream:** [tachyons.io](http://tachyons.io) · **License:** MIT

<!-- RELEASE:STATUS -->
**Development documentation: main.** Preparing v5 (prerelease / next major); the latest published v4 release is v4.2.0. Pin to a release tag in production.
<!-- /RELEASE:STATUS -->

---

## § 00 — Install

Drop the stylesheet in and go. Consuming Tachyons Neo requires no build step.

```html
<link rel="stylesheet" href="tachyons.min.css">
```

Responsive `-s`, `-m`, `-l`, and `-xl` utilities use open-ended `rem` container queries (`width >= 30 / 48 / 64 / 80rem`) and query `html` by default. Put `.root` on any component that should respond to its own width instead.

For product UI, load the optional semantic layer after the core stylesheet:

```html
<link rel="stylesheet" href="tachyons.min.css">
<link rel="stylesheet" href="app.css">
```

Or load from jsDelivr:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/gobijan/tachyons-neo@main/tachyons.min.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/gobijan/tachyons-neo@main/app.css">
```

For production, vendor both matching files or pin both URLs to the same published tag or full commit SHA. Working with an AI coding assistant? Point it at [`llms.txt`](llms.txt) (also published at [tachyonsneo.com/llms.txt](https://tachyonsneo.com/llms.txt)).

Or vendor it:

```sh
curl -O https://cdn.jsdelivr.net/gh/gobijan/tachyons-neo@main/tachyons.min.css
curl -O https://cdn.jsdelivr.net/gh/gobijan/tachyons-neo@main/app.css
```

### Contributors & Custom Builds

Core bundles (`tachyons.css` and `tachyons.min.css`, ~28.6 KB gzip / ~12.1 KB brotli) are built from modular `src/` files and `src/palette.json` using Culori, Lightning CSS, and a tiny `@responsive` PostCSS pass (Node 22+):

```sh
npm ci
npm run build   # regenerates color modules, _data/palette.json, tachyons.css & tachyons.min.css
npm test        # verifies generated files, OKLCH gamut/contrast, and build contracts
```

Run the documentation site locally with `bin/serve` (Ruby version in `.ruby-version`, `bundle install`), and validate everything — Node tests, CSS/docs contracts, and Jekyll site build — with `bin/check`.

For the browser regression check, start `bin/serve` and run Playwright CLI:

```sh
npx --yes --package @playwright/cli@0.1.20 playwright-cli -s=neo-check open http://127.0.0.1:4000
npx --yes --package @playwright/cli@0.1.20 playwright-cli -s=neo-check run-code --filename scripts/browser-check.js
npx --yes --package @playwright/cli@0.1.20 playwright-cli -s=neo-check close
```

---

## § 01 — Architecture

| # | Area | Summary |
| --- | --- | --- |
| 01 | Cascade layers | `@layer reset, tokens, utilities, app, debug;` — unlayered project CSS always wins without `!important`. |
| 02 | Container queries | Open-ended `rem` ranges (`-s` 30rem, `-m` 48rem, `-l` 64rem, `-xl` 80rem); `.root` scopes to a component; responsive utilities follow all base rules across modules. |
| 03 | 12-column CSS Grid | Shrink-safe `cols-1`–`cols-12`, overflow-safe `cols-min-*`, `subgrid`, `col-1`–`col-12`, `col-full`, `start-*`/`end-*`, `row-*`, `flow-*`, and `grid-lanes`. |
| 04 | 10-step `rem` spacing | `p`/`px`/`py`, `m`/`mx`/`my`, negative margins with `0`-resets, and `g`/`gc`/`gr` gaps all mapped to `--spacing-0`..`--spacing-9`. |
| 05 | Ascending `rem` type | `f1` (`0.75rem`) → `f12` (`16rem`), zero-webfont system stacks, `45`/`66`/`80ch` measures, `lh-headline`, `tnum`, `stroke`, and `sideways-lr`. |
| 06 | OKLCH/P3 palette | **26 native OKLCH color families** (WCAG 4.5:1 tested in sRGB & P3) in `@layer tokens`, 12 curated utility families in core, plus `tint-*`/`shade-*` alphas. |
| 07 | OKLCH shadows & hooks | `--shadow-color` accepts any CSS color via OKLCH relative color syntax; `--shadow-opacity`, `--border-color`, `--border-width`, `--border-radius`, and `--size` support both inherited and local overrides. |
| 08 | Modern resets & a11y | `.button-reset` / `.input-reset` in `@layer reset`, `clip-path` `.clip`, `min-w-0`/`min-h-0`, `dvh-*`, `object-cover`/`object-contain`, reduced-motion duration tokens. |
| 09 | Semantic `app.css` | Optional light/dark product UI layer with `light-dark()`, `color-mix()`, `contrast-color()`, `current-*` ARIA states, anchored popovers, fading dialogs, and minimalist native form controls. |

---

## § 02 — Tokens

All scale tokens (`src/_variables.css`) and **26 native OKLCH color families** (`src/palette.json` → `src/_colors.css`) live on `:root` inside `@layer tokens`:

```css
.card {
  padding: var(--spacing-4);
  border-radius: var(--border-radius-3);
  color: var(--gray-1);
  background: var(--stone-11);
}
```

Redefine any token in unlayered `:root` (or on a component subtree) to override it. See [Tokens](https://tachyonsneo.com/docs/tokens/) and [Color](https://tachyonsneo.com/docs/color/).

---

## § 03 — Application CSS

`app.css` is a small semantic layer (`4.9 KB` gzip) for product UI. Set a few color seeds and the derived palette follows across light, dark, and scoped `data-theme="light"|"dark"` subtrees:

```css
:root {
  --accent: var(--indigo-5);
}
```

```html
<main class="bg-surface-base text-1">
  <button class="button-reset bg-accent on-accent focus-ring px4 py3 br3 f2 fw6 pointer">
    Save
  </button>
</main>

<aside data-theme="dark" class="bg-surface-1 text-1 ba b--border-1 p4">
  Scoped dark surface
</aside>
```

Accent and state colors (`accent`, `danger`, `success`, `warning`, `info`) expose 7 utilities (`name`, `bg-*`, `b--*`, `on-*`, `hover-*`, `hover-bg-*`, `hover-b--*`). Text (`text-1..3`, `text-inverted`), surfaces (`surface-base`, `surface-1..4`), subtle state surfaces (`*-subtle`), and borders (`border-1..3`) expose the 6 non-`on-*` forms. Also includes `.current-*` ARIA state helpers, `.anchor-bottom-start`/`.anchor-bottom-end` popover placement, `.focus-ring`/`.focus-ring-box`, `.fade-y` with dimming dialog `::backdrop`, and minimalist `@layer reset` defaults for native form controls including `input[type="checkbox"][switch]`.

---

## § 04 — Changelog

Release notes, newest first.

### Unreleased

- v5 architecture overhaul: move core CSS to modular `src/` sources compiled with Culori, Lightning CSS, and a single-source `@responsive` pass, shipping both `tachyons.css` and `tachyons.min.css` (28.6 KB gzip / 12.1 KB brotli) with zero build step for consumers.
- Adopt modern `rem` scales: ascending type (`f1`–`f12`), 10-step spacing (`p`/`px`/`py`, `m`/`mx`/`my`, negative margins with `0`-resets, `g`/`gc`/`gr`, fixed `all → axis → side` cascade), 12-column CSS Grid with `cols-min-*` and `subgrid`, `-s`/`-m`/`-l`/`-xl` open-ended `rem` container queries, and OKLCH relative-color shadows (`--shadow-color` accepts any CSS color).
- Replace the 2016 hex palette with 26 native OKLCH/P3 color families (WCAG 4.5:1 verified in sRGB and P3) in `@layer tokens`, with 12 curated utility families and combined `:hover`/`:focus-visible` states in core.
- Harmonize `app.css` with `@layer reset, tokens, utilities, app, debug;`, calibrated 4.5:1+ state/accent contrasts, `:where()` reset specificity so form typography defaults apply cleanly, scoped `[data-theme]` token derivation, and fixed reduced-motion specificity.

<!-- CHANGELOG:INSERT -->
### v4.2.0 — 2026-12-24

- Modernize responsive container queries in tachyons.css to open-ended rem ranges (@container (width >= 30rem / 48rem / 64rem / 80rem)) so local font sizes on .root containers no longer shift breakpoints; see https://tachyonsneo.com/docs/#upgrading-to-v42.
- Add -xl responsive variants (80rem / 1280px) across all 446 responsive utilities for wide pages and app shells.
- Update docs, llms.txt, payload figures (20.5 KB core gzipped), rem-aware specimen badge, and consistency/browser checks across 390-1440px widths.

### v4.1.0 — 2026-12-24

- Add .current-* utilities for aria-current, aria-selected, and aria-pressed, .anchor-bottom-start / .anchor-bottom-end popover placement, and a dimmed dialog.fade-y backdrop with a --backdrop token to app.css.
- Raise --text-3 from 38% to 58% ink and --text-2 from 58% to 70%, so both meet 4.5:1 on the base, first, and second surfaces. This visibly changes muted text and placeholders; see https://tachyonsneo.com/docs/#upgrading-to-v41.
- Keep focus indicators, checkboxes, radios, and switches visible in forced-colors mode.
- Add table and current-state demos, live examples for the new utilities, and v4.1 upgrade notes; vendoring commands now use the pinned release.

### v4.0.0 — 2026-12-23

- Breaking core cleanup: remove legacy CSS table-layout (.dit, .dt, .dtc, .dt-*), float/clear (.fl, .fr, .fn, .cl, .cr, .cb, .cn, .cf), legacy named font stacks (.helvetica, .avenir, .georgia, .times, .courier, etc.), and .random-image* helpers, along with obsolete vendor prefixes and redundant reset rules. Follow https://tachyonsneo.com/docs/#migrating-to-v4 when upgrading from v3.
- Move .button-reset into @layer reset so utilities cleanly override its cleared appearance, border, background, and padding; modernize .clip with clip-path: inset(50%); add .select-none, .pe-none, .pe-auto, and .not-allowed.
- Refresh app.css with calibrated oklch theme seeds, subtle state surface ramps (accent-subtle, danger-subtle, success-subtle, warning-subtle, info-subtle), --radius-control and --radius-button tokens, and minimalist @layer reset defaults for native form controls including input[type="checkbox"][switch].
- Redesign the homepage, documentation, and demos with System/Light/Dark mode, inline TOC, Cmd+K search, an interactive container-query workspace specimen, and publish /llms.txt for coding assistants.

### v3.0.0 — 2026-09-17

- Breaking app API: replace action utilities and seeds with accent, remove the built-in brand API, and derive text, surface, border, and focus colors from shared theme seeds. Follow the migration guide at https://tachyonsneo.com/docs/app-css/#migrating-from-v201 when upgrading from v2.0.1.
- Respect reduced motion, improve default focus contrast and dark-mode demo labels, and provide regular-grid and contrast-color fallbacks. Add fade-y for popover and dialog entrance motion.
- Align responsive pre helpers with the base whitespace and scrolling behavior; correct unsupported responsive examples, token counts, card classes, and demo accessibility. Keep documentation and CDN downloads on the same version.
- Add CSS/documentation consistency checks and browser regressions for all 21 pages before Pages deployment. Validate public API changes during releases and publish the release commit and tag atomically.

### v2.0.1 — 2026-06-14

- Move grid helpers into utility order
- Move grid display utilities into display group
- Add grid-lanes display utility
- use sizing var in form example
- more fix

### v2.0.0 — 2026-06-08

- Responsive `-ns`, `-m`, and `-l` variants now use container queries instead of viewport media queries.
- Make `html` an inline-size query container in the reset layer, so page-level responsive behavior works with only the stylesheet loaded.
- Give `body` a reset-layer `min-height: 100dvh` so the page canvas remains at least the dynamic viewport height.
- Add `.root` as the component query root for local responsive behavior.
- Add Neo-native button and input demos for the stable v2 surface.
- Add optional `app.css` companion with semantic application tokens, surface/text/border/accent/state utilities, focus helpers, and scoped light/dark theming via `data-theme`.

### v1.0.0 — 2026-04-19

- Initial release. Tachyons v4.13.0 with nine patches, a 118-token design system, and a small grid layer.

---

## § 05 — Colophon

A Screen Island edition of Tachyons. Descended from Tachyons (tachyons.io, 2016–) under the long shadow of Müller-Brockmann, Hofmann, and Crouwel. Built for internal use at [Screen Island](https://screenisland.com); published in case it's useful to you.

MIT.
