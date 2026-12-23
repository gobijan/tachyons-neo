---
layout: doc
title: Demos
section: Patterns
summary: "Self-contained HTML patterns built with Tachyons Neo and app.css. Every demo works across light and dark themes with minimal or zero JavaScript."
permalink: /demos/
---

## Live Controls Preview

Every control below uses bare HTML with `app.css` defaults—customize any property with utility classes when needed.

<div class="ba b--border-1 bg-surface-1 br3 pa3 pa4-ns flex flex-column g3 mb4">
  <div class="grid gtc1 gtc2-ns g3">
    <input type="text" value="Tachyons Neo" aria-label="Sample text input" class="w-100">
    <select aria-label="Sample select" class="w-100">
      <option selected>Automatic theme</option>
      <option>Light</option>
      <option>Dark</option>
    </select>
  </div>

  <div class="bt b--border-1 pt3 flex flex-wrap items-center justify-between g3">
    <label class="flex items-center g2 pointer f6 text-1 select-none">
      <input type="checkbox" switch checked>
      <span>Native switch</span>
    </label>
    <label class="flex items-center g2 pointer f6 text-1 select-none">
      <input type="checkbox" checked>
      <span>Checkbox</span>
    </label>
    <label class="flex items-center g2 pointer f6 text-1 select-none">
      <input type="radio" name="demo-preview-radio" checked>
      <span>Radio</span>
    </label>
    <input type="range" min="0" max="100" value="65" aria-label="Preview slider" class="w4">
  </div>

  <div class="bt b--border-1 pt3 flex flex-wrap items-center g2">
    <button type="submit">Default submit</button>
    <button type="button" class="bg-accent on-accent bn">Accent override</button>
    <button type="button">Secondary</button>
    <button type="button" class="bg-danger-subtle danger b--danger-subtle hover-b--danger">Delete</button>
    <button type="button" disabled>Disabled</button>
  </div>
</div>

## Standalone HTML Patterns

Open any pattern below to inspect its self-contained source.

<div class="grid gtc1 gtc2-ns g3">
{% for demo in site.data.demos %}
  <a href="{{ demo.url | relative_url }}" class="doc-card db link text-1 bg-surface-1 hover-bg-surface-2 ba b--border-1 pa3 focus-ring">
    <h2 class="fw6">{{ demo.title }}</h2>
    <p class="text-2">{{ demo.features }}</p>
    <p class="code f7 text-3 mt2">{{ demo.url }}</p>
  </a>
{% endfor %}
</div>

## Conventions

- One pattern per file, plain HTML with relative stylesheet paths (`../tachyons.css` and `../app.css`).
- Automatic light and dark theme support via `app.css` semantic tokens.
- Prefer zero JavaScript; when interaction requires JS (such as `showModal()`), keep it inline.
- Use Tachyons Neo tokens (`var(--spacing-3)`, `var(--duration-fast)`) over hardcoded values.
