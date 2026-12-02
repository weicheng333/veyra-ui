# `@veyra-ui/effects`

Framework-agnostic, zero-dependency interaction, motion, physics, and lighting effects for Veyra UI themes or any standalone web application.

## Install

```bash
pnpm add @veyra-ui/effects
```

## Standalone On-Demand Usage (Tree-shakeable)

Import only the effect module and its stylesheet:

```ts
import '@veyra-ui/effects/magnetic.css'
import { attachMagnetic } from '@veyra-ui/effects/magnetic'

const detach = attachMagnetic(buttonEl, {
  range: 24,
  strength: 0.22,
  maxOffset: 8,
  stiffness: 0.2,
  damping: 0.8,
})

// Live parameter updates & full cleanup
detach.updateConfig?.({ maxOffset: 12 })
// On unmount:
detach()
```

Or import multiple effects from the root barrel (`sideEffects: ["**/*.css"]` enables bundler tree-shaking):

```ts
import '@veyra-ui/effects/css'
import { attachGooIndicator, attachLumenRim, attachPointerGlow } from '@veyra-ui/effects'
```

## Usage with Veyra Themes

Veyra themes (such as `@veyra-ui/theme-soft-relief` and `@veyra-ui/theme-flat-glass`) depend on `@veyra-ui/effects` and ship thin theme-preset adapters without duplicating effect engines:

```ts
import '@veyra-ui/theme-flat-glass/css'
import '@veyra-ui/theme-flat-glass/capabilities/css'
import { attachThemeMagnetic } from '@veyra-ui/theme-flat-glass/capabilities'

const detach = attachThemeMagnetic(buttonEl)
```

Multiple themes in the same app share a single compatible version of `@veyra-ui/effects` while keeping their motion presets and visual styles isolated.
