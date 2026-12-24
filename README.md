# Tachyons Neo

A small, composable CSS toolkit. Sharper defaults for modern viewports, finer-grained colour steps, a small CSS Grid layer, and a handful of utilities for prototyping. No build step, no dependencies, one core stylesheet; add `app.css` when an application needs semantic theme tokens.

**Docs:** [tachyonsneo.com](https://tachyonsneo.com/) · **Upstream:** [tachyons.io](http://tachyons.io) v4.13.0 · **License:** MIT

<!-- RELEASE:STATUS -->
**Released documentation: v4.2.0.** The downloads below match this release.
<!-- /RELEASE:STATUS -->

---

## § 00 — Install

Drop the core stylesheet in and go. There is no build step.

```html
<link rel="stylesheet" href="tachyons.css">
```

Responsive `-ns`, `-m`, `-l`, and `-xl` utilities query the page width by default. The reset keeps `body` at `min-height: 100dvh` for a full-height page canvas. Put `.root` on any component that should respond to its own width instead.

For application UI, load the optional semantic layer after the core utilities:

```html
<link rel="stylesheet" href="tachyons.css">
<link rel="stylesheet" href="app.css">
```

Or load from jsDelivr:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/gobijan/tachyons-neo@v4.2.0/tachyons.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/gobijan/tachyons-neo@v4.2.0/app.css">
```

For production, vendor both matching files or pin both URLs to the same published tag or full commit SHA. `@main` follows development; a floating major such as `@4` stays on that release line. Working with an AI coding assistant? Point it at [`llms.txt`](llms.txt) (also published at [tachyonsneo.com/llms.txt](https://tachyonsneo.com/llms.txt)) for a compact utility, token, and Tailwind-to-Neo reference.

Or vendor it:

```sh
curl -O https://cdn.jsdelivr.net/gh/gobijan/tachyons-neo@v4.2.0/tachyons.css
curl -O https://cdn.jsdelivr.net/gh/gobijan/tachyons-neo@v4.2.0/app.css
```

Run the documentation site locally:

```sh
bin/serve
```

Core requires cascade layers, container queries, and dynamic viewport units. `app.css` also requires `light-dark()` and `color-mix()`. Experimental `grid-lanes` falls back to regular grid; automatic contrast colors have explicit defaults for older browsers. See [browser support and reduced motion](docs/index.md#browser-support) and [custom theme fallbacks](docs/app-css.md#contrast-fallbacks).

For contributors, activate the Ruby version in `.ruby-version`, run `bundle install`, then `bin/check`. The check validates CSS/docs consistency and builds the site; the shipped CSS still needs no build step. Run the same check before a release. `scripts/release.sh major` is required when public classes or tokens have been removed since the latest tag. For new development after a release, set `cdn_ref` to `main`, mark the CSS banner with `+dev`, and update the README status and download refs together.

For the browser regression check, start `bin/serve` and use Playwright CLI 0.1.20:

```sh
npx --yes --package @playwright/cli@0.1.20 playwright-cli -s=neo-check open http://127.0.0.1:4000
npx --yes --package @playwright/cli@0.1.20 playwright-cli -s=neo-check run-code --filename scripts/browser-check.js
npx --yes --package @playwright/cli@0.1.20 playwright-cli -s=neo-check close
```

This checks all documentation/demo pages at mobile and desktop widths, container boundaries, themes, reduced motion, native interactions, and contrast fallbacks. It requires an installed Chrome browser. CI runs both checks on pull requests and before deploying Pages.

---

## § 01 — Patches

Fourteen additions on top of Tachyons v4.13.0.

| #  | Patch                      | Summary                                                                 |
|----|----------------------------|-------------------------------------------------------------------------|
| 01 | `-m` query step            | Container-query based and no upper bound — `-m` styles continue at large unless overridden. |
| 02 | Gap scale                  | `.g0`–`.g7` for flex and grid, mapped to the spacing scale.             |
| 03 | Dynamic viewport heights   | `.dvh-25/50/75/100`, `.min-dvh-100` using the `dvh` unit.               |
| 04 | Hairline opacities         | `.black-025`, `.black-0125`, `.white-05/025/0125` + hover variants.     |
| 05 | Outlined type              | `.stroke` using `-webkit-text-stroke`.                                  |
| 06 | Grid system                | `.grid`, `.grid-lanes`, `.gtc1-4`, `.csp1-3`, `.csp-full`; `gtc*` tracks use `minmax(0, 1fr)`. |
| 07 | Filters & effects          | `.active-dim`, `.invert`, `.blur` (backdrop).                           |
| 08 | Form, reset & list helpers | `.button-reset` in `@layer reset` (strips border, background, padding), `.resize-none`, `.list-inside`. |
| 09 | Interaction & a11y helpers | `.select-none`, `.pe-none`, `.pe-auto`, `.not-allowed`, and modern `clip-path` `.clip`. |
| 10 | Writing-mode               | `.sideways-lr` for vertical spine labels; `.horizontal-tb` reset.       |
| 11 | Object-fit                 | `.object-cover` / `.object-contain` (+ responsive) — the `<img>` counterpart to `.cover`/`.contain`; pair with `.aspect-ratio--*` to crop without distortion. |
| 12 | Cascade layers             | Ships as `@layer reset, tachyons, app, debug` — optional `app.css` sits above utilities, debug stays above app, and your own unlayered CSS beats any layered rule. Put your own element resets in `@layer reset` so utilities still win. |
| 13 | Min-width/-height 0        | `.min-w-0` / `.min-h-0` (+ responsive) let a flex or grid item shrink below its content — fixes blown-out `1fr` columns and lets a child `.truncate`. |
| 14 | Container queries           | Responsive `-ns`/`-m`/`-l`/`-xl` variants use `rem` range queries (`30`/`48`/`64`/`80rem`); `.root` scopes them to a component. |

Also: `.lh-headline` (tight leading for display type), `.tnum` (tabular figures), and variable-driven `.debug*` / `.debug-grid*` helpers.

---

## § 02 — Tokens

Every design value — spacing, type scale, colours, radii, shadows, durations — is exposed as a `:root` custom property. Reference them from your own CSS:

```css
.card {
  padding: var(--spacing-3);
  color: var(--dark-pink);
  line-height: var(--lh-copy);
}
```

**118 tokens** across **17 groups**: spacing, font-size, measure, line-height, letter-spacing, radius, border-width, shadow, duration, grayscale, black/white alpha, warm, purple/pink, green, blue, washed, font families.

Tokens are declared inside `@layer tachyons`, so `var()` resolves everywhere and redefining one in your own (unlayered) `:root` overrides it. The optional `app.css` companion derives semantic application tokens from a small set of theme seeds.

See [`tachyons.css`](tachyons.css) or the [live docs](https://tachyonsneo.com/) for the full list.

---

## § 03 — Application CSS

`app.css` is a small semantic layer for product UI. It does not add components. Set a few colours and the derived palette follows: `light-dark()` selects theme defaults, `color-mix()` builds text, surface, border, and focus ramps, and `contrast-color()` returns black or white foregrounds for `on-*` helpers. Accent and focus share one seed.

```html
<link rel="stylesheet" href="tachyons.css">
<link rel="stylesheet" href="app.css">
```

Use `data-theme="light"` or `data-theme="dark"` on `html` or any subtree to force a theme; otherwise the root follows `prefers-color-scheme`.

```css
/* One-colour override */
:root {
  --accent: oklch(0.62 0.22 255);
}

/* Or theme-specific defaults */
:root {
  --accent-light: oklch(0.58 0.23 255);
  --accent-dark: oklch(0.72 0.18 255);
}
```

```html
<main class="bg-surface-base text-1">
  <button class="button-reset bg-accent on-accent focus-ring">
    Save
  </button>
</main>

<aside data-theme="dark" class="bg-surface-1 text-1 b--border-1">
  Scoped dark surface
</aside>
```

Accent and state colours expose seven utilities: `.color`, `.bg-color`, `.b--color`, `.on-color`, `.hover-color`, `.hover-bg-color`, and `.hover-b--color`. Text, surface, border, and subtle state surface ramps (`accent-subtle`, `danger-subtle`, `success-subtle`, `warning-subtle`, `info-subtle`) omit `on-*` and expose the other six utilities, for example `.bg-danger-subtle`, `.b--danger-subtle`, `.surface-1`, `.bg-surface-1`, `.b--surface-1`, `.hover-surface-1`, `.hover-bg-surface-1`, and `.hover-b--surface-1`. Focus helpers are `.focus-ring`, `.focus-ring-box`, and `.hover-border`; `.fade-y` adds token-timed y-axis entrance motion to popovers and open dialogs, including the dialog backdrop. `.current-*` utilities style `aria-current`, `aria-selected`, and `aria-pressed` elements; `.anchor-bottom-start` and `.anchor-bottom-end` place popovers. Use Tachyons' `.hide-child .child` for child reveal.

---

## § 04 — Changelog

Release notes, newest first.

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
- Base neutral app text, surface, and border ramps on Tachyons' black/white transparency tokens.
- Use Apple-style System Blue as the accent, focus, and native `accent-color` default, with a Display P3 override where supported.
- Reserve `@layer app` between core utilities and debug helpers in the layer order.
- Add an application demo showing `app.css` in a dashboard-style product surface.

### v1.1.2 — 2026-06-01

- Patch #11 added: `.object-cover` / `.object-contain` (+ responsive), the `<img>` counterpart to `.cover`/`.contain`; patch list renumbered to thirteen (cascade layers → #12, min-w-0/min-h-0 → #13).
- `.gtc1`–`.gtc4` tracks (all breakpoints) now use `repeat(n, minmax(0, 1fr))` instead of `repeat(n, 1fr)`, so columns shrink-safe and no longer blow out on long content.

### v1.1.1 — 2026-05-29

- Add `.min-w-0` / `.min-h-0` utilities (+ `-ns`/`-m`/`-l` responsive variants) so flex and grid items can shrink below their content — fixes blown-out `1fr` columns and lets a child `.truncate` clip.

### v1.1.0 — 2026-05-29

- Wrapped `tachyons.css` in `@layer reset, tachyons` — unlayered author CSS now beats any utility regardless of specificity or load order; added patch #11/#12 and tokens declared inside `@layer tachyons`
- Dropped the stray `!important` from `.cover`, `.contain`, and `.clip` (plus their `-ns`/`-m`/`-l` variants)
- this is a deliberate cascade-behavior change, so anyone relying on the old specificity/source-order model can pin to @v1.0.8

### v1.0.8 — 2026-05-25

- `.hide-child` now toggles `visibility` alongside `opacity` (with `allow-discrete` transition) and triggers on `:focus-within` instead of `:focus-visible`
- Hero copy swaps "finer-grained colour steps" for "css variable design tokens"; patch-set count bumped 10 → 11
- Header and hero recolored to `bg-black`/`bg-purple` white; brand renamed "Tachyons Neo" and the `Neo` stroke accent changed `dark-pink` → `yellow`

### v1.0.7 — 2026-05-12

- Add `.object-cover` / `.object-contain` utilities with `-ns`/`-m`/`-l` responsive variants, plus a new section 11 demo pairing them with `.aspect-ratio--4x5`
- Drop the JetBrains Mono webfont; set `--font-sans-serif` to the system Helvetica stack and rely on system mono for code
- Remove stray `bb` border on the section 10 (Writing-mode) article

### v1.0.6 — 2026-05-08

- Add `.aspect-ratio--4x5` utility with `-ns`, `-m`, `-l` responsive variants

### v1.0.5 — 2026-04-29

- Replaced `--yellow: gold` keyword with hex `#ffd700` in `:root` token block
- Removed `antialiased` class from `<body>` in index.html

### v1.0.4 — 2026-04-24

- Removed `-webkit-font-smoothing: antialiased` from the `body` rule in the CSS reset

### v1.0.3 — 2026-04-22

- Add `.sideways-lr` and `.horizontal-tb` writing-mode utilities (Patch 10), with responsive `-ns/-m/-l` variants
- Add `.mt-auto` and `.mb-auto` margin utilities, with responsive variants
- Bump CDN pin example from `v1.0.1` to `v1.0.2`

### v1.0.2 — 2026-04-20

- Added `§ 01 Install` section to `index.html` and a jsDelivr `<link>` snippet to `README.md`
- Rebuilt `--shadow-1` through `--shadow-5` tokens as layered elevation (softer alphas, dual-layer on 3–5)
- Fixed self-referential `--ease-shadow` token to `cubic-bezier(.4, 0, .2, 1)`; bumped section borders to `bw2-ns`

### v1.0.1 — 2026-04-19

- Swapped `:focus` for `:focus-visible` on `.link`, all `.hover-*` color/bg utilities, and interactive helpers (`.dim`, `.glow`, `.grow`, `.grow-large`, `.hide-child`, `.underline-hover`, `.shadow-hover`, `.bg-animate`, `.nested-links a`) in `tachyons.css`.
- Added a Changelog section (§ 03) to `index.html` and `README.md`; renumbered Colophon to § 04.
- Linked the Source and Upstream entries in the Colophon and switched the footer Screen Island link to `dark-blue underline-hover`.


### v1.0.0 — 2026-04-19

- Initial release. Tachyons v4.13.0 with nine patches, a 118-token design system, and a small grid layer.

---

## § 05 — Colophon

A Screen Island edition of Tachyons. Descended from Tachyons (tachyons.io, 2016–) under the long shadow of Müller-Brockmann, Hofmann, and Crouwel. Built for internal use at [Screen Island](https://screenisland.com); published in case it's useful to you.

MIT.
