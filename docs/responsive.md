---
title: Responsive
section: Modules
summary: "Responsive suffixes use open-ended rem container queries, with the page as the default query container."
---

## Suffixes

| Suffix | Query | At 16px root |
| --- | --- | --- |
| `-s` | `@container (width >= 30rem)` | `480px` |
| `-m` | `@container (width >= 48rem)` | `768px` |
| `-l` | `@container (width >= 64rem)` | `1024px` |
| `-xl` | `@container (width >= 80rem)` | `1280px` |

All four steps are open-ended (`width >=`) and use `rem` rather than `em`. Unlike `@media`, an `em` unit inside `@container` resolves against the query container's own computed `font-size` — `rem` keeps every breakpoint anchored to the root `<html>` font size even when a `.root` component sets or inherits a smaller type size such as `f2`. (Overriding `html { font-size: ... }` scales the breakpoints proportionally.)

`-xl` (`80rem`) is meant primarily for page-level layouts and app shells; for individual components, reach for `.root` with `-s` or `-m` first.

```html
<div class="p4 p5-m p6-l">
  Padding increases at medium, then again at large.
</div>
```

## Responsive Families

Layout, spacing, sizing, border, shadow, opacity, and typography utilities have responsive forms. Append the suffix to the class name: `db-l`, `p5-s`, `cols-3-m`, `cols-4-xl`.

| Family | Examples |
| --- | --- |
| Aspect ratio and media | `aspect-ratio-16x9-l`, `object-cover-s`, `bg-center-m` |
| Border, outline, and radius | `ba-l`, `bw2-s`, `br3-m`, `b--dashed-l`, `outline-0-s` |
| Display and flex | `dn-s`, `flex-l`, `items-center-m`, `justify-between-xl` |
| Grid and gap | `grid-l`, `cols-4-xl`, `col-2-m`, `g4-s`, `gc5-l` |
| Width and height | `w-50-l`, `mw7-s`, `dvh-100-m`, `min-w-0-l` |
| Position and overflow | `absolute-l`, `sticky-s`, `inset-0-m`, `overflow-auto-m` |
| Spacing and negative margin | `p5-l`, `mt6-m`, `nx4-s`, `nx0-m` |
| Shadow, opacity, and rotate | `shadow-3-m`, `o7-s`, `rotate-90-l` |
| Type and visibility | `f6-m`, `lh-copy-l`, `tc-s`, `nowrap-l`, `clip-s` |

Color, hover/focus effects, z-index, debug helpers, and semantic UI utilities (`surface-*`, `text-*`, `accent`, `current-*`, etc.) are base-only. They do not have `-s`, `-m`, `-l`, or `-xl` variants.

## Page-Level Behavior

The reset makes `html` an inline-size container, so responsive utilities work at the page level without extra markup:

```css
html {
  container-type: inline-size;
}
```

## Component-Local Behavior

Add `root` (or `container-inline` / `container-size`) to any component that should query its own width instead of the page. Give a container its width from its surrounding layout or a width utility — inline-size containment excludes its children from intrinsic width calculations.

```html
<article class="root ba b--shade-1">
  <div class="grid cols-1 cols-2-m g4">
    <h2 class="m0">Local layout</h2>
    <p class="m0">This switches when the article is at least 48rem wide.</p>
  </div>
</article>
```

## Cascade Rule of Thumb

All base utilities come first, followed by `-s`, `-m`, `-l`, then `-xl` at the end of `@layer utilities`. With equal specificity, a later breakpoint overrides an earlier one even across utility families (such as `gc5 g0-m` or `nx4 mx0-m`).

```html
<div class="w-100 w-50-m w-third-l w-25-xl">
  Full width by default, half from 48rem, a third from 64rem, a quarter from 80rem.
</div>
```
