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
  - 支持 `data-theme="light"`（暖瓷琥珀金）与 `data-theme="dark"`（黑曜石靛蓝紫）双模式。
  - `VButton`、`VSegmented`、`VInput` 自动管理轮廓流光与输入追光；若某输入框不需要光标追光，传 `:caret-glow="false"` 即可，不影响聚焦边框和键盘交互。
- **Flat Glass (`@veyra-ui/theme-flat-glass`)**：
  - 支持平级 `data-theme="smoked" | "rose" | "polar-lavender"`。
  - **严格禁用 `backdrop-filter`**：Flat Glass V5 的深度来自七层背景与对角光边，禁止在业务 CSS 中给玻璃卡片叠加高斯模糊。

## 4. 图标与动效

- **图标**：统一从 `@veyra-ui/theme-<id>/icons` 导入，不要单独安装 `@element-plus/icons-vue`，防止 pnpm 幽灵依赖或版本不一致。
- **共享动效**：手动调用 `attach*` 时必须在 `onBeforeUnmount` 中执行返回的清理函数，且不得在同一 DOM 节点上叠加冲突伪元素（如同时挂两个 `::after` 光效）。
