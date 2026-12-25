---
title: Documentation
section: Overview
summary: "Learn the small surface area: drop in the CSS, compose utilities, use container-query suffixes, and add app.css when product UI needs semantic tokens."
---

## Install

Use the core stylesheet by itself for utility-first prototypes and static pages. Consuming the CSS needs no build step.

```html
<link rel="stylesheet" href="/tachyons.min.css">
```

Load `app.css` after it when the interface needs semantic theme tokens, surfaces, text ramps, state colors, and focus helpers.

```html
<link rel="stylesheet" href="/tachyons.min.css">
<link rel="stylesheet" href="/app.css">
```

These CDN links match this documentation. {% if site.cdn_ref == 'main' %}`@main` follows unreleased v5 development. {% endif %}For production, vendor both files together or pin both to the same published tag or full commit SHA.

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/gobijan/tachyons-neo@{{ site.cdn_ref }}/tachyons.min.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/gobijan/tachyons-neo@{{ site.cdn_ref }}/app.css">
```

## Mental Model

Tachyons Neo stays true to functional CSS: classes do one thing, compose directly in markup, and avoid component assumptions. v5 unifies a modern CSS Grid & spacing system, native OKLCH/P3 color scales, open-ended `rem` container queries, cascade layers, and `app.css` into one clean toolkit.

## Browser Support

Core layout requires CSS cascade layers, inline-size container queries with range syntax, native `oklch()`, and dynamic viewport units (Chrome/Edge 120+, Firefox 121+, Safari 17.2+). The optional app layer also requires `light-dark()` and `color-mix()`.

`grid-lanes` is experimental and falls back to regular grid. Automatic `contrast-color()` foregrounds have explicit defaults for older browsers; custom themes must provide matching foreground overrides when that function is unavailable. See [App CSS]({{ '/docs/app-css/' | relative_url }}).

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

Load [`/llms.txt`]({{ '/llms.txt' | relative_url }}) into your coding agent or project rules for a compact single-file reference of utilities, design tokens, `app.css` semantics, and Tailwind-to-Tachyons Neo translations.

## Migrating to v5

v5 is a clean major harmonization combining modular `@responsive` generation, native OKLCH/P3 color scales, ascending scales, and a full 12-column CSS Grid system — while keeping `app.css` intact and consumers zero-build.

| v4 | v5 | Notes |
| --- | --- | --- |
| `-ns`, `-m`, `-l`, `-xl` | `-s`, `-m`, `-l`, `-xl` | Same thresholds: `@container (width >= 30 / 48 / 64 / 80rem)` |
| `pa*`, `ph*`, `pv*`, `ma*`, `mh*`, `mv*` (`0`..`7`) | `p*`, `px*`, `py*`, `m*`, `mx*`, `my*` (`0`..`9`) | Steps shift up by 1 (`pa3` `1rem` → `p4`, `g3` → `g4`); new `0.125rem` (`1`) and `32rem` (`9`) steps |
| `f7` (12px) … `f1` (48px), `f-headline` (96px) | `f1` (`0.75rem`) … `f12` (`16rem`) | Ascending scale (`f6` → `f2`, `f5` → `f3`, `f3` → `f5`, `f1` → `f7`, `f-headline` → `f9`) |
| `gtc1`–`gtc4`, `csp1`–`csp3`, `csp-full` | `cols-1`–`cols-12`, `cols-min-*`, `subgrid`, `col-1`–`col-12`, `col-full`, `gc*`, `gr*` | Full 12-column grid + auto-fill tracks + row/column gaps |
| `w1`–`w5`, `h1`–`h5` | `w0`–`w8`, `h0`–`h8` | `w3` (4rem) → `w4`, `w4` (8rem) → `w5`, `w5` (16rem) → `w6` |
| `br0`–`br4` (`--radius-*`) | `br0`–`br11`, `br-pill`, `br-100`, `br-primary` (`--border-radius-*`) | Finer 12-step radius scale in `rem` |
| `o-100` … `o-0` | `o12` … `o0` | Responsive opacity scale (`o0` = `0`, `o12` = `1`) |
| `aspect-ratio--16x9`, `absolute--fill`, `bg-animate` | `aspect-ratio-16x9`, `inset-0`, `trans-bg` | Cleaner modern names |
| 2016 hex palette (`dark-blue`, `near-white`, `black-10`) | 26 native OKLCH/P3 families (`--gray-0`..`--steel-11`, `tint-*`, `shade-*`) | 12 curated utility families in core + all 26 in `:root` tokens; `b--color` hook |
| `@layer reset, tachyons, app, debug;` | `@layer reset, tokens, utilities, app, debug;` | Tokens get their own explicit layer |

## Demos

The demo files are self-contained HTML and keep their existing URLs.

| Demo | Platform features |
| --- | --- |
{% for demo in site.data.demos -%}
| [{{ demo.title }}]({{ demo.url | relative_url }}) | {{ demo.features }} |
{% endfor %}
