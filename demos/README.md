# Demos

Canonical component patterns built with `tachyons.css` and `app.css`. Reference for Rails/ERB work and for AI assistants grepping the repo for working examples.

## Conventions

- One pattern per file. Filename is a component noun (`dropdown.html`, `modal.html`, …).
- Each file is self-contained with relative stylesheet paths (`../tachyons.css` and `../app.css`) and automatic light/dark theme support.
- Top-of-file comment names the platform primitives used, so searches for a given feature land on the canonical example.
- Prefer zero JS. When JS is unavoidable, inline it — no shared scripts.
- Use Tachyons Neo tokens (`var(--duration-fast)`, `var(--spacing-3)`, etc.) over hardcoded values where a token exists.

## Index

| Demo | Component | Platform features |
| --- | --- | --- |
| [app.html](app.html) | App shell | Semantic surfaces, scoped `data-theme`, subtle states, native switch, popover menu |
| [buttons.html](buttons.html) | Buttons | Primary, secondary, monochrome, subtle danger, ghost, disabled, sizes, and icon buttons |
| [form-field.html](form-field.html) | Form fields | Rails `form_with` markup, native switch, radios, hints, `focus-ring-box`, validation errors |
| [inputs.html](inputs.html) | Inputs | Complete native control showcase: `checkbox[switch]`, checkbox, radio, range, select, date, file, color |
| [dropdown.html](dropdown.html) | Dropdown | Zero-JS Popover API, CSS Anchor Positioning via `.anchor-bottom-start` and `.anchor-bottom-end`, `.fade-y`, `allow-discrete` |
| [modal.html](modal.html) | Modal dialog | Native `<dialog>`, `showModal()`, frosted `::backdrop`, `.fade-y`, `form method="dialog"` |
| [flash.html](flash.html) | Flash / toast | Dismissible status toasts with subtle state accents for Rails `flash.each` |
| [tooltip.html](tooltip.html) | Tooltip | Zero-JS `.hide-child`/`.child` reveal, `:focus-within`, inverted surface |
| [current-state.html](current-state.html) | Current state | `.current-*` navigation, segmented control, and keyboard-operable tabs driven by ARIA attributes |
| [table.html](table.html) | Table | Sticky header, tabular numerals, row actions, keyboard-scrollable container |
| [card.html](card.html) | Card | Editorial media card, clipped radius, subtle hover scale, hairline metadata |
| [shell.html](shell.html) | Minimal shell | Three-column responsive workspace shell using container queries and `app.css` surfaces |
