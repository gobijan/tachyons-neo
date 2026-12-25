---
title: Layout and Grid
section: Modules
summary: "Display, flexbox, a 12-column shrink-safe CSS Grid system with subgrid, sizing, borders, shadows, and interaction helpers."
---

## Display

| Class | Output |
| --- | --- |
| `dn` | `display: none` |
| `di` | `display: inline` |
| `db` | `display: block` |
| `dib` | `display: inline-block` |
| `flex` | `display: flex` |
| `inline-flex` | `display: inline-flex` |
| `grid` | `display: grid` |
| `inline-grid` | `display: inline-grid` |
| `grid-lanes` | experimental `display: grid-lanes`, with `display: grid` fallback |
| `inline-grid-lanes` | experimental `display: inline-grid-lanes`, with `display: inline-grid` fallback |

## Flex

| Group | Classes |
| --- | --- |
| Direction | `flex-column`, `flex-row`, `flex-column-reverse`, `flex-row-reverse` |
| Wrapping | `flex-wrap`, `flex-nowrap`, `flex-wrap-reverse` |
| Flex item | `flex-auto`, `flex-none`, `flex-grow-0`, `flex-grow-1`, `flex-shrink-0`, `flex-shrink-1` |
| Alignment | `items-start`, `items-end`, `items-center`, `items-baseline`, `items-stretch` |
| Self alignment | `self-start`, `self-end`, `self-center`, `self-baseline`, `self-stretch`, `justify-self-auto`, `justify-self-start`, `justify-self-end`, `justify-self-center`, `justify-self-stretch` |
| Justify | `justify-start`, `justify-end`, `justify-center`, `justify-between`, `justify-around`, `justify-evenly` |
| Content | `content-start`, `content-end`, `content-center`, `content-between`, `content-around`, `content-stretch` |
| Order | `order-0` through `order-8`, `order-last` |

```html
<header class="flex justify-between items-baseline g4">
  <strong>Tachyons Neo</strong>
  <nav class="flex g4">...</nav>
</header>
```

## Grid

A 12-column, shrink-safe CSS Grid layer with responsive auto-fill tracks, explicit start/end placement, row spans, and `subgrid`.

`grid-lanes` is an experimental enhancement that falls back to regular `grid` where unsupported.

| Class | Output |
| --- | --- |
| `cols-1` through `cols-12` | `repeat(n, minmax(0, 1fr))` |
| `cols-min-128`, `cols-min-192`, `cols-min-240`, `cols-min-256`, `cols-min-320`, `cols-min-480` | `repeat(auto-fill, minmax(min(..., 100%), 1fr))` |
| `subgrid`, `cols-none` | `grid-template-columns: subgrid` / `none` |
| `col-1` through `col-12`, `col-full`, `col-auto` | column spans (`span n / span n`, `1 / -1`, `auto`) |
| `start-1` through `start-12`, `end-1` through `end-13` | explicit column lines |
| `row-1` through `row-6`, `row-auto` | row spans |
| `flow-row`, `flow-column`, `flow-dense` | `grid-auto-flow` |
| `g0`–`g9`, `gc0`–`gc9`, `gr0`–`gr9` | gap, column gap, row gap |

```html
<div class="grid cols-1 cols-4-l g4">
  <aside class="col-1-l">Filters</aside>
  <main class="col-3-l min-w-0">Results</main>
</div>
```

## Tables

| Class | Output |
| --- | --- |
| `collapse` | `border-collapse: collapse; border-spacing: 0` |

Use a native `<table>`. For a sticky header, put `sticky top-0 z-1` and an opaque background on each `th`, and give the scroll container a `max-height`: `overflow-auto` makes it the box the header sticks to. Add a `scroll-padding-top` of at least the header height so focused links do not scroll behind it. Set `border-spacing: 0` in project CSS instead of `collapse`, because collapsed borders scroll away from sticky cells.

```html
<div class="overflow-auto focus-ring" style="max-height: 22rem; scroll-padding-top: 2.5rem" role="region" aria-label="Orders" tabindex="0">
  <table class="w-100 nowrap" style="border-spacing: 0">
    <thead>
      <tr><th scope="col" class="sticky top-0 z-1 bg-gray-10 tl p3 bb b--shade-1">Total</th></tr>
    </thead>
    <tbody>
      <tr><td class="tnum p3 bb b--shade-1">1,310.00</td></tr>
    </tbody>
  </table>
</div>
```

See the [table demo]({{ '/demos/table.html' | relative_url }}).

## Aspect Ratio and Media

