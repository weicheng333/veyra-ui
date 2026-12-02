# 组件与主题 CSS（VEYRUI Vue 3 + Element Plus）

- 每个主题包（`@veyra-ui/theme-flat-glass`、`@veyra-ui/theme-soft-relief`）直接基于 Vue 3 与 Element Plus 封装并导出自己的 `V*` 组件套件（如 `VButton`、`VInput`、`VSegmented`、`VDialog`）。
- 底层组件扩展机制由 `@veyra-ui/core/vue`（`themeComponent` / `createThemePlugin`）和 `@veyra-ui/core/element-plus` 提供，按需挂载各主题专属动效与逻辑（如 Flat Glass 的 `goo-indicator`、`magnetic`、`pointer-glow`；Soft Relief 的 `lumen-rim` 与 `VInput` 光标追光 `lumen-caret`）。
- 不保留跨框架或跨组件库多平台适配层；组件保留 Element Plus 上游原生 Props、Events、Slots、`v-model`、`ref`/`expose` 与复合父子关系（如 `VTable`/`VTableColumn`、`VSelect`/`VOption`、`VForm`/`VFormItem`）。

## 构建主题包组件产物

```bash
pnpm --filter @veyra-ui/theme-flat-glass build
pnpm --filter @veyra-ui/theme-soft-relief build
```

## 应用接入

全页应用只在 `<html>` 根节点初始化一次主题家族与配色；浮层（Dialog、Drawer、Select/Popover 等 Popper）会自动带上 `.v-<name>` 与 `.v-overlay`，传送到 `body` 后直接继承全局主题：

```ts
import { createApp } from 'vue'
import ElementPlusTheme from '@veyra-ui/theme-soft-relief' // 或按需 import { VButton, VInput, VSegmented }
import 'element-plus/dist/index.css'
import '@veyra-ui/theme-soft-relief/css'
import '@veyra-ui/theme-soft-relief/components'

document.documentElement.dataset.veyraTheme = 'soft-relief'
document.documentElement.dataset.theme = 'light'

createApp(App).use(ElementPlusTheme).mount('#app')
```

- 仅需静态视觉样式时可只引入 CSS 入口；使用主题根入口导出的 `V*` 组件时，主题签名 JS 动效与逻辑会在组件挂载/卸载时自动绑定与清理，无需手动调用 `mountSoftReliefLumen()` 或额外传递 `.mg-lumen-segmented`。
- 局部多主题并存预览仍可使用 `.veyra-flat-glass` 或 `.veyra-soft-relief` 容器配合 `data-theme`，局部容器内的弹层应显式指定挂载目标或 `popper-class` / `:teleported="false"`。

## Soft Relief `VInput` 独立焦点追光开关 (`caretGlow`)

- `@veyra-ui/theme-soft-relief` 导出的 `VInput` 提供独立布尔 Prop `caretGlow`（默认 `true`，同样支持 kebab-case `:caret-glow="false"` 或属性 `data-veyra-caret-glow="off"`）。
- `caretGlow` 仅控制输入框光标/焦点追光画布（`lumen-caret`）的挂载与更新，**独立于**通用 `motion` 总开关：
  - 关闭时（`:caret-glow="false"`）立即移除追光 `<canvas class="lk-fx">` 与监听并标示 `data-sr-caret-glow="off"`，保留完整输入、`clearable`、`v-model`、键盘操作及其他组件动效，并保留标准内凹输入槽与聚焦边框光晕。
  - 支持在组件生命周期内动态切换（`true <-> false`），卸载时自动清理监听与画布资源。
