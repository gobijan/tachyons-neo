---
title: Themes & UI
section: Semantic UI
summary: "Built-in semantic theming and UI helpers inside neo.min.css: light/dark tokens, surfaces, text ramps, borders, states, native forms, and focus helpers."
---

## Built Into Core

Starting in v5, semantic themes, ARIA state helpers, popover/dialog motion, and minimalist native form defaults are built straight into `neo.min.css` (and `neo.css`) — no second stylesheet or load-order dance required.

```html
<link rel="stylesheet" href="/neo.min.css">
```

Theme tokens live in `@layer tokens`, minimalist form defaults live in `@layer reset`, and semantic utilities share `@layer utilities` with the OKLCH palette. Because semantic and palette classes live in the same layer, they compose freely in either direction (`bg-surface-1 hover-bg-gray-10` and `bg-blue-10 hover-bg-surface-2` both work).

## Themes

By default, the root follows `prefers-color-scheme`. Force a theme on `html` or any subtree with `data-theme`.

```html
<main data-theme="dark" class="bg-surface-base text-1">
  ...
</main>
```

## Semantic Utilities

{% for group in site.data.app_utility_groups %}
### {{ group.name }}

| Tokens | Utilities |
| --- | --- |
| {% for token in group.tokens %}`{{ token }}`{% unless forloop.last %}, {% endunless %}{% else %}—{% endfor %} | {% for utility in group.utilities %}`{{ utility }}`{% unless forloop.last %}, {% endunless %}{% endfor %} |
{% endfor %}

Every semantic color token has foreground (`token`), background (`bg-token`), border (`b--token`), hover foreground (`hover-token`), hover background (`hover-bg-token`), and hover border (`hover-b--token`) forms. Accent and state colors also include `on-*` contrast helpers.

Subtle state surfaces (`accent-subtle`, `danger-subtle`, `success-subtle`, `warning-subtle`, `info-subtle`) mix 10% (12% for warning) of each seed into `--surface-base` in `oklch`. Pair them with `text-1` or the matching state color for alerts, callouts, and soft badges across light and dark themes.

## Current State

`current-*` utilities apply only while an element is `aria-current` (any value except empty or `false`), `aria-selected="true"`, or `aria-pressed="true"`. They win over base and `hover-*` utilities, so the ARIA attribute is the only thing to toggle.

<div class="ba b--border-1 bg-surface-1 br3 p4 mb5">
<div class="inline-flex g2 p2 br-pill bg-surface-3" role="group" aria-label="Example period">
  <button type="button" aria-pressed="false" class="button-reset px4 py2 br-pill f2 text-2 hover-text-1 current-text-1 current-bg-surface-base current-fw5 pointer focus-ring" onclick="for (const b of this.parentElement.children) b.setAttribute('aria-pressed', b === this)">Day</button>
  <button type="button" aria-pressed="true" class="button-reset px4 py2 br-pill f2 text-2 hover-text-1 current-text-1 current-bg-surface-base current-fw5 pointer focus-ring" onclick="for (const b of this.parentElement.children) b.setAttribute('aria-pressed', b === this)">Week</button>
  <button type="button" aria-pressed="false" class="button-reset px4 py2 br-pill f2 text-2 hover-text-1 current-text-1 current-bg-surface-base current-fw5 pointer focus-ring" onclick="for (const b of this.parentElement.children) b.setAttribute('aria-pressed', b === this)">Month</button>
</div>
</div>

```html
<a href="/orders" aria-current="page" class="link text-2 hover-text-1 current-text-1 current-bg-surface-2">Orders</a>
```

In Rails, set the attribute and leave the classes alone:

```erb
<%= link_to "Orders", orders_path, aria: { current: ("page" if current_page?(orders_path)) },
      class: "link text-2 hover-text-1 current-text-1 current-bg-surface-2" %>
```

| Property | Utilities |
| --- | --- |
| Text | `current-text-1`, `current-accent` |
| Background | `current-bg-surface-base`, `current-bg-surface-2`, `current-bg-accent-subtle` |
| Border color | `current-b--border-2`, `current-b--accent` |
| Weight | `current-fw5` |

