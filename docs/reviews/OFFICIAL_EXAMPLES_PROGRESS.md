# 官方案例重构进度：Element Plus 2.14.7

已从本地固定基线（Element Plus `2.14.7`，`/tmp/veyra-element-plus-2.14.7/element-plus-2.14.7`）扩充 **78 组官方 Vue 组件、共 593 个官方案例**（排除 4 项设计基础引导 `border`/`color`/`icon`/`typography`，由 `ThemePrimitiveExample.vue` 渲染），生成双主题（`@veyra-ui/theme-flat-glass` 与 `@veyra-ui/theme-soft-relief`）共 **1,186 份** SFC，运行预览与 `?raw` 懒加载源码展示读取同一生成文件。

## 范围恢复与排除边界

- **已恢复纳入扩充与精修**：Soft Relief `Button`（10 例）、`Search Input` / `input`（13 例）、`Segmented`（7 例），并通过 `ThemeTaxonomySection.vue` `#asset-*` 特色区块保留柔感浮雕原有的 `BasicButton`、`ButtonStates`、`BasicSearch`、`SubmitSearch`、`LumenSearch`（新增 `:caret-glow` 独立运行时开关）与 `BillingSegmented`。
- **严格保持排除（未改动）**：Soft Relief 外观模式切换器 `Appearance Switcher`（`appearance-mode` / `components-theme-switch`）继续排除在官方案例生成、`soft-relief-demo-polish.css` 与组件 API 修改之外。

## 主题包视觉精修与外部一致性

本轮组件样式修正均沉淀于主题包公开入口（`@veyra-ui/theme-flat-glass/components` 与 `@veyra-ui/theme-soft-relief/components`），外部项目安装即可获得同等效果，并清理了 `apps/showcase/src/styles/{main,flat-glass-demo-polish,soft-relief-demo-polish}.css` 中越界或重复的 `.el-table` / `.el-input__wrapper` / `.el-drawer` 覆盖：

- **`packages/theme-flat-glass/adapters/element-plus/index.css`**：
  - 修复暗色主题下 `--el-color-primary-light-*` 沿用浅色桃白阶导致的 `VContainer`、`VTag`、`VButton.is-plain.is-disabled` 与 `VDescriptions` 对比度异常；
  - 修复 `:root` 预设导致的 `el-transfer` 禁用箭头、`.el-alert.is-dark` 语义背景、`el-alert__description` 色彩覆盖与 `.el-tabs--border-card` 激活态层次问题；
  - 为 `VMessageBox` 按钮对齐 `VButton` 主次样式，并吸收 `.el-table`、`.el-drawer` 基础间距与悬停阶梯。
- **`packages/theme-soft-relief/adapters/element-plus/index.css`**：
  - 补全基于 Soft Relief 表面混合的 `success` / `warning` / `danger` / `error` / `info` 语义色阶，彻底隔离 `html.dark` 导致的浅色瓷感模式下 `VAlert`、`VTag` 黑底与深色对比度崩溃，并通过 `color-mix(..., var(--fg))` 确保浅色 `VAlert` 文本/图标满足可读对比；
  - 修复 `VCheckbox` 圆角误作圆形、`is-disabled.is-checked` 发黑、`VDatePicker` 范围框双边框、`VInput` 复合前置/后置拼缝、禁用输入与激活凹槽混淆、原生 `input[type="search"]` 重复清除按钮、`VSlider` 禁用轨道与滑块、自定义 `background-color` 下 `VMenu` 白字白底与禁用菜单可读性，以及深色模式下 `VMessageBox` 主按钮白字浅紫低对比问题。
- **`VInput` 独立 `caretGlow` 开关（Soft Relief）**：
  - 通过 `@veyra-ui/core/vue` 声明式扩展机制为 `@veyra-ui/theme-soft-relief` `VInput` 增加 `caretGlow?: boolean`（默认 `true`），支持运行时切换、与 `motion` 总开关正交解耦、卸载清理无 Canvas/监听泄漏，且关闭后保留标准柔和焦点光环。

## 校验与剩余未逐页截图范围

- **代码生成与强一致性校验**：`node scripts/sync-official-examples.mjs /tmp/veyra-element-plus-2.14.7/element-plus-2.14.7`、`node --test tests/official-examples.test.mjs`、`pnpm check:component-api`、`pnpm check:design-system`、`pnpm typecheck`、`vue-tsc --noEmit -p tsconfig.official-examples.json`、`pnpm build` 均验证 78 组 / 593 例。
- **实景截图与交互验证范围**：已完成 25 组官方 Vue 组件（`button`、`layout-container`、`checkbox`、`color-picker`、`date-picker`、`input`、`radio`、`select`、`slider`、`switch`、`transfer`、`alert`、`calendar`、`descriptions`、`progress`、`result`、`segmented`、`table`、`tag`、`virtualized-table`、`menu`、`steps`、`tabs`、`dialog`、`watermark`）及 `appearance-mode` 在双主题/多模式与代表性移动端的截图与交互验证；其余 53 组官方组件已完成脚本转换、类型与打包验证，尚未逐页单独截图（详见 [COMPONENT_EXPANSION_TRACKER.md](./COMPONENT_EXPANSION_TRACKER.md)）。
