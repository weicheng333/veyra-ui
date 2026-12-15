# 主题模式与配色切换器场景指南（Theme Mode & Palette Switcher）

实现亮/暗模式或平级配色切换时，优先按当前安装主题与所在位置选择官方**推荐形态**（具体布局也可随业务需求灵活调整或扩展至设置页/侧栏，核心是保持同源视觉语言、并始终同步写入 `document.documentElement.dataset.theme`）。

---

## 一、推荐选型矩阵（按典型场景优先选用，支持按需延展）

| 主题 | 典型场景 | 推荐首选方案 | 说明与可选扩展 |
| --- | --- | --- | --- |
| **Soft Relief** | 全局导航栏 / 页眉 / 主工作台顶栏（`light` ↔ `dark` 二元切换） | **官网同款「点阵日月变形开关」**<br>`<button data-theme-toggle role="switch" />` + `mountSoftReliefLumen` | 呈现内凹槽底框 + 速度拉伸滑块 + 点阵日月变形与连续 `--p`/`--glow` 色彩插值；若空间更适合胶囊选项卡，也可用 `VSegmented` |
| **Soft Relief** | 紧凑表单行 / 设置抽屉 / 侧栏选项 | `VSegmented`（2 项：`light` / `dark`）或 `VSelect` + `VOption` | 与同排表单控件统一 `size` 档位（`small` / 默认 / `large`） |
| **Flat Glass** | 全局顶栏 / 外观工具栏 / 模板页顶条（`smoked` \| `rose` \| `polar-lavender` 三套平级配色） | **`VSegmented`**（含 `goo-indicator` 弹性胶囊滑块） | Flat Glass 没有 light/dark 二元模式；3 项平级配色推荐用分段控制器平铺 |
| **Flat Glass** | 紧凑表单行 / 窄抽屉设置面板 | **`VSelect` + `VOption`** | 下拉选单不占横向空间，弹层自动继承 `--fg-*` 暗色面板 |
| **任意主题** | 全局快捷键 `⌘K` / 快速指令跳转 | **`VCommandPalette`** 内置主题切换动作组 | 参考 Showcase 命令面板，键盘直达全部模式或配色，亦可挂载到业务菜单项 |

> **关键原则**：所有场景下切换时都必须更新 `document.documentElement.dataset.theme`，这样 `body` 下的 Teleport 浮层（`VSelect` / `VDialog` / `VDrawer`）与动态图表（通过 `MutationObserver` 监听 `data-theme`）才能同步重绘。

---

## 二、Soft Relief 官网同款点阵切换器（推荐接入代码）

Soft Relief 的点阵样式（`.lk-switch` / `.lk-knob`）已内置在 `@veyra-ui/theme-soft-relief/style.css` 中，只要引入 `style.css` 并挂上 `@veyra-ui/theme-soft-relief/engine` 即可使用，无需自己画 SVG 或手写轨迹样式：

```vue
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import '@veyra-ui/effects/lumen-rim.css'
import { mountSoftReliefLumen } from '@veyra-ui/theme-soft-relief/engine'

type SoftReliefMode = 'light' | 'dark'
const STORAGE_KEY = 'app-theme-mode'

const saved = localStorage.getItem(STORAGE_KEY)
const themeMode = ref<SoftReliefMode>(saved === 'dark' ? 'dark' : 'light')

const applyMode = (mode: SoftReliefMode) => {
  themeMode.value = mode
  document.documentElement.dataset.veyraTheme = 'soft-relief'
  document.documentElement.dataset.theme = mode
  localStorage.setItem(STORAGE_KEY, mode)
}

const toggleTheme = () => {
  applyMode(themeMode.value === 'light' ? 'dark' : 'light')
}

let lumenHandle: ReturnType<typeof mountSoftReliefLumen> | null = null

onMounted(() => {
  applyMode(themeMode.value)
  // 若页面主要使用 VButton / VSegmented / VInput 等 V* 组件自管动效，
  // 建议传 { interactiveRim: false }，只启用点阵切换器与全页 --p/--glow 连续插值
  lumenHandle = mountSoftReliefLumen(document.documentElement, { interactiveRim: false })
})

onBeforeUnmount(() => {
  lumenHandle?.destroy()
  lumenHandle = null
})
</script>

<template>
  <button
    type="button"
    role="switch"
    data-theme-toggle
    :aria-checked="themeMode === 'dark'"
    :aria-label="themeMode === 'dark' ? '切换浅色瓷感模式' : '切换深色暗夜模式'"
    @click="toggleTheme"
  />
</template>
```

---

## 三、Flat Glass 多配色切换器（`VSegmented` / `VSelect`）

1. **确保 `src/main.ts` 引入全部配色 CSS**（否则切换到 `rose` 或 `polar-lavender` 无效）：

```ts
import '@veyra-ui/theme-flat-glass/style.css'
import '@veyra-ui/theme-flat-glass/css/palettes/rose.css'
import '@veyra-ui/theme-flat-glass/css/palettes/polar-lavender.css'

document.documentElement.dataset.veyraTheme = 'flat-glass'
document.documentElement.dataset.theme = 'smoked'
```

2. **顶栏 / 工具栏平铺切换使用 `VSegmented`**（自动带弹性粘滞 `goo-indicator` 滑块，同排需与旁侧控件保持一致 `size`）：

```vue
<script setup lang="ts">
import { ref, watch } from 'vue'
import { VSegmented } from '@veyra-ui/theme-flat-glass'

type FlatGlassPalette = 'smoked' | 'rose' | 'polar-lavender'

const palette = ref<FlatGlassPalette>('smoked')
const paletteOptions: Array<{ label: string; value: FlatGlassPalette }> = [
  { label: 'Smoked', value: 'smoked' },
  { label: 'Rose', value: 'rose' },
  { label: 'Polar Lavender', value: 'polar-lavender' },
]

watch(
  palette,
  (next) => {
    document.documentElement.dataset.theme = next
  },
  { immediate: true },
)
</script>

<template>
  <VSegmented
    v-model="palette"
    size="small"
    :options="paletteOptions"
    aria-label="切换页面配色"
  />
</template>
```

---

## 四、常见误区避坑

- **全站顶栏明暗开关优先用 `[data-theme-toggle]` 而非普通 `<VSwitch>`**：`<VSwitch>` 更适合表单设置里的开关项；全站主开关推荐呈现 Soft Relief 标志性的点阵日月变形物理动效（若表单/设置页需文字标签选项，也可扩展用 `VSegmented` / `VSelect`）。
- **勿给 Flat Glass 生成“浅色模式”开关**：Flat Glass 三套配色均属暗色低噪玻璃材质，不存在 `light` 模式。
- **勿只修改局部包裹 `div` 的 `data-theme`**：若 `document.documentElement.dataset.theme` 不同步更新，`body` 下的 `VDialog`、`VDrawer`、`VSelect` 下拉浮层会停留在旧配色上导致视觉割裂。
