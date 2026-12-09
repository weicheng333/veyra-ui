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
import '@veyra-ui/theme-soft-relief/style.css' // 统一入口：按顺序加载 Element Plus + 主题 CSS + 组件适配 CSS

document.documentElement.dataset.veyraTheme = 'soft-relief'
document.documentElement.dataset.theme = 'light'

createApp(App).use(ElementPlusTheme).mount('#app')
```

- 图标可统一从 `@veyra-ui/theme-soft-relief/icons` 导入（与主题锁定的 Element Plus 版本保持一致，无需业务项目单独安装 `element-plus` 或 `@element-plus/icons-vue`）。
- 仅需静态视觉样式时可只引入 `@veyra-ui/theme-soft-relief/css`；使用主题根入口导出的 `V*` 组件时，主题签名 JS 动效与逻辑会在组件挂载/卸载时自动绑定与清理，无需手动调用 `mountSoftReliefLumen()` 或额外传递 `.mg-lumen-segmented`。
- 局部多主题并存预览仍可使用 `.veyra-flat-glass` 或 `.veyra-soft-relief` 容器配合 `data-theme`，局部容器内的弹层应显式指定挂载目标或 `popper-class` / `:teleported="false"`。

## Soft Relief `VInput` 独立焦点追光开关 (`caretGlow`)

- `@veyra-ui/theme-soft-relief` 导出的 `VInput` 提供独立布尔 Prop `caretGlow`（默认 `true`，同样支持 kebab-case `:caret-glow="false"` 或属性 `data-veyra-caret-glow="off"`）。
- `caretGlow` 仅控制输入框光标/焦点追光画布（`lumen-caret`）的挂载与更新，**独立于**通用 `motion` 总开关：
  - 关闭时（`:caret-glow="false"`）立即移除追光 `<canvas class="lk-fx">` 与监听并标示 `data-sr-caret-glow="off"`，保留完整输入、`clearable`、`v-model`、键盘操作及其他组件动效，并保留标准内凹输入槽与聚焦边框光晕。
  - 支持在组件生命周期内动态切换（`true <-> false`），卸载时自动清理监听与画布资源。

## VSegmented 窄宽度与滚动

横向 `VSegmented` 在原生 `.el-segmented__group` 外增加一个 Vue 管理的 `.v-segmented__viewport`：根表面限制在可用宽度，选项保持自然文字宽度及主题内边距，空间不足时仅内容横向滚动。滚动条通过 `scrollbar-width: none` 与 WebKit scrollbar 规则隐藏，不禁用滚动。原生单选 API、Slots、v-model、禁用状态与键盘方向键继续复用 Element Plus；选中/聚焦项只在局部视口内滚入可见范围，不调用整页 `scrollIntoView`。

布局行为由 Core 管理，关闭主题动效时仍有效；竖向控件不增加横向滚动层。两个主题各自维护结构 CSS。柔感浮雕轮廓流光借助 `attachLumenRim` 的可选 `canvasHost` / `canvasViewport`，在滚动层外绘制并随局部滚动同步位置；默认挂载方式及其他使用者不变。不得以裁剪整个组件或挤压/省略长标签代替该处理。

## 必须生成：标签式导航 `VNavTabs`

每个主题必须从包根入口导出并注册 `VNavTabs`，提供独立主题样式、清单条目和可复制的 Showcase 案例。统一归入「组件 → 常用交互模式 → 标签式导航」：`catalogEntryId: nav-tabs`，`semanticId: ui.component.nav-tabs`。这是 VEYRUI 强制项，不计入 Element Plus 官方 82 项。

- `items` 接收 `{ id, label, href }[]`；`activeId` 由调用方根据当前路由更新；`label` 为导航地标名称。
- 默认渲染普通链接；Vue Router 应用可传 `:link-component="RouterLink"`，通过 `to` 导航。当前页面使用 `aria-current="page"`，焦点样式独立保留。
- 不使用页内 `VTabs` 或 `VSegmented` 替代。共享 Vue 渲染逻辑，主题分别维护选中指示条、颜色及焦点反馈。

## 目录与资源筛选器 `VCatalogFilter`

每个主题包从根入口及 `./catalog-filter` 子路径导出并注册 `VCatalogFilter`（对应「组件 → 常用交互模式 → 目录」，`catalogEntryId: directory`），通过 `mode` 参数统一承载两种目录交互形态：

- **平铺筛选模式（`mode="flat"`，默认）**：
  - 接收 `items?: CatalogFilterItem[]`（单组平铺，可配 `title`）或 `groups?: CatalogFilterGroup[]`（多分组静态标题列表），支持每项右侧数量展示 `count`、禁用态 `disabled` 与 `aria-pressed` 选中态。
- **手风琴 / 可折叠目录模式（`mode="accordion"`）**：
  - 严格复用本主题已封装的 `VCollapse` + `VCollapseItem` + `VIcon`（`@element-plus/icons-vue` 的 `ArrowRight`）进行二次组合开发，不手写独立展开状态机。
  - `accordion`（默认 `true`）控制单组互斥展开；设为 `false` 时允许同时展开多组。
  - `searching` 为 `true` 时自动展开所有命中分组并支持手动折叠；切换 `modelValue` 时自动展开所属分组并将当前激活项（`aria-current="true"`）滚入可视区域。
- 双向绑定与事件：支持 `v-model`（`modelValue` / `update:modelValue`）与 `@select(id)`；可选 `itemDataAttr` 用于透传自定义数据属性（如 `data-subcat-id`、`data-cap-select`）。
- 各主题独立维护 `adapters/element-plus/catalog-filter.css` 视觉样式（Soft Relief 继承瓷感/暗夜柔光与流光引擎激活态；Flat Glass 遵循 V5 视觉锁，禁用 `backdrop-filter`）。Showcase 主题详情页侧边分类目录、工作台折叠目录与 Motion Studio 目录均统一复用 `VCatalogFilter`。
