# Dark Minimal Glass

Dark Minimal Glass uses Dark Minimalism, selective Glassmorphism and Soft Depth. Flat Glass V5 is the legacy name. Read the design languages and Material Application Policy from the existing `@veyra-ui/theme-flat-glass/tokens` export.

Import `@veyra-ui/theme-flat-glass/coverage` for the generated `appearanceCapabilities` matrix. It records the scopes, defaults, recipe evidence and implementation and validation status for the Element Plus catalog and Native CSS previews.

Flat Glass V5 theme package — the framework-agnostic material, component recipes, an optional Element Plus adapter, and three peer color palettes (Smoked / Rose / Polar Lavender).

## Exports

- `@veyra-ui/theme-flat-glass/css`: framework-agnostic CSS material and shape recipes.
- `@veyra-ui/theme-flat-glass/components`: optional Element Plus visual adapter.
- `@veyra-ui/theme-flat-glass/capabilities` & `@veyra-ui/theme-flat-glass/capabilities/css`: tree-shaken bundled interaction & motion functions (`attachThemeMagnetic`, `attachThemePointerGlow`, `applyThemeScanLight`, `applyThemeLaserGlow`) preconfigured with Flat Glass presets.
- `@veyra-ui/theme-flat-glass/css/palettes/*.css`: the optional color palettes (`rose`, `polar-lavender`, plus the shared `smoked` reset scope).
- `@veyra-ui/theme-flat-glass/tokens`: source JSON tokens for the V5 material.
- `@veyra-ui/theme-flat-glass/tokens/palettes/*.json`: design-intent tokens for color palettes.
- `@veyra-ui/theme-flat-glass/schema/palette`: JSON Schema for color palette tokens.
- `@veyra-ui/theme-flat-glass/metadata`: theme, component, and integration metadata.
- `@veyra-ui/theme-flat-glass/rules/proposal-1` and `@veyra-ui/theme-flat-glass/rules/proposal-2`: versioned composition rules.
- `@veyra-ui/theme-flat-glass/validator`: offline Node.js ESM composition validator.
- `@veyra-ui/theme-flat-glass/validator/release`: validator version, compatible theme and rule versions, and SHA-256 of the executable in the package.

## Composition validator

The validator entry runs in Node.js 20 or later. A packed theme includes the validator, schemas, and rules it needs for offline checks. It uses the same approved composition input and output contracts as the Design System.

```js
import { getCompositionRules, validateComposition } from '@veyra-ui/theme-flat-glass/validator'

const themeVersion = 'flat-glass@0.3.1'
const { ruleVersion } = getCompositionRules(themeVersion)
const result = validateComposition({
  themeVersion,
  ruleVersion,
  nodes: [{
    id: 'panel',
    role: 'object',
    material: 'glass',
    state: 'default',
    themeVersion,
    adapter: 'native-css',
    mountContext: 'inline',
  }],
})

console.log(result.validatorVersion, result.valid, result.diagnostics)
```

Keep the returned validator version with the theme and ruleset versions when saving validation results. Pass `proposal-1` explicitly to replay its historical rules. Unsupported theme or ruleset versions produce an `unsupported_version` error. Local workspace checkouts can build the same artifact with `node scripts/build-validator-release.mjs` from the repository root.

## Usage

```ts
import '@veyra-ui/theme-flat-glass/css'
```

For Element Plus, install it separately and import its CSS first:

```ts
import 'element-plus/dist/index.css'
import '@veyra-ui/theme-flat-glass/css'
import '@veyra-ui/theme-flat-glass/components'
```

This package does not bundle Element Plus. The peer dependency is optional because the native CSS entry works without Element Plus.

The Element Plus adapter applies the full glass material to standalone Card, Dialog, Drawer, MessageBox and Tour surfaces. Nested cards and secondary actions use quieter surfaces. Primary buttons use a solid accent, and Message, Notification and themed poppers use an opaque surface with a restrained shadow.

## V5 fidelity notes

