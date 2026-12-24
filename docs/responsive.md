---
title: Responsive
section: Modules
summary: "Responsive suffixes use container queries in Neo, with the page as the default query container."
---

## Suffixes

| Suffix | Query | At 16px root |
| --- | --- | --- |
| `-ns` | `@container (width >= 30rem)` | `480px` |
| `-m` | `@container (width >= 48rem)` | `768px` |
| `-l` | `@container (width >= 64rem)` | `1024px` |
| `-xl` | `@container (width >= 80rem)` | `1280px` |

All four steps are open-ended (`width >=`) and use `rem` rather than `em`. Unlike `@media`, an `em` unit inside `@container` resolves against the query container's own computed `font-size` — `rem` keeps every breakpoint anchored to the root `<html>` font size even when a `.root` component sets or inherits a smaller type size such as `f6`. (Overriding `html { font-size: ... }` scales the breakpoints proportionally with `rem`.)

`-xl` (`80rem`) is meant primarily for page-level layouts and app shells; for individual components, reach for `.root` with `-ns` or `-m` first.

Unlike original Tachyons' bounded medium range, Neo's `-m` has no upper bound. A medium utility continues at large and extra-large sizes unless a later `-l` or `-xl` utility overrides it.

```html
<div class="pa3 pa5-m pa6-l">
  Padding increases at medium, then again at large.
</div>
```

## Responsive Families

Layout, spacing, and type utilities have responsive forms. Add the suffix to the class name: `db-l`, `pa4-ns`, `gtc3-m`, `gtc4-xl`.

| Family | Examples |
| --- | --- |
| Aspect ratio and media | `aspect-ratio--16x9-l`, `object-cover-ns`, `bg-center-m` |
| Border and radius | `ba-l`, `bw2-ns`, `br3-m`, `b--dashed-l` |
| Display and flex | `dn-ns`, `flex-l`, `items-center-m`, `justify-between-xl` |
| Grid and gap | `grid-l`, `gtc4-xl`, `csp2-m`, `g3-ns` |
| Width and height | `w-50-l`, `mw7-ns`, `dvh-100-m`, `min-w-0-l` |
| Position and overflow | `absolute-l`, `sticky-ns`, `overflow-auto-m` |
| Spacing | `pa4-l`, `mt5-m`, `nl3-ns`, `pa6-xl` |
| Type | `f2-m`, `lh-copy-l`, `tc-ns`, `nowrap-l` |

Color, hover/focus effects, debug helpers, and semantic `app.css` utilities are base-only. They do not have `-ns`, `-m`, `-l`, or `-xl` variants. For a responsive color change, write a project rule inside a container query.

## Page-Level Behavior

The reset makes `html` an inline-size container. That means responsive utilities work at the page level without extra markup.

```css
html {
  container-type: inline-size;
}
```

## Component-Local Behavior

Add `root` to any component that should query its own width instead of the page.

```html
<article class="root ba b--black-10">
  <div class="grid-l gtc2-l g3">
    <h2 class="ma0">Local layout</h2>
    <p class="ma0">This switches when the article is wide enough.</p>
  </div>
</article>
```

This is the core Neo difference: a responsive component can live inside a sidebar, modal, split pane, or dashboard card and react to its own available space.

## Cascade Rule of Thumb

Responsive variants appear in `-ns`, `-m`, `-l`, then `-xl` order. Later variants win when they set the same property at the same container size.

```html
<div class="w-100 w-50-m w-third-l w-25-xl">
  Full width by default, half from 48rem, a third from 64rem, a quarter from 80rem.
</div>
```
