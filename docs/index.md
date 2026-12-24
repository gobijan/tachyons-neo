---
title: Documentation
section: Overview
summary: "Learn the small surface area: load the CSS, compose utilities, use container-query suffixes, and reach for app.css when product UI needs semantic tokens."
---

## Install

Use the core stylesheet by itself for utility-first prototypes and static pages.

```html
<link rel="stylesheet" href="/tachyons.css">
```

Load `app.css` after it when the interface needs semantic theme tokens, surfaces, text ramps, state colors, and focus helpers.

```html
<link rel="stylesheet" href="/tachyons.css">
<link rel="stylesheet" href="/app.css">
```

These CDN links match this documentation. {% if site.cdn_ref == 'main' %}`@main` follows unreleased development. {% endif %}For production, vendor both files together or pin both to the same published tag or full commit SHA.

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/gobijan/tachyons-neo@{{ site.cdn_ref }}/tachyons.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/gobijan/tachyons-neo@{{ site.cdn_ref }}/app.css">
```

## Mental Model

Tachyons Neo stays close to Tachyons: classes do one thing, compose directly in markup, and avoid component assumptions. Neo adds modern defaults where the original web has moved: container queries, dynamic viewport units, cascade layers, CSS variables, and a tiny grid layer.

## Browser Support

Core layout requires CSS cascade layers, inline-size container queries, and dynamic viewport units. The optional app layer also requires `light-dark()` and `color-mix()`. Check the browsers your product supports against those features.

`grid-lanes` is experimental and falls back to regular grid. Automatic `contrast-color()` foregrounds have explicit defaults for older browsers; custom themes must provide matching foreground overrides when that function is unavailable. See [App CSS]({{ '/docs/app-css/' | relative_url }}).

The popover demos additionally use the Popover API and CSS anchor positioning. Modal demos use native `dialog`. These examples target browsers with those platform features.

## Reduced Motion

When `prefers-reduced-motion: reduce` is active, Neo sets its three duration tokens to `0s`, removes interaction scaling, and opens popovers without entrance motion. Token-based animations in the demos follow the same preference. Project CSS that overrides durations or adds animations should also respect it.

## Modules

<div class="grid gtc1 gtc2-ns g3">
{% for module in site.data.modules %}
  <a href="{{ module.url | relative_url }}" class="doc-card db link text-1 bg-surface-1 hover-bg-surface-2 ba b--border-1 pa3 focus-ring">
    <h2 class="fw6">{{ module.title }}</h2>
    <p class="text-2">{{ module.summary }}</p>
    <p class="code f7 text-3 mt2">{{ module.classes }}</p>
  </a>
{% endfor %}
</div>

## AI and Coding Agents

Load [`/llms.txt`]({{ '/llms.txt' | relative_url }}) into your coding agent or project rules for a compact single-file reference of utilities, design tokens, `app.css` semantics, and common Tailwind-to-Tachyons Neo translations.

## Upgrading to v4.2

v4.2 adds the `-xl` responsive breakpoint (`80rem`) and removes nothing. Check this container-query change when upgrading:

- Responsive queries now use open-ended `rem` ranges (`@container (width >= 30rem / 48rem / 64rem / 80rem)`) instead of `em`. If a `.root` container sets or inherits a non-root font size (such as `root f6`), its breakpoints now follow the root `<html>` font size rather than the container's local font size.
- New: `-xl` variants across all responsive utility families for wide pages and app shells. See [Responsive]({{ '/docs/responsive/' | relative_url }}).

## Upgrading to v4.1

v4.1 adds utilities and removes none. Check these `app.css` changes when upgrading:

- `text-2` and `text-3` have more contrast (70% and 58% ink, previously 58% and 38%), including placeholders. Set `--text-2` or `--text-3` in your own `:root` to keep the old values.
- A `dialog` with `fade-y` now gets a dimmed, fading backdrop. Your own unlayered `::backdrop` rules still win.
- New: [current state]({{ '/docs/app-css/#current-state' | relative_url }}) and [popover placement]({{ '/docs/app-css/#popover-placement' | relative_url }}) utilities.

## Migrating to v4

v4 trims legacy Tachyons layout and prototyping helpers that modern CSS has replaced, while keeping the core utility model intact:

| Removed in v4 | Replacement |
| --- | --- |
| Table display (`dit`, `dt`, `dtc`, `dt-row`, `dt-row-group`, `dt-column`, `dt-column-group`, `dt--fixed`) | Use `flex`, `grid`, and semantic HTML `<table>` with `collapse`. |
| Float and clear (`fl`, `fr`, `fn`, `cl`, `cr`, `cb`, `cn`, `cf`) | Use `flex` or `grid` layout utilities. |
| Named font classes (`helvetica`, `avenir`, `athelas`, `georgia`, `times`, `courier`, `bodoni`, `calisto`, `garamond`, `baskerville`) | Use the token-backed families (`sans-serif`, `serif`, `system-sans-serif`, `system-serif`, `code`) or override `--font-*` tokens in `:root`. |
| Placeholder backgrounds (`random-image`, `random-image-landscape`, `random-image-portrait`) | Use local assets or project-owned placeholder styles. |

Also note two behavior refinements in v4:

- `button-reset` now lives in `@layer reset` and resets `appearance`, `background`, `border`, `color`, and `padding`. Utility classes (`ba`, `bg-*`, `ph*`, `pv*`) still override it cleanly without needing `bn` just to clear default browser button borders.
- `clip` (and `-ns`, `-m`, `-l`) now uses modern `clip-path: inset(50%)` with `position: absolute` instead of deprecated `clip: rect(...)`.

## Demos

The demo files are still plain HTML and keep their existing URLs.

| Demo | Platform features |
| --- | --- |
{% for demo in site.data.demos -%}
| [{{ demo.title }}]({{ demo.url | relative_url }}) | {{ demo.features }} |
{% endfor %}
