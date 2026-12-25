---
title: Color
section: Modules
summary: "26 native OKLCH/P3 color families with WCAG 4.5:1 contrast steps, 12 curated utility families in core, and alpha tints/shades."
---

## OKLCH Architecture

Tachyons Neo v5 generates **26 native OKLCH color families** (12 steps each, from `0` dark to `11` light) from `src/palette.json`. Every family passes WCAG 4.5:1 contrast in both sRGB and Display P3 gamut mapping:

- **Steps `0`–`5`:** pair with `white` text (`>= 4.5:1`).
- **Steps `6`–`11`:** pair with `black` text (`>= 4.5:1`).

All 26 families are emitted as `:root` tokens (`--blue-5`, `--taupe-8`, `--steel-4`, etc.) inside `@layer tokens`, so custom CSS and semantic theme seeds can reference any family. To keep the core stylesheet lean, **12 curated families** plus `tint-0..11` and `shade-0..11` ship as utility classes (`color`, `bg-*`, `hover-*`, `hover-bg-*`, where `hover-*` also matches `:focus-visible`).

For product UI with automatic light/dark theming, prefer the semantic utilities in [Themes & UI]({{ '/docs/app-css/' | relative_url }}).

```html
<p class="blue-5">Foreground</p>
<p class="bg-blue-10 black">Light tinted surface</p>
<p class="ba b--color" style="--border-color: var(--steel-6)">Border via token hook</p>
```

| Form | Example |
| --- | --- |
| foreground | `blue-5`, `gray-1`, `shade-7`, `black`, `white` |
| background | `bg-blue-10`, `bg-stone-11`, `bg-tint-2`, `bg-transparent` |
| hover + focus-visible | `hover-blue-4`, `hover-bg-gray-10`, `hover-white` |
| borders | `b--color` (uses `--border-color`), `b--light`, `b--dark`, `b--shade-1`..`3`, `b--tint-1`..`3`, `b--transparent`, `b--current` |

## Curated Utility Families (12)

These 12 families ship with `.name-0..11`, `.bg-name-0..11`, `.hover-name-0..11`, and `.hover-bg-name-0..11`.

{% for family in site.data.palette.families %}{% if family.utility %}
### {{ family.name }}

<div class="grid cols-2 cols-4-s cols-6-m g2 mb4">
{% for color in family.steps %}
  <div class="ba b--border-1 bg-surface-1 br1 overflow-hidden">
    <div class="swatch flex items-end p2 {{ color.text }} bg-{{ color.name }}">
      <code class="swatch-label">{{ color.step }}</code>
    </div>
    <div class="p2 f1 lh-copy">
      <div class="truncate"><code>{{ color.name }}</code></div>
    </div>
  </div>
{% endfor %}
</div>
{% endif %}{% endfor %}

## Extended Token Families (14)

These 14 additional OKLCH families are included as `:root` tokens (`--name-0` through `--name-11`) for custom CSS and semantic theme seeds. Add any family name to `utilityFamilies` in `src/palette.json` and run `npm run build` to include its utility classes in a custom bundle.

{% for family in site.data.palette.families %}{% unless family.utility %}
### {{ family.name }}

<div class="grid cols-4 cols-6-s cols-12-m g2 mb4">
{% for color in family.steps %}
  <div class="ba b--border-1 br1 overflow-hidden">
    <div class="p2 {{ color.text }} f1 code tc" style="background: var({{ color.token }})">{{ color.step }}</div>
  </div>
{% endfor %}
</div>
{% endunless %}{% endfor %}

## Alpha Tints & Shades

Twelve white-alpha tints (`tint-0`..`tint-11`) and twelve black-alpha shades (`shade-0`..`shade-11`) cover subtle dividers, overlays, and hairline borders:

```html
<div class="bt b--shade-1 bg-tint-1 p4">
  Quiet overlay
</div>
```