The set is deliberately small. Write project CSS for other state styles. The [current state demo]({{ '/demos/current-state.html' | relative_url }}) shows navigation, a segmented control, and tabs.

## Popover Placement

`anchor-bottom-start` and `anchor-bottom-end` place a popover below its anchor, aligned to the start or end edge, and flip when space runs out. The anchor is the button that invoked the popover. Set `--anchor` to an `anchor-name` to choose another element, and `--anchor-gap` to change the distance.

<div class="ba b--border-1 bg-surface-1 br3 p4 mb5 flex justify-between g4">
  <button type="button" popovertarget="docs-menu-start">Start</button>
  <div id="docs-menu-start" popover class="anchor-bottom-start fade-y p4 bg-surface-base text-1 ba b--border-1 br3 shadow-4 f2">Aligned to the start edge</div>
  <button type="button" popovertarget="docs-menu-end">End</button>
  <div id="docs-menu-end" popover class="anchor-bottom-end fade-y p4 bg-surface-base text-1 ba b--border-1 br3 shadow-4 f2">Aligned to the end edge</div>
</div>

```html
<button type="button" popovertarget="menu">Actions</button>
<div id="menu" popover class="anchor-bottom-start fade-y p3 bg-surface-base ba b--border-1 br3 shadow-4">…</div>
```

These classes sit after base spacing utilities in `@layer utilities`, so base margin utilities like `m0` or `mt4` do not move the popover (responsive margin utilities like `mt4-m` come later in `@layer utilities`). Use `--anchor-gap`:

```html
<div id="menu" popover class="anchor-bottom-end fade-y" style="--anchor-gap: var(--spacing-2)">…</div>
```

See the [dropdown demo]({{ '/demos/dropdown.html' | relative_url }}).

## Dialog Backdrop

A `dialog` with `fade-y` gets a dimmed backdrop that fades in. It also fades out where the browser supports transitioning `overlay`, and disappears immediately elsewhere. Set `--backdrop` to change the color. Dialogs without `fade-y` keep the browser default.

<div class="ba b--border-1 bg-surface-1 br3 p4 mb5">
  <button type="button" onclick="document.getElementById('docs-dialog').showModal()">Open dialog</button>
  <dialog id="docs-dialog" class="fade-y center p5 mw5 bg-surface-base text-1 ba b--border-1 br3 shadow-5" aria-label="Example dialog">
    <form method="dialog" class="flex flex-column g4">
      <span class="f2">The page behind is dimmed.</span>
      <button autofocus>Close</button>
    </form>
  </dialog>
</div>

```html
<button type="button" onclick="document.getElementById('confirm').showModal()">Delete</button>
<dialog id="confirm" class="fade-y p5 bg-surface-base text-1 ba b--border-1 br3 shadow-5">
  <form method="dialog"><button>Cancel</button></form>
</dialog>
```

See the [modal demo]({{ '/demos/modal.html' | relative_url }}).

## Theme Seeds

| Seed | Light default | Dark default |
| --- | --- | --- |
| `--accent-*` | `oklch(0.54 0.21 258)` | `oklch(0.66 0.19 258)` |
| `--surface-base-*` | `#fff` | `oklch(0.14 0 none)` |
| `--ink-*` | `oklch(0.16 0 none)` | `oklch(0.96 0 none)` |
| `--danger-*` | `oklch(0.55 0.21 25)` | `oklch(0.68 0.18 23)` |
| `--success-*` | `oklch(0.50 0.15 152)` | `oklch(0.72 0.15 154)` |
| `--warning-*` | `oklch(0.53 0.145 62)` | `oklch(0.79 0.15 80)` |
| `--info-*` | `oklch(0.54 0.19 256)` | `oklch(0.68 0.17 252)` |

## Accent Overrides

