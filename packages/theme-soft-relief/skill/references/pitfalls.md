# Veyra UI 外部接入避坑速查（Pitfalls & Theme Contracts）

## 1. 样式导入只需一行（避免顺序错乱）

- 推荐在 `src/main.ts` 直接引入统一入口：
  ```ts
  import '@veyra-ui/theme-soft-relief/style.css'
  ```
  内部已按 `element-plus/dist/index.css` → `dark/css-vars.css` → `theme/css` → `theme/components` 固定顺序加载。
- 若使用 `@veyra-ui/theme-flat-glass` 且需要切换 `rose` 或 `polar-lavender` 配色，在 `style.css` 之后追加：
  ```ts
  import '@veyra-ui/theme-flat-glass/css/palettes/rose.css'
  import '@veyra-ui/theme-flat-glass/css/palettes/polar-lavender.css'
  ```

## 2. Teleport 弹层主题继承（Dialog / Drawer / Select / Popover / Tooltip）

- **整站单主题**：在 `<html>` 设置 `data-veyra-theme` 与 `data-theme`，所有传送到 `<body>` 的浮层自动继承当前主题，无需手动加额外类名。
- **局部容器预览**（极少见）：使用 `.veyra-soft-relief` 或 `.veyra-flat-glass` 包裹时，弹层需设置 `:teleported="false"` 或显式挂载目标。

## 3. 各主题专属视觉锁与特性

- **Soft Relief (`@veyra-ui/theme-soft-relief`)**：
  - 支持 `data-theme="light"`（暖瓷琥珀金）与 `data-theme="dark"`（黑曜石靛蓝紫）双模式；全站顶栏明暗切换请使用官网同款 `<button data-theme-toggle role="switch" />` + `mountSoftReliefLumen(document.documentElement, { interactiveRim: false })`（详见 [`references/theme-mode-switcher.md`](theme-mode-switcher.md)），切勿手搓太阳/月亮 SVG 或用普通 `<VSwitch>` 替代。
  - `VButton`、`VSegmented`、`VCard`、`VInput` 自动管理主题签名动效，且支持用 `motion-effect="none"` 或其他互斥预设按需切换；`VInput` 同时保留 `:caret-glow="false"` 向下兼容。
- **Flat Glass (`@veyra-ui/theme-flat-glass`)**：
  - 支持平级 `data-theme="smoked" | "rose" | "polar-lavender"`。
  - **严格禁用 `backdrop-filter`**：Flat Glass V5 的深度来自七层背景与对角光边，禁止在业务 CSS 中给玻璃卡片叠加高斯模糊。

## 4. 图标与动效

- **图标**：统一从 `@veyra-ui/theme-<id>/icons` 导入，不要单独安装 `@element-plus/icons-vue`，防止 pnpm 幽灵依赖或版本不一致。
- **组件切换动效用 `motionEffect`，不用 `effect`**：`VTag` / `VAlert` / `VTooltip` 的 `effect` 是 Element Plus 原生色调变体（`light` / `dark` / `plain`），切换流光统一传 `motion-effect="..."`。
- **互斥与清理**：同一 DOM 节点只能启用 1 种 `::after` 光效；使用 `V*` 的 `motionEffect` 会自动先卸载上一任动效并按需懒加载新动效资源，仅自定义非 `V*` 容器时才需手动调用 `attach*` 并在 `onBeforeUnmount` 释放。