- Flat dark surface; no convex highlight.
- Top-left and bottom-right edge lighting are light.
- Top-right and bottom-left edge lighting are dark.
- The lower-right surface glow remains small and subtle.
- The approved V5 material does not include `backdrop-filter`.

## Class model

The theme CSS is layered, so you can pick the level of control you need.

- **Material — `.fg-glass`**: the seven-layer smoked-glass surface, inner rim, shadow and text color. A bare element with width/height is enough:
  ```html
  <div class="fg-glass" style="width: 240px; height: 120px"></div>
  ```
- **Shape — `.fg-glass--compact|standard|card|panel|pill`**: changes only the corner radius.
- **Single-class recipes** (material + shape + layout + interaction in one class):
  ```html
  <button class="fg-button">Connect</button>
  <article class="fg-card">…</article>
  <div class="fg-list-item">…</div>
  <section class="fg-panel">…</section>
  ```
- **Density — `.fg-control--compact|standard|comfortable`**: height/padding/gap/font-size; works with `.fg-button` and `.fg-list-item`.
- **States**: `.fg-glass--interactive` (hover/active/focus/disabled), static `.is-hover` / `.is-pressed` / `.is-focus-visible` / `.is-disabled`, `.fg-glass--loading`, `.fg-glass--error`, `.fg-skeleton-line`.
- **Content surface — `.fg-surface`**: the quiet, page-level layer. It shares the same palette as the Smoked Glass components but drops the diagonal edge lighting, inner rim and shadows, so it can sit behind controls without competing with them.
  ```html
  <div class="fg-surface fg-surface--spec">
    <strong>Spec title</strong>
    <p>Supporting copy</p>
  </div>
  <div class="fg-surface fg-surface--note">…</div>
  ```
- **Navigation & switching** — `.fg-segmented` + `.fg-segmented-item` (mutually exclusive options; mark the active one with `aria-selected="true"`), and `.fg-sidebar` (`.fg-sidebar-head`, `.fg-sidebar-title`, `.fg-sidebar-nav`, `.fg-sidebar-label`, `.fg-sidebar-link.is-active`). Both repaint from `--fg-*` hooks, so every palette keeps them legible.
- **Layout & page rhythm**. Choose from `.fg-container`, `.fg-page`, `.fg-section`, `.fg-stack`, `.fg-row`, and the `.fg-grid--*` variants according to the page's content. Typography and summary helpers include `.fg-page-title`, `.fg-section-title`, `.fg-lead`, and `.fg-stat-row`. Palette switching keeps the same layout. Apply glass to independent objects and keep layout wrappers free of material. See `docs/specs/THEME_EXTENSION.md` in the repository for material layering and composition validation rules.
- **Credit card — `.fg-credit-card`** (with `.fg-credit-card-chip`, `-number`, `-field`, `-brand`): the flagship glass object at the real 1.586:1 card ratio. The chip uses its own metal tokens (`--fg-card-chip-*`) so it stays metal in every palette; attach horizontal scan via `applyThemeScanLight(el, { direction: 'horizontal' })` from `@veyra-ui/theme-flat-glass/capabilities`. See `components/specs/credit-card.json`.
- **Page shell — `.fg-canvas` + `.fg-code`**: a theme owns the whole page, not just its widgets. Add `.fg-canvas` to `<html>` and `<body>` and the backdrop wash comes from the palette; `.fg-code` (with `.fg-code-head`, `.fg-code-tabs`, `.fg-code-tab`, `.fg-code-title`, `.fg-code-copy`) themes code slabs. A light palette flips `--fg-code-bg` so no dark slab is left on a light page. Remove the canvas class when leaving the theme to restore the host app's own chrome. See `components/specs/page-shell.json`.

## Family, layers and palettes

`Flat Smoked Glass` is the first theme of the **Flat Glass** family. One palette carries two material layers and one effect layer:

