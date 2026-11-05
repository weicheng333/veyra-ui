# Platform usage

## Implemented now

### Native CSS (framework-agnostic)
```bash
pnpm add @ui-design-system/theme-flat-smoked-glass
```
```ts
import '@ui-design-system/theme-flat-smoked-glass/css'
```
Use `.dsg-glass` with a shape role such as `.dsg-glass--pill`, `.dsg-glass--card` or `.dsg-glass--panel`.

### Vue
Import the same CSS in `main.ts`. The theme package does not require Vue.

### React
Import the same CSS in the React entry. Use `className` instead of `class`.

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
