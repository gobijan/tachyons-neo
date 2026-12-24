---
title: App CSS
section: App Layer
summary: "app.css is the optional semantic layer for product interfaces: theme tokens, surfaces, text ramps, borders, states, and focus helpers."
---

## Load Order

Load `app.css` after `tachyons.css`.

```html
<link rel="stylesheet" href="/tachyons.css">
<link rel="stylesheet" href="/app.css">
```

It sits in `@layer app`, above core utilities and below debug helpers.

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

<div class="ba b--border-1 bg-surface-1 br3 pa3 mb4 ">
<div class="inline-flex g1 pa1 br-pill bg-surface-3" role="group" aria-label="Example period">
  <button type="button" aria-pressed="false" class="button-reset ph3 pv1 br-pill f6 text-2 hover-text-1 current-text-1 current-bg-surface-base current-fw5 pointer focus-ring" onclick="for (const b of this.parentElement.children) b.setAttribute('aria-pressed', b === this)">Day</button>
  <button type="button" aria-pressed="true" class="button-reset ph3 pv1 br-pill f6 text-2 hover-text-1 current-text-1 current-bg-surface-base current-fw5 pointer focus-ring" onclick="for (const b of this.parentElement.children) b.setAttribute('aria-pressed', b === this)">Week</button>
  <button type="button" aria-pressed="false" class="button-reset ph3 pv1 br-pill f6 text-2 hover-text-1 current-text-1 current-bg-surface-base current-fw5 pointer focus-ring" onclick="for (const b of this.parentElement.children) b.setAttribute('aria-pressed', b === this)">Month</button>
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

<div class="ba b--border-1 bg-surface-1 br3 pa3 mb4 flex justify-between g3">
  <button type="button" popovertarget="docs-menu-start">Start</button>
  <div id="docs-menu-start" popover class="anchor-bottom-start fade-y pa3 bg-surface-base text-1 ba b--border-1 br3 shadow-4 f6">Aligned to the start edge</div>
  <button type="button" popovertarget="docs-menu-end">End</button>
  <div id="docs-menu-end" popover class="anchor-bottom-end fade-y pa3 bg-surface-base text-1 ba b--border-1 br3 shadow-4 f6">Aligned to the end edge</div>
</div>

```html
<button type="button" popovertarget="menu">Actions</button>
<div id="menu" popover class="anchor-bottom-start fade-y pa2 bg-surface-base ba b--border-1 br3 shadow-4">…</div>
```

These classes sit in `@layer app`, so margin utilities do not move the popover. Use `--anchor-gap`:

```html
<div id="menu" popover class="anchor-bottom-end fade-y" style="--anchor-gap: var(--spacing-1)">…</div>
```

See the [dropdown demo]({{ '/demos/dropdown.html' | relative_url }}).

## Dialog Backdrop

A `dialog` with `fade-y` gets a dimmed backdrop that fades in. It also fades out where the browser supports transitioning `overlay`, and disappears immediately elsewhere. Set `--backdrop` to change the color. Dialogs without `fade-y` keep the browser default.

<div class="ba b--border-1 bg-surface-1 br3 pa3 mb4 ">
  <button type="button" onclick="document.getElementById('docs-dialog').showModal()">Open dialog</button>
  <dialog id="docs-dialog" class="fade-y center pa4 mw5 bg-surface-base text-1 ba b--border-1 br3 shadow-5" aria-label="Example dialog">
    <form method="dialog" class="flex flex-column g3">
      <span class="f6">The page behind is dimmed.</span>
      <button autofocus>Close</button>
    </form>
  </dialog>
</div>

```html
<button type="button" onclick="document.getElementById('confirm').showModal()">Delete</button>
<dialog id="confirm" class="fade-y pa4 bg-surface-base text-1 ba b--border-1 br3 shadow-5">
  <form method="dialog"><button>Cancel</button></form>
</dialog>
```

See the [modal demo]({{ '/demos/modal.html' | relative_url }}).

## Theme Seeds

| Seed | Light default | Dark default |
| --- | --- | --- |
| `--accent-*` | `oklch(0.54 0.21 258)` | `oklch(0.56 0.21 258)` |
| `--surface-base-*` | `#fff` | `oklch(0.14 0 none)` |
| `--ink-*` | `oklch(0.16 0 none)` | `oklch(0.96 0 none)` |
| `--danger-*` | `oklch(0.55 0.21 25)` | `oklch(0.68 0.18 23)` |
| `--success-*` | `oklch(0.52 0.15 152)` | `oklch(0.72 0.15 154)` |
| `--warning-*` | `oklch(0.68 0.16 70)` | `oklch(0.79 0.15 80)` |
| `--info-*` | `oklch(0.54 0.19 256)` | `oklch(0.68 0.17 252)` |

## Accent Overrides