| Layer | Class | Role |
|---|---|---|
| Flat Surface | `.fg-surface` | page content: spec cards, notes, stat blocks |
| Smoked Glass | `.fg-card` / `.fg-button` / `.fg-panel` / `.fg-glass` | controls and material surfaces |
| Effects | `@veyra-ui/theme-flat-glass/capabilities` (`applyThemeLaserGlow`, `applyThemeScanLight`, `attachThemeMagnetic`, `attachThemePointerGlow`, `attachThemeGooIndicator`) | JS-driven shared effects powered by `@veyra-ui/effects` |

A new palette should only swap the `--fg-*` color variables of the same layer structure — it must keep the seven-layer order, the top-left/bottom-right lighting and the no-blur rule. `--fg-surface-angle`, `--fg-surface-mid-stop` and `--fg-border-angle` are geometry hooks: their defaults (`135deg` / `62%` / `135deg`) preserve V5, while a color palette may set its own gradient angle and stops. Three **peer** color palettes ship today: `smoked` (default), `rose` (experimental dark) and `polar-lavender` (light). They are equal alternatives selected with `data-theme`; none of them is a separate theme, a component or a page.

An experimental **Rose** palette ships in `css/palettes/rose.css`. Apply `class="veyra-flat-glass" data-theme="rose"` to the theme root and every `.fg-*` component re-renders in pink without changing structure:

```html
<section class="fg-palette--rose">…</section>
```

```css
@import "@veyra-ui/theme-flat-glass/css/palettes/rose.css";
```

The seven-layer composition is declared on the material classes (and on `.veyra-flat-glass` for variables that need to resolve again in nested palettes), so a palette class on **any ancestor** repaints only that subtree — two palettes can coexist on one page:

```html
<!-- on a container: repaints every material component inside -->
<section class="fg-palette--rose"><div class="fg-card">rose</div></section>
<section class="veyra-flat-glass" data-theme="rose"><div class="fg-card">rose</div></section>

<!-- on the component itself: no wrapper needed -->
<div class="veyra-flat-glass fg-card" data-theme="rose">rose</div>

<div class="fg-card">smoked</div>
```

To go back to the default palette **inside** another palette, use the explicit `smoked` scope (it exists precisely for nesting):

```html
<section class="veyra-flat-glass" data-theme="rose">
  <div class="fg-card">rose</div>
  <div class="veyra-flat-glass fg-card" data-theme="smoked">smoked again</div>
</section>
```

This works because the seven-layer composition is declared on the material class itself and the palette rules set the color variables on the same element, so the `var()` references resolve locally. The wrapper form is only needed to style a group (or children that are not material components). `.fg-surface` follows the palette through `--fg-surface-border` / `--fg-surface-tint-*` / `--fg-surface-note-*` while staying quiet: no diagonal edge lighting, inner rim or shadows.

The glass background is composed entirely from palette hooks — `--fg-surface-base|mid|lower-right`, `--fg-glow-strong|soft`, `--fg-border-start|end`, `--fg-edge-*`, `--fg-edge-inner`, `--fg-text-*` — so a new palette only overrides those, never the seven-layer order or the lighting direction.

`.fg-button` has one opaque surface. Native glass material can be used separately via `.fg-glass`.

## Color palettes

| id | Look | Stylesheet |
| --- | --- | --- |
| `smoked` | dark (V5 default) | built into `css/index.css` |
| `rose` | dark | `css/palettes/rose.css` |
| `polar-lavender` | light | `css/palettes/polar-lavender.css` |

All three are **peer color palettes** of the same theme: equal alternatives selected with `data-theme`, not separate themes, components or pages. They differ only in `--fg-*` values; material layers, component recipes and adapters are shared. The rest of this section documents the specific values of `polar-lavender` (极地薰衣草紫); the approved V5 defaults in `css/index.css` are untouched.

### Polar Lavender signature gradient

| Stop | Color |
| --- | --- |
| 0% | `#E8EDF7` |
| 55% | `#BCC8E6` |
| 100% | `#9299C9` |

```css
linear-gradient(110deg, #E8EDF7 0%, #BCC8E6 55%, #9299C9 100%)
```

