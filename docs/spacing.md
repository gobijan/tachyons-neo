---
title: Spacing
section: Modules
summary: "Padding, margin, negative margin, and gap share one 10-step rem scale from 0 to 32rem."
---

## Scale

The spacing scale is exposed as `:root` custom properties in `rem` and reused by padding, margin, negative margin, and gap.

| Step | Token | Value | At 16px root |
| --- | --- | --- | --- |
| 0 | `--spacing-0` | `0` | `0` |
| 1 | `--spacing-1` | `0.125rem` | `2px` |
| 2 | `--spacing-2` | `0.25rem` | `4px` |
| 3 | `--spacing-3` | `0.5rem` | `8px` |
| 4 | `--spacing-4` | `1rem` | `16px` |
| 5 | `--spacing-5` | `2rem` | `32px` |
| 6 | `--spacing-6` | `4rem` | `64px` |
| 7 | `--spacing-7` | `8rem` | `128px` |
| 8 | `--spacing-8` | `16rem` | `256px` |
| 9 | `--spacing-9` | `32rem` | `512px` |

## Padding

| Pattern | Meaning |
| --- | --- |
| `p0` through `p9` | all sides |
| `px0` through `px9` | horizontal (`padding-inline`) |
| `py0` through `py9` | vertical (`padding-block`) |
| `pt0` through `pt9` | top |
| `pr0` through `pr9` | right |
| `pb0` through `pb9` | bottom |
| `pl0` through `pl9` | left |

All padding utilities have `-s`, `-m`, `-l`, and `-xl` variants. Cascade order is all-sides (`p*`) → axes (`px*`/`py*`) → individual sides (`pt*`/`pr*`/`pb*`/`pl*`), so `p4 px5` and `px4 pl2` both override predictably. Axis classes (`px*`, `py*`, `mx*`, `my*`, `nx*`, `ny*`) use logical `inline`/`block` properties and follow `writing-mode` (such as `sideways-lr`).

```html
<section class="px4 px5-s py5 py6-l">
  Responsive page padding
</section>
```

## Margin

| Pattern | Meaning |
| --- | --- |
| `m0` through `m9` | all sides |
| `mx0` through `mx9` | horizontal (`margin-inline`) |
| `my0` through `my9` | vertical (`margin-block`) |
| `mt0` through `mt9` | top |
| `mr0` through `mr9` | right |
| `mb0` through `mb9` | bottom |
| `ml0` through `ml9` | left |
| `center`, `ml-auto`, `mr-auto`, `mt-auto`, `mb-auto` | auto margins |

All margin and auto-margin utilities have `-s`, `-m`, `-l`, and `-xl` variants.

## Negative Margin

Negative margin mirrors the full `0` through `9` scale, including `0` for responsive resets (`nx4 nx0-m`).

| Pattern | Meaning |
| --- | --- |
| `na0` through `na9` | all sides |
| `nx0` through `nx9` | horizontal (`margin-inline`) |
| `ny0` through `ny9` | vertical (`margin-block`) |
| `nt0` through `nt9` | top |
| `nr0` through `nr9` | right |
| `nb0` through `nb9` | bottom |
| `nl0` through `nl9` | left |

Negative margin utilities have `-s`, `-m`, `-l`, and `-xl` variants.

## Gap

Gap utilities cover both axes (`g*`), columns (`gc*`), and rows (`gr*`) across steps `0` through `9`.

| Pattern | Output |
| --- | --- |
| `g0` through `g9` | `gap: var(--spacing-N)` |
| `gc0` through `gc9` | `column-gap: var(--spacing-N)` |
| `gr0` through `gr9` | `row-gap: var(--spacing-N)` |

```html
<div class="grid cols-1 cols-3-l g4 g5-l">
  <article>One</article>
  <article>Two</article>
  <article>Three</article>
</div>
```

## Position Offsets

Offset utilities use `--size` (defaulting to `--size-1` = `1rem`) for one- and two-step offsets, plus `inset-0`.

| Class | Value |
| --- | --- |
| `top-0`, `right-0`, `bottom-0`, `left-0`, `inset-0` | `0` |
| `top-1`, `right-1`, `bottom-1`, `left-1` | `1rem` |
| `top-2`, `right-2`, `bottom-2`, `left-2` | `2rem` |
| `top--1`, `right--1`, `bottom--1`, `left--1` | `-1rem` |
| `top--2`, `right--2`, `bottom--2`, `left--2` | `-2rem` |

```html
<div class="relative">
  <button class="absolute top-1 right-1">Close</button>
</div>
```
