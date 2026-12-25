---
title: Documentation
section: Overview
summary: "Learn the small surface area: drop in one CSS file, compose utilities, use container-query suffixes, and theme product UI with built-in semantic tokens."
---

## Install

Drop in one stylesheet and go — consuming Tachyons Neo requires no build step. Utilities, 26 OKLCH color families, light/dark semantic tokens, ARIA state helpers, and minimalist native form defaults all ship in `neo.min.css` (or unminified `neo.css`).

```html
<link rel="stylesheet" href="/neo.min.css">
```

Or load from jsDelivr. {% if site.cdn_ref == 'main' %}`@main` follows unreleased v5 development. {% endif %}For production, vendor the file or pin it to a published tag or full commit SHA.

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/gobijan/tachyons-neo@{{ site.cdn_ref }}/neo.min.css">
```

## Mental Model

Tachyons Neo stays true to functional CSS: classes do one thing, compose directly in markup, and avoid component assumptions. v5 unifies a modern CSS Grid & spacing system, native OKLCH/P3 color scales, open-ended `rem` container queries, cascade layers, light/dark semantic theming, and minimalist native form defaults into one single stylesheet.

## Browser Support

Tachyons Neo v5 targets modern evergreen browsers with CSS cascade layers, inline-size container queries with range syntax, native `oklch()`, relative color syntax (`oklch(from ...)`), `light-dark()`, `color-mix()`, and dynamic viewport units (Chrome/Edge 123+, Firefox 128+, Safari 17.5+).

`grid-lanes` is experimental and falls back to regular grid. Automatic `contrast-color()` foregrounds have explicit defaults for older browsers; custom themes must provide matching foreground overrides when that function is unavailable. See [Themes & UI]({{ '/docs/app-css/' | relative_url }}).

The popover demos additionally use the Popover API and CSS anchor positioning. Modal demos use native `dialog`.

## Reduced Motion

When `prefers-reduced-motion: reduce` is active, Neo sets its duration tokens (`--duration-fast`, `--duration-medium`, `--duration-slow`) to `0s`, removes interaction scaling, and opens popovers without entrance motion. Project CSS that relies on those tokens inherits the same preference.

## Modules

<div class="grid cols-1 cols-2-s g4">
{% for module in site.data.modules %}
  <a href="{{ module.url | relative_url }}" class="doc-card db link text-1 bg-surface-1 hover-bg-surface-2 ba b--border-1 p4 focus-ring">
    <h2 class="fw6">{{ module.title }}</h2>
    <p class="text-2">{{ module.summary }}</p>
    <p class="code f1 text-3 mt3">{{ module.classes }}</p>
  </a>
{% endfor %}
</div>

## AI and Coding Agents

Load [`/llms.txt`]({{ '/llms.txt' | relative_url }}) into your coding agent or project rules for a compact single-file reference of utilities, design tokens, semantic light/dark themes, and Tailwind-to-Tachyons Neo translations.

## Migrating to v5

v5 is a clean major harmonization combining modular `@responsive` generation, native OKLCH/P3 color scales, ascending scales, and a full 12-column CSS Grid system — while merging `app.css` into the single stylesheet and keeping consumers zero-build.

| v4 | v5 | Notes |
| --- | --- | --- |
| Two files (`tachyons.css` + `app.css`) | One file (`neo.min.css` or `neo.css`) | Renamed to `neo.css` / `neo.min.css`; semantic themes, ARIA states, popover/dialog helpers, and native form defaults are now built in |
| `-ns`, `-m`, `-l`, `-xl` | `-s`, `-m`, `-l`, `-xl` | Same thresholds: `@container (width >= 30 / 48 / 64 / 80rem)` |
| `pa*`, `ph*`, `pv*`, `ma*`, `mh*`, `mv*` (`0`..`7`) | `p*`, `px*`, `py*`, `m*`, `mx*`, `my*` (`0`..`9`) | Steps shift up by 1 (`pa3` `1rem` → `p4`, `g3` → `g4`); new `0.125rem` (`1`) and `32rem` (`9`) steps |
| `f7` (12px) … `f1` (48px), `f-headline` (96px) | `f1` (`0.75rem`) … `f12` (`16rem`) | Ascending scale (`f6` → `f2`, `f5` → `f3`, `f3` → `f5`, `f1` → `f7`, `f-headline` → `f9`) |
| `gtc1`–`gtc4`, `csp1`–`csp3`, `csp-full` | `cols-1`–`cols-12`, `cols-min-*`, `subgrid`, `col-1`–`col-12`, `col-full`, `gc*`, `gr*` | Full 12-column grid + auto-fill tracks + row/column gaps |
| `w1`–`w5`, `h1`–`h5` | `w0`–`w8`, `h0`–`h8` | `w3` (4rem) → `w4`, `w4` (8rem) → `w5`, `w5` (16rem) → `w6` |
| `br0`–`br4` (`--radius-*`) | `br0`–`br10`, `br-pill`, `br-100`, `br-primary` (`--border-radius-*`) | Finer 11-step radius scale in `rem` |
| `bw0`–`bw5` (`0`, `2px`, `4px`, `8px`, `16px`, `32px`) | `bw`, `bw0`–`bw5` (`0`, `1px`, `2px`, `4px`, `8px`, `16px`) | `bw1` is now `1px` (use `bw2` for `2px`) |
| `measure` (`30em`), `measure-wide` (`34em`), `measure-narrow` (`20em`) | `measure` (`66ch`), `measure-wide` (`80ch`), `measure-narrow` (`45ch`) | Character-based prose measure |
| `o-100` … `o-0` | `o12` … `o0` | Responsive opacity scale (`o0` = `0`, `o12` = `1`) |
| `aspect-ratio--16x9`, `absolute--fill`, `bg-animate` | `aspect-ratio-16x9`, `inset-0`, `trans-bg` | Cleaner modern names |
| 2016 hex palette (`dark-blue`, `near-white`, `black-10`, `b--<color>`) | 26 native OKLCH/P3 families (`--gray-0`..`--steel-11`, `tint-*`, `shade-*`) | 12 curated utility families in core + all 26 in `:root` tokens; use `b--color` + `--border-color` (or semantic `b--border-*`) |
| Tokens `--tracked*`, `--lh-*`, `--mw-*`, `--radius-*`, `--font-sans-serif`, `--font-code`, `--ease-shadow` | `--letter-spacing-*`, `--line-height-*`, `--max-width-*`, `--border-radius-*`, `--font-sans`, `--font-mono`, `--ease-in-out` | Consistent long-form token names |
| Removed legacy helpers (`bg-inherit`, `color-inherit`, `hover-inherit`, `antialiased`, `striped--*`, `stripe-*`, `overflow-container`, `system-sans-serif`, `system-serif`) | Standard CSS or built-in semantic surfaces | Keeps the core vocabulary small and modern |
| `@layer reset, tachyons, app, debug;` | `@layer reset, tokens, utilities, debug;` | Tokens get their own layer; semantic UI shares `@layer utilities` so palette and semantic hover classes compose freely |

**Watch for colliding names:** Several v4 classes still exist in v5 with different values (`pt3`, `mb4`, `g3`, `f6`, `w4`, `br2`, `bw1`). Update them in a single pass rather than sequential search-and-replace.

**Coming from v4 core-only (`tachyons.css` without `app.css`):** Because semantic theming and native form defaults are now built into `neo.min.css`, pages follow `prefers-color-scheme` automatically (dark body canvas + light text in dark OS mode) and native form elements receive minimalist `@layer reset` defaults. Add `data-theme="light"` on `<html>` to lock a light canvas, and override form borders or padding with utilities (`bn p0`, `button-reset`) or unlayered project CSS.

## Previous Release Notes

### Upgrading to v4.2

v4.2 switched container queries from `em` to open-ended `rem` ranges and added `-xl` (`80rem`). Both remain standard in v5 (with `-ns` renamed to `-s`).

### Upgrading to v4.1

v4.1 raised `--text-2` / `--text-3` contrast to 70% / 58% ink, added `current-*` ARIA state helpers, `anchor-bottom-*` popover placement, and a fading `dialog.fade-y::backdrop`.

### Migrating to v4

v4 removed legacy CSS table display (`dt*`), floats/clears (`fl`, `fr`, `cf`), named font classes (`helvetica`, `georgia`, etc.), and `.random-image*`, moved `.button-reset` into `@layer reset`, and modernized `.clip` with `clip-path: inset(50%)`.

## Demos

The demo files are self-contained HTML and keep their existing URLs.

| Demo | Platform features |
| --- | --- |
{% for demo in site.data.demos -%}
| [{{ demo.title }}]({{ demo.url | relative_url }}) | {{ demo.features }} |
{% endfor %}