Set one accent and the derived helpers follow.

```css
:root {
  --accent: oklch(0.62 0.22 255);
}
```

Or split the seed by theme.

```css
:root {
  --accent-light: oklch(0.58 0.23 255);
  --accent-dark: oklch(0.72 0.18 255);
}
```

## Example

```html
<section class="bg-surface-base text-1 ba b--border-1 pa3 flex flex-column g3">
  <div class="bg-success-subtle text-1 ba b--success-subtle br2 pa2 f6">
    <strong class="success">Synced</strong> — All records are up to date.
  </div>
  <div>
    <button class="button-reset bg-accent on-accent focus-ring ph3 pv2 br2 pointer">
      Save
    </button>
  </div>
</section>
```

## Contrast Fallbacks

Where supported, [`contrast-color()`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/contrast-color) derives black or white foregrounds from the selected seed. Older browsers keep explicit foreground defaults for the shipped palette. The layer still requires `light-dark()` and `color-mix()`.

When changing a seed, also provide its matching `--on-*` foreground for browsers without `contrast-color()`. For example, a dark custom accent needs a light foreground:

```css
:root {
  --accent: #00449e;
}

@supports not (color: contrast-color(white)) {
  :root {
    --on-accent: white;
  }
}
```

Check text and focus contrast on the actual surface. `text-2` and `text-3` meet 4.5:1 on `surface-base`, `surface-1`, and `surface-2` with the default seeds. A state color or muted text token alone is not a guarantee of readable body text.

The default focus color tracks `--accent` directly, calibrated in `oklch` to maintain at least [3:1 non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) against every default surface in both themes (verified automatically by the browser check). Override `--focus` directly when a custom palette needs a different focus color.

## Native Form Controls

`app.css` styles native form controls directly inside `@layer reset`: text inputs, `textarea`, `select` (with a crisp custom chevron), `checkbox`, `checkbox[switch]`, `radio`, `range`, `file`, `color`, `[aria-invalid="true"]`, `[readonly]`, `:disabled`, and buttons (`button:not(.button-reset)`, with monochrome primary styling on `type="submit"`).

Because these defaults live in `@layer reset`, plain semantic HTML looks polished immediately—and any Tachyons Neo utility (`w-100`, `bg-accent on-accent`, `br-pill`, `pa3`, `bn`) or `.button-reset` overrides them cleanly without specificity hacks.

Two radius tokens control form roundness globally without altering Tachyons' `.br*` scale:

| Token | Default | Controls |
| --- | --- | --- |
| `--radius-control` | `var(--radius-3)` (`0.5rem`) | Text inputs, `textarea`, `select`, `color`, and capped `checkbox` / `option` corners |
| `--radius-button` | `var(--radius-pill)` (`9999px`) | `button`, `submit`, `reset`, and `input[type="file"]` selector buttons |

```css
/* Sharp Swiss form controls */
:root {
  --radius-control: 0px;
  --radius-button: 0px;
}
```

```html
<form class="flex flex-column g3">
  <input type="text" placeholder="Project name" class="w-100">
  <select class="w-100">
    <option>Published</option>
    <option>Draft</option>
  </select>
  <label class="flex items-center justify-between g3 pointer f6">
    <span>Enable notifications</span>
    <input type="checkbox" switch checked>
  </label>
  <div class="flex justify-end g2">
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

The app layer after v2.0.1 changes the public API. Treat this upgrade as a major version change and apply the migrations below before using it in production. The core utility names remain compatible.

| v2.0.1 | Current app layer |
| --- | --- |
| `action`, `bg-action`, `b--action`, `on-action`, and their hover forms | Use the corresponding `accent` forms. |
| `--action-light`, `--action-dark`, `--action` | Rename to `--accent-light`, `--accent-dark`, `--accent`. |
| `brand` utilities and `--brand-*` | Keep a project-owned brand color, or compose `bg-text-1 text-inverted` for a neutral treatment. |
| Individual `--text-*-light/dark` and `--border-*-light/dark` seeds | Set `--ink-light/dark`, or override a derived token such as `--text-2` directly. |
| Individual `--surface-1-light/dark` through `--surface-4-light/dark` | Set `--surface-base-light/dark` and `--ink-light/dark`, or override a derived surface token. Surfaces now mix opaque colors instead of using transparent overlays. |
| `--on-*-light/dark`, `--focus-light/dark` | Override the public `--on-*` or `--focus` token directly; use `light-dark()` for theme-specific values. |

The default accent is now a calibrated `oklch` blue shared with `--focus`, with white foreground contrast across light and dark themes; `contrast-color()` derives foregrounds automatically for custom seeds where supported. Review customized themes in both color schemes after upgrading. `fade-y`, `*-subtle` state surfaces, and native form defaults are not available in v2.0.1.
