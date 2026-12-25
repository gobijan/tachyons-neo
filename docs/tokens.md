---
title: Tokens
section: Tokens
summary: "Every spacing, size, type, radius, opacity, motion, and OKLCH color value lives in @layer tokens so custom CSS shares the exact same scale."
---

## Scale Tokens

These custom properties live in `src/_variables.css` inside `@layer tokens`. For all 26 OKLCH color scales (`--gray-0` through `--steel-11`, plus `--tint-*` and `--shade-*`), see [Color]({{ '/docs/color/' | relative_url }}).

{% for group in site.data.token_groups %}
### {{ group.name }}

| Token | Value |
| --- | --- |
{% for token in group.tokens -%}
| `{{ token[0] }}` | `{{ token[1] }}` |
{% endfor %}
{% endfor %}

## Use Tokens In Project CSS

```css
.card {
  border-radius: var(--border-radius-3);
  color: var(--gray-1);
  padding: var(--spacing-4);
}
```

Tokens live in `@layer tokens`, and custom properties resolve everywhere. Redefine any token in your own unlayered `:root` (or on a subtree) to override it:

```css
:root {
  --font-sans: "Inter", system-ui, sans-serif;
  --blue-5: oklch(0.5 0.24 258);
}
```

Optional hook aliases (`--border-width`, `--border-radius`, `--border-color`, `--size`, `--shadow-1`..`--shadow-8`) and shadow primitives (`--shadow-color`, `--shadow-opacity`) resolve on the element where the utility applies, so inherited subtree overrides and single-element overrides both work without redeclaring dependent utilities. `--shadow-color` accepts any CSS color (e.g. `var(--blue-5)`) via OKLCH relative color syntax.

## Cascade Layers

The layer order is fixed:

```css
@layer reset, tokens, utilities, app, debug;
```

Reset rules lose to utilities, utilities lose to optional `app.css`, app helpers lose to debug helpers, and unlayered project CSS wins over every layer.