| Group | Classes |
| --- | --- |
| Aspect ratio | `aspect-ratio`, `aspect-ratio-16x9`, `aspect-ratio-9x16`, `aspect-ratio-4x3`, `aspect-ratio-3x4`, `aspect-ratio-6x4`, `aspect-ratio-4x5`, `aspect-ratio-4x6`, `aspect-ratio-8x5`, `aspect-ratio-5x8`, `aspect-ratio-7x5`, `aspect-ratio-5x7`, `aspect-ratio-1x1`, `aspect-ratio-square` |
| Background size | `cover`, `contain` |
| Object fit | `object-cover`, `object-contain` |
| Background position | `bg-center`, `bg-top`, `bg-right`, `bg-bottom`, `bg-left` |

```html
<img class="aspect-ratio-4x5 object-cover w-100" src="/photo.jpg" alt="">
```

## Width and Height

Use percentages for fluid layout, `--size-*` steps for fixed elements (`w6` = `16rem` = `256px`), and `dvh-*` for full-height page shells.

| Pattern | Meaning |
| --- | --- |
| `w0` through `w8`, `h0` through `h8` | `0`, `1`, `2`, `3`, `4`, `8`, `16`, `32`, `64rem` |
| `w-10` through `w-100`, `w-third`, `w-two-thirds`, `w-auto` | percentage and keyword widths |
| `mw1` through `mw9`, `mw-100`, `mw-none` | max widths (`1` through `96rem`) |
| `h-25`, `h-50`, `h-75`, `h-100`, `min-h-100`, `h-auto`, `h-inherit` | percentage and keyword heights |
| `dvh-25`, `dvh-50`, `dvh-75`, `dvh-100`, `min-dvh-100` | dynamic viewport heights |
| `vh-25`, `vh-50`, `vh-75`, `vh-100`, `min-vh-100` | viewport heights |
| `min-w-0`, `min-h-0` | allow flex/grid children to shrink |

## Overflow and Position

| Group | Classes |
| --- | --- |
| Overflow | `overflow-visible`, `overflow-hidden`, `overflow-scroll`, `overflow-auto` (plus `overflow-x-*`, `overflow-y-*`) |
| Position | `static`, `relative`, `absolute`, `fixed`, `sticky` |
| Fill | `inset-0` |

## Border, Outline, Radius, and Shadow

| Group | Classes |
| --- | --- |
| Border sides | `ba`, `bt`, `br`, `bb`, `bl`, `bn` |
| Border width | `bw`, `bw0` through `bw5` (`0`, `1px`, `2px`, `4px`, `8px`, `16px`), `bt-0`, `br-0`, `bb-0`, `bl-0` |
| Border style | `b--solid`, `b--dotted`, `b--dashed`, `b--none` |
| Outlines | `outline`, `outline-transparent`, `outline-0` |
| Radius | `br0` through `br10` (`0`..`4rem`), `br-pill`, `br-100`, `br-primary`, `br--top`, `br--right`, `br--bottom`, `br--left` |
| Shadow | `shadow`, `shadow-1` through `shadow-8`, `shadow-hover`, `shadow-border-1` through `shadow-border-3` |

Shadows use OKLCH relative color syntax (`oklch(from var(--shadow-color) l c h / ...)`), so `--shadow-color` accepts any CSS color (such as `var(--blue-5)` or `oklch(...)`) on `:root`, a subtree, or an individual element.

## Transforms, Opacity, and Z-Index

| Group | Classes |
| --- | --- |
| Opacity | `o0` (`0`) through `o12` (`1`), responsive |
| Rotate | `rotate-45`, `rotate-90`, `rotate-135`, `rotate-180`, `rotate-225`, `rotate-270`, `rotate-315` |
| Z-index | `z-0` through `z-5`, `z-999`, `z-9999`, `z-max`, `z-inherit`, `z-initial`, `z-unset` |

## Helpers

| Class | Output |
| --- | --- |
| `button-reset` | resets button `appearance`, `background`, `border`, `color`, and `padding` in `@layer reset` |
| `input-reset` | `appearance: none` in `@layer reset` |
| `dim`, `active-dim`, `glow` | hover/focus and active opacity feedback |
| `grow-small`, `grow`, `grow-large` | hover/focus scale motion (disabled in reduced motion) |
| `hide-child` + `child` | reveal child on hover, focus-within, or active |
| `trans-all`, `trans-bg`, `trans-color` | token-timed transitions |
| `invert`, `blur` | invert filter and 24px backdrop blur |
| `pointer`, `not-allowed`, `select-none`, `pe-none`, `pe-auto`, `resize-none`, `list-inside` | interaction and cursor helpers |
