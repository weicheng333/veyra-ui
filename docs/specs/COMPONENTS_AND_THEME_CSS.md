# 组件与主题 CSS（VEYRUI Vue 3 + Element Plus）

- 每个主题包（`@veyra-ui/theme-flat-glass`、`@veyra-ui/theme-soft-relief`）直接基于 Vue 3 与 Element Plus 封装并导出自己的 `V*` 组件套件（如 `VButton`、`VInput`、`VSegmented`、`VDialog`）。
- 底层组件扩展机制由 `@veyra-ui/core/vue`（`themeComponent` / `createThemePlugin`）和 `@veyra-ui/core/motion`（`COMPONENT_MOTION_MATRIX` / `createComponentMotionEnhancer` / `WithMotionEffect`）提供，统一按需挂载与互斥卸载主题动效（Flat Glass 默认 `magnetic` / `pointer-glow` / `goo-indicator`；Soft Relief 默认 `lumen-rim` 与跨主题共享的 `@veyra-ui/effects/caret-glow`）。
- 不保留跨框架或跨组件库多平台适配层；组件保留 Element Plus 上游原生 Props、Events、Slots、`v-model`、`ref`/`expose`、`effect`（如 `VTag` / `VAlert`）与复合父子关系（如 `VTable`/`VTableColumn`、`VSelect`/`VOption`、`VForm`/`VFormItem`）。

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

## 声明式组件光影切换（`motionEffect` · `@veyra-ui/core/motion`）

1. **统一命名与零冲突**：所有开放组件级动效切换的组件（当前包括 `VButton`、`VCard`、`VInput`、`VTag`、`VCheckTag`、`VAlert`、`VSegmented`）统一暴露 `motionEffect?: MotionEffectFor<K>`（模板可用 `motion-effect="..."`），默认 `'auto'`（跟随主题签名），支持 `'none'` 关闭，**严禁占⽤ Element Plus 原生 `effect` 属性**。
2. **互斥调度与按需懒加载**：
   - 各主题通过 `@veyra-ui/core/motion` 的 `createComponentMotionEnhancer` 维护 `syncHandlers`（仅该主题默认签名动效走同步挂载）与 `asyncLoaders`（通过主题包内独立 `src/motion-loaders.ts` 在首次选用可选动效时按需动态导入 `@veyra-ui/effects/<subpath>` 与 `<subpath>.css`）。
   - `enhancers.ts` 严禁静态导入 `THEME_ALL_PRESETS` 或全部效果模块，确保首页与基础路由无额外首屏体积开销；同一 DOM 节点切换效果时必须先完整 `teardownActive()` 再挂载新效果，并设置 `data-veyra-motion-effect` 与 `data-veyra-active-motion-effect`。
   - 宿主载体 CSS 在各主题 `adapters/element-plus/index.css` 中按效果类确定性控制容器溢出：`lumen-rim` / `caret-glow` / `border-beam` 设 `overflow: visible`，`scan-light` / `laser-glow` / `pointer-glow` / `press-ripple` 设 `overflow: hidden`。
   - 若主题存在页面级全局动效代理（如 Soft Relief `mountSoftReliefLumen` 的 `lumen-engine.mjs`），必须对自身或祖先带有 `data-sr-lumen="component"` / `data-veyra-motion-effect` 的元素完全让渡控制权，不得在 `none` 或其它预设下重新挂载轮廓流光。
3. **Soft Relief `VInput` 独立焦点追光开关 (`caretGlow`)**：
   - `VInput` 的光标追光底层已抽离为框架无关共享模块 `@veyra-ui/effects/caret-glow`（不计入 `/interaction-motion` 的 5 类独立光影资产目录）。
   - `@veyra-ui/theme-soft-relief` 的 `VInput` 默认解析 `auto -> 'caret-glow'`，保留 `:caret-glow="false"` 向下兼容（触发静默并呈现 `data-sr-caret-glow="off"` 聚焦边框）；`@veyra-ui/theme-flat-glass` 的 `VInput` 默认 `auto -> 'none'`，同时支持按需传入 `motion-effect="caret-glow"` 开启。

## 消费端 AI 使用指南同步规则（推荐引导、不限制扩展）

每当仓库**新增主题、新增可复用/标志性组件、开放新的 `motionEffect` 组件能力、或变更推荐模式切换器形态**时，研发交付必须同步维护消费端单一事实源 Skill（`packages/core/skills/veyra-ui-consumer/`）：

1. **按需拆分映射到 `references/`**：在 `SKILL.md` 索引表补充简短路由条目，并在 `references/motion/<component>.md`、`references/signature-components.md` 或 `references/theme-mode-switcher.md` 中写明该组件的**典型身份定位、推荐搭配与接入注意事项**；
2. **定位为“推荐首选”而非死板限制**：文档只提供合理默认与避坑约束（如材质视觉锁、同节点不叠伪元素、`tabular-nums`），明确允许使用方根据实际业务场景扩展与二次组合；
3. **同步与机器校验**：修改后必须运行 `node scripts/sync-consumer-skill.mjs` 同步至所有 `@veyra-ui/theme-*/skill/` 并通过 `node scripts/sync-consumer-skill.mjs --check`。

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
