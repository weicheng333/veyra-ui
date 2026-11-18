# Platform usage

Packages are published on the public npm registry. No custom registry or token is needed for installation.

## Implemented now

### Native CSS (framework-agnostic)
```bash
pnpm add @veyra-ui/theme-flat-glass
```
```ts
import '@veyra-ui/theme-flat-glass/css'
```
Use `.fg-glass` with a shape role such as `.fg-glass--pill`, `.fg-glass--card` or `.fg-glass--panel`.

### Vue
Import the same CSS in `main.ts`. The theme package does not require Vue. For `@arco-design/web-vue` (>=2.50.0 <3), an optional CSS adapter is available:

```ts
import '@arco-design/web-vue/dist/arco.css'
import '@veyra-ui/theme-flat-glass/css'
import '@veyra-ui/theme-flat-glass/arco-design'
```

It covers Button, Divider, Table, Skeleton and overlay tokens. See `docs/THIRD_PARTY_ADAPTERS.md` for the full `main.ts` setup, import order and version range. This is a CSS adapter, not a Vue component adapter — the components are provided by Arco itself.

### React
Import the same CSS in the React entry. Use `className` instead of `class`. React itself uses the framework-agnostic CSS; there is no React component-library adapter in V1. Arco's React package (`@arco-design/web-react`) renders different DOM from the Vue package, so the Arco adapter in this repo cannot be reused for it.

### Color palettes (native CSS)
`smoked`, `rose` and `polar-lavender` are three peer color palettes of the same theme — equal alternatives, not separate themes or component examples. Palettes are optional stylesheets in the same package; import them **after** the theme CSS:

```ts
import '@veyra-ui/theme-flat-glass/css'
import '@veyra-ui/theme-flat-glass/css/palettes/polar-lavender.css'
```

```html
<section data-palette="polar-lavender">…</section>
```

Available ids: `smoked` (V5 default, no import needed), `rose`, `polar-lavender` (light, signature `linear-gradient(110deg, #E8EDF7 0%, #BCC8E6 55%, #9299C9 100%)`). Scope the attribute on `<html>` for a whole page, on a container for a group, or on a single material element. A nested `data-palette="smoked"` resets the whole hook set to the V5 default. See the theme package README for the complete token/hook contract.

## Documented mapping targets (not production adapters yet)

### Figma
- Color and dimension primitives → Variables.
- Complex gradient surfaces → Paint Styles.
- Shadows and blur effects → Effect Styles.
- Component specs → component properties and variants.

### SwiftUI
- Colors → `Color`.
- Dimensions → `CGFloat`.
- Linear and radial gradients → `LinearGradient` / `RadialGradient`.
- Edge treatment → layered `overlay` and `stroke`.
- Depth → `shadow`.

### Android Compose
- Colors → `Color`.
- Dimensions → `Dp`.
- Gradients → `Brush.linearGradient` / `Brush.radialGradient`.
- Edge treatment → `BorderStroke` and layered `drawBehind`/`background`.
- Depth → `shadow`.

### React Native
- Semantic values → theme object.
- Gradients and blur → platform-compatible gradient/blur packages where available.
- Use documented fallback styles where the renderer cannot reproduce CSS multi-layer backgrounds exactly.

Do not describe these mapping notes as completed adapters. Their implementation and visual parity testing are future tasks.