Set one accent (or reuse any of Neo's 26 OKLCH tokens) and the derived helpers follow:

```css
:root {
  --accent: var(--indigo-5);
}
```

Or split the seed by theme:

```css
:root {
  --accent-light: oklch(0.58 0.23 255);
  --accent-dark: oklch(0.72 0.18 255);
}
```

## Example

```html
<section class="bg-surface-base text-1 ba b--border-1 p4 flex flex-column g4">
  <div class="bg-success-subtle text-1 ba b--success-subtle br1 p3 f2">
    <strong class="success">Synced</strong> — All records are up to date.
  </div>
  <div>
    <button class="button-reset bg-accent on-accent focus-ring px4 py3 br1 pointer">
      Save
    </button>
  </div>
</section>
```

## Contrast Fallbacks

Where supported, [`contrast-color()`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/contrast-color) derives black or white foregrounds from the selected seed. Older browsers keep explicit foreground defaults for the shipped palette. The layer still requires `light-dark()` and `color-mix()`.

When changing a seed, also provide its matching `--on-*` foreground for browsers without `contrast-color()`. Because derived semantic tokens (`--text-*`, `--surface-1..4`, `--border-*`, `--on-*`, `--*-subtle`) re-evaluate on `[data-theme]` subtrees so scoped seeds propagate, target `:root, [data-theme]` when overriding a derived token globally:

```css
:root {
  --accent: var(--blue-4);
}

@supports not (color: contrast-color(white)) {
  :root,
  [data-theme] {
    --on-accent: white;
  }
}
```

Check text and focus contrast on the actual surface. `text-2` and `text-3` meet 4.5:1 on `surface-base`, `surface-1`, and `surface-2` with the default seeds. The default focus color tracks `--accent` directly, calibrated in `oklch` to maintain at least [3:1 non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) against every default surface in both themes.

## Native Form Controls

Tachyons Neo styles native form controls directly inside `@layer reset`: text inputs, `textarea`, `select` (with a crisp custom chevron), `checkbox`, `checkbox[switch]`, `radio`, `range`, `file`, `color`, `[aria-invalid="true"]`, `[readonly]`, `:disabled`, and buttons (`button:not(.button-reset)`, with monochrome primary styling on `type="submit"`).

Because these defaults live in `@layer reset`, plain semantic HTML looks polished immediately — and any utility (`w-100`, `bg-accent on-accent`, `br-pill`, `p4`, `bn`) or `.button-reset` overrides them cleanly without specificity hacks. When overriding horizontal padding on a `<select>`, keep right room for the chevron (e.g. `px4 pr6`).

Two radius tokens control form roundness globally without altering `.br*`:

| Token | Default | Controls |
| --- | --- | --- |
| `--radius-control` | `var(--border-radius-3)` (`0.5rem`) | Text inputs, `textarea`, `select`, `color`, and capped `checkbox` / `option` corners |
| `--radius-button` | `var(--border-radius-pill)` (`9999px`) | `button`, `submit`, `reset`, and `input[type="file"]` selector buttons |

```css
/* Sharp Swiss form controls */
:root {
  --radius-control: 0px;
  --radius-button: 0px;
}
```

```html
<form class="flex flex-column g4">
  <input type="text" placeholder="Project name" class="w-100">
  <select class="w-100">
    <option>Published</option>
    <option>Draft</option>
  </select>
  <label class="flex items-center justify-between g4 pointer f2">
    <span>Enable notifications</span>
    <input type="checkbox" switch checked>
  </label>
  <div class="flex justify-end g3">
    <button type="reset">Reset</button>
    <button type="submit">Save</button>
  </div>
</form>
```

## Motion

`fade-y` reveals open popovers and dialogs. With reduced motion enabled, it changes visibility immediately without translation or transition. Core duration tokens also become `0s`, so token-based project animations follow the same preference.

## Forced Colors

In forced-colors mode, such as Windows contrast themes, text controls and `focus-ring-box` keep a visible focus outline. Checkboxes, radios, and switches fall back to native rendering so their checked state stays visible.

## Migrating From v2.0.1

After v2.0.1, `action` utilities and `--action-*` seeds were renamed to `accent` / `--accent-*`, built-in `brand` helpers were removed, and surface/text/border ramps were derived from shared `--surface-base`, `--ink`, and `--accent` seeds.
