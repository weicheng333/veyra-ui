# @ui-design-system/theme-flat-smoked-glass

Flat Smoked Glass V5 theme package.

## Exports

- `@ui-design-system/theme-flat-smoked-glass/css`: framework-agnostic CSS material and shape recipes.
- `@ui-design-system/theme-flat-smoked-glass/element-plus`: optional Element Plus visual adapter.
- `@ui-design-system/theme-flat-smoked-glass/tokens`: source JSON tokens.

## Usage

```ts
import '@ui-design-system/theme-flat-smoked-glass/css'
```

For Element Plus, install it separately and import its CSS first:

```ts
import 'element-plus/dist/index.css'
import '@ui-design-system/theme-flat-smoked-glass/css'
import '@ui-design-system/theme-flat-smoked-glass/element-plus'
```

This package does not bundle Element Plus. The peer dependency is optional because the native CSS entry works without Element Plus.

## V5 fidelity notes

- Flat dark surface; no convex highlight.
- Top-left and bottom-right edge lighting are light.
- Top-right and bottom-left edge lighting are dark.
- The lower-right surface glow remains small and subtle.
- The approved V5 material does not include `backdrop-filter`.
