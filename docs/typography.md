---
title: Typography
section: Modules
summary: "Ascending rem type scale, zero-webfont system stacks, ch measures, leading, tracking, transforms, and display treatments."
---

## Type Scale

An ascending 12-step `rem` scale from `f1` (`0.75rem`) to `f12` (`16rem`), respecting browser font preferences.

| Class | Token | Value | At 16px root |
| --- | --- | --- | --- |
| `f1` | `--font-size-1` | `0.75rem` | `12px` |
| `f2` | `--font-size-2` | `0.875rem` | `14px` |
| `f3` | `--font-size-3` | `1rem` | `16px` |
| `f4` | `--font-size-4` | `1.25rem` | `20px` |
| `f5` | `--font-size-5` | `1.5rem` | `24px` |
| `f6` | `--font-size-6` | `2rem` | `32px` |
| `f7` | `--font-size-7` | `3rem` | `48px` |
| `f8` | `--font-size-8` | `4rem` | `64px` |
| `f9` | `--font-size-9` | `6rem` | `96px` |
| `f10` | `--font-size-10` | `8rem` | `128px` |
| `f11` | `--font-size-11` | `12rem` | `192px` |
| `f12` | `--font-size-12` | `16rem` | `256px` |

```html
<h1 class="f7 f8-m f9-l lh-headline ttu fw9">
  Tachyons <span class="stroke">Neo</span>
</h1>
```

## Families

| Class | Token | Purpose |
| --- | --- | --- |
| `sans-serif` | `--font-sans` | system UI sans stack |
| `serif` | `--font-serif` | system UI serif stack |
| `code` | `--font-mono` | system UI monospace stack |

Override `--font-sans`, `--font-serif`, or `--font-mono` in unlayered `:root` when a project uses custom or web fonts.

## Measure and Leading

| Class | Output |
| --- | --- |
| `measure-narrow` | `max-width: 45ch` |
| `measure` | `max-width: 66ch` |
| `measure-wide` | `max-width: 80ch` |
| `lh-headline` | `0.85` (tight display leading) |
| `lh-solid` | `1` |
| `lh-title` | `1.25` |
| `lh-copy` | `1.5` |

## Weight, Style, and Transform

| Group | Classes |
| --- | --- |
| Weight | `normal`, `b`, `fw1` through `fw9` |
| Style | `i`, `fs-normal` |
| Decoration | `underline`, `no-underline`, `strike`, `underline-hover` |
| Transform | `ttc`, `ttl`, `ttu`, `ttn` |
| Tracking | `tracked`, `tracked-tight`, `tracked-mega` |
| Special | `small-caps`, `tnum`, `truncate`, `indent`, `stroke`, `sideways-lr`, `horizontal-tb` |

## Alignment, Whitespace, and Vertical Align

| Group | Classes |
| --- | --- |
| Text align | `tl`, `tr`, `tc`, `tj` |
| Whitespace | `ws-normal`, `nowrap`, `pre` |
| Word break | `word-normal`, `word-wrap`, `word-nowrap` |
| Vertical align | `v-base`, `v-mid`, `v-top`, `v-btm` |
| Screen-reader only | `clip` (`-s`, `-m`, `-l`, `-xl`) via `clip-path: inset(50%)` |

`pre` preserves whitespace and enables `overflow: auto`. Its `-s`, `-m`, `-l`, and `-xl` variants apply both behaviors at the matching container width.

## Lists, Links, and Nested Copy

| Group | Classes |
| --- | --- |
| Lists | `list`, `list-inside` |
| Links | `link`, `underline-hover`, `nested-links` |
| Nested leading | `nested-copy-line-height`, `nested-headline-line-height` |
| Nested lists | `nested-list-reset` |
| Nested paragraphs | `nested-copy-indent`, `nested-copy-separator` |
| Nested media | `nested-img` |
