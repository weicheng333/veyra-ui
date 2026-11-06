# @veyra-ui/theme-flat-smoked-glass

Flat Smoked Glass V5 theme package.

## Exports

- `@veyra-ui/theme-flat-smoked-glass/css`: framework-agnostic CSS material and shape recipes.
- `@veyra-ui/theme-flat-smoked-glass/element-plus`: optional Element Plus visual adapter.
- `@veyra-ui/theme-flat-smoked-glass/tokens`: source JSON tokens.

## Usage

```ts
import '@veyra-ui/theme-flat-smoked-glass/css'
```

For Element Plus, install it separately and import its CSS first:

```ts
import 'element-plus/dist/index.css'
import '@veyra-ui/theme-flat-smoked-glass/css'
import '@veyra-ui/theme-flat-smoked-glass/element-plus'
```

This package does not bundle Element Plus. The peer dependency is optional because the native CSS entry works without Element Plus.

## V5 fidelity notes

- Flat dark surface; no convex highlight.
- Top-left and bottom-right edge lighting are light.
- Top-right and bottom-left edge lighting are dark.
- The lower-right surface glow remains small and subtle.
- The approved V5 material does not include `backdrop-filter`.

## Component specifications and schemas

- `@veyra-ui/theme-flat-smoked-glass/components/button` (and `input`, `select`, `card`, `list-item`, `drawer`): implemented component recipes with anatomy, variants, sizes, density, states, tokens, accessibility and examples.
- `@veyra-ui/theme-flat-smoked-glass/schema/theme`: JSON Schema for `tokens/theme.tokens.json`.
- `@veyra-ui/theme-flat-smoked-glass/schema/component`: JSON Schema for component specs.

The theme exposes `.dsg-control--compact|standard|comfortable` for height/padding/gap variants and static state classes (`.is-hover`, `.is-focus-visible`, `.is-pressed`, `.is-disabled`) for documentation matrices and tests. `.dsg-glass--loading`, `.dsg-glass--error`, `.dsg-state-empty` and `.dsg-skeleton-line` cover async/empty/error states.

See `docs/COMPONENT_QUALITY.md` at the repository root for the full Phase 2 report.
