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

### Particle Field / 空间粒子背景

`attachParticleField` 是从用户提供的 Vue Bits `Particles` 源码抽离的框架无关 WebGL2 背景（不是点击粒子迸发 `attachParticleBurst`）。支持原示例的颜色、形状、视差、尺寸、透明度、漂浮与连线参数，详见 `src/particle-field.d.mts`。宿主应具有确定尺寸和 `position: relative`；渲染器自行创建并清理 Canvas。

```js
import { attachParticleField } from '@veyra-ui/effects/particle-field'
const dispose = attachParticleField(document.querySelector('.hero-background'), {
  particleCount: 120, particleBaseSize: 45, pixelRatio: 1.25,
  opacity: 0.35, speed: 0.05, connections: false, clickBurst: false,
})
dispose.updateConfig({ paused: true })
// 组件/页面卸载时调用；清理监听器、观察器、rAF、GPU 对象与 Canvas。
dispose()
```

离屏或页面隐藏时停止帧循环；低动态偏好仅绘制静态帧；不支持 WebGL2 时省略装饰背景，正文与交互不依赖它。首页使用独立异步 chunk，按 Vue Bits 官方 Code 的 Classic 参数展示：200 个白色粒子、尺寸 100、速度 0.1、光晕 0.5、闪烁 0.3、透明度 1，开启入场、视差与点击迸发；像素倍率采用官方随设备自动取值并封顶 2。没有再默认降低移动端数量或透明度。保留浅色/深色适配，切换时不重新创建渲染器。

源码追溯：`docs/reference/vue-bits/Particles.vue` 保存官网下载的完整组件，`Particles.source.json` 记录来源及 SHA256；四段 GLSL 由回归测试与原件逐字核对。