The gradient replaces **only** the flat-surface layer (layer 2) of the seven-layer stack. Layer order, the diagonal light direction (top-left / bottom-right light, top-right / bottom-left dark), the 1.5px inner rim and the no-blur rule are unchanged. Text, borders, shadows, accents, content surfaces, skeleton placeholders and Element Plus variables are inverted for legibility through the same `--fg-*` hooks.

### Import and apply

```ts
// Order matters: theme CSS (and the optional Element Plus adapter) first.
import '@veyra-ui/theme-flat-glass/css'
import '@veyra-ui/theme-flat-glass/components'
import '@veyra-ui/theme-flat-glass/css/palettes/polar-lavender.css'
```

```html
<!-- whole page -->
<script>document.documentElement.dataset.palette = 'polar-lavender'</script>

<!-- or a section -->
<section class="veyra-flat-glass" data-theme="polar-lavender">
  <div class="fg-card">…</div>
  <button class="fg-button">Connect</button>
  <div class="fg-surface fg-surface--spec">…</div>
</section>

<!-- or one component, no wrapper needed -->
<div class="veyra-flat-glass fg-card" data-theme="polar-lavender">…</div>

<!-- class form, and nesting back to the V5 default -->
<section class="fg-palette--polar-lavender">
  <div class="veyra-flat-glass fg-card" data-theme="smoked">smoked again</div>
</section>
```

`css/palettes/smoked.css` is imported by both `rose.css` and `polar-lavender.css`. It re-declares the complete default hook set, so a nested `data-theme="smoked"` resets geometry (`135deg` / `62%`), shadows, accents and every other hook instead of inheriting the outer palette.

### Geometry and third-party hooks

`css/index.css` exposes `--fg-surface-angle`, `--fg-surface-mid-stop` and `--fg-border-angle`. Their defaults are `135deg` / `62%` / `135deg`, so Smoked and Rose render exactly as before; Polar Lavender sets `110deg` / `55%` / `110deg`. The Element Plus adapter now maps every `--el-*` color to a `--fg-*` hook (accent scale, text, borders, table, overlay, popper, switch and skeleton), so the light palette repaints third-party widgets too. Keep the palette on a **container** for Element Plus — overlays teleport to `<body>` and a tag-level scope cannot reach them. `popper-class="fg-ep-popper"` is still required for the themed dropdown surface.

### Design-intent token

`@veyra-ui/theme-flat-glass/tokens/palettes/polar-lavender.tokens.json` and the corresponding `smoked.tokens.json` and `rose.tokens.json` record each palette’s gradient, semantic colors and material constraints. `@veyra-ui/theme-flat-glass/schema/palette` validates all three token files. Keep each design-intent file in sync with its hand-maintained stylesheet.

All three palettes use the same import, scope and nesting rules shown above.

## Component specifications and schemas

- `@veyra-ui/theme-flat-glass/components/button` (and `input`, `select`, `card`, `list-item`, `drawer`): implemented component recipes with anatomy, variants, sizes, density, states, tokens, accessibility and examples.
- `@veyra-ui/theme-flat-glass/schema/theme`: JSON Schema for `tokens/theme.tokens.json`.
- `@veyra-ui/theme-flat-glass/schema/component`: JSON Schema for component specs.
- `@veyra-ui/theme-flat-glass/schema/palette`: JSON Schema for `tokens/palettes/*.json` color palette tokens.

The theme exposes `.fg-control--compact|standard|comfortable` for height/padding/gap variants and static state classes (`.is-hover`, `.is-focus-visible`, `.is-pressed`, `.is-disabled`) for documentation matrices and tests. `.fg-glass--loading`, `.fg-glass--error` and `.fg-skeleton-line` cover async/empty/error states.

For material layering, composition validation rules and approved V5 visual locks, see `docs/specs/THEME_EXTENSION.md`; every component spec carries a `materialTier` field (`A-glass` / `B-surface` / `C-inset` / `C-flat`).
