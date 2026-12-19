# Veyra UI 开发强制规范

本项目前端界面统一基于 **`<THEME_PACKAGE>`**（`data-veyra-theme="<THEME_ID>"`，可选配色/模式：`<ALLOWED_THEMES>`，默认：`<DEFAULT_THEME>`）构建。任何人员与 AI 助手新增或修改页面时，必须严格遵守以下红线：

1. **唯一主题与版本锁定**：
   - 仅允许安装和使用 `<THEME_PACKAGE>`，严禁在业务项目中混用其他 `@veyra-ui/theme-*` 主题包。
   - 严禁在业务项目中单独安装或直接导入 `element-plus` / `@element-plus/icons-vue`（版本已由主题包内部锁定），避免 Element Plus 版本漂移导致样式与 DOM 错位。
   - 在应用唯一入口 `src/main.ts` 引入 `@veyra-ui/theme-<THEME_ID>/style.css`，并在 `document.documentElement` 初始化 `data-veyra-theme="<THEME_ID>"` 与 `data-theme="<DEFAULT_THEME>"`。

2. **组件与图标唯一来源**：
   - 所有交互与展示控件（`VConfigProvider`、`VButton`、`VInput`、`VSelect`、`VOption`、`VSegmented`、`VSlider`、`VSwitch`、`VDialog`、`VDrawer`、`VTable`、`VForm`、`VIcon` 等）必须从 `<THEME_PACKAGE>` 导入。
   - 图标统一从 `<THEME_PACKAGE>/icons` 导入并配合 `<VIcon>` 渲染，严禁零散手写内联 SVG 图标。
   - **模式切换器与特色组件（推荐选型，按业务可扩展）**：Soft Relief 顶栏明暗切换优先使用官网同款 `<button data-theme-toggle role="switch" />` + `mountSoftReliefLumen`；多配色（`smoked` / `rose` / `polar-lavender`）平铺优先 `VSegmented`、紧凑表单用 `VSelect`、快捷键用 `VCommandPalette`；能力矩阵/资源卡/支付卡等特色组件参考 `references/signature-components.md`（均支持按业务场景合理扩展），切换模式时同步修改 `document.documentElement.dataset.theme`。
   - 严禁在模板中手写 `<el-*>` 裸组件标签，严禁用原生 `<button>` / `<input>` / `<select>` 重新手搓标准控件皮肤。

3. **样式只负责布局，同排控件保持同一尺寸档位**：
   - 业务页面 `<style scoped>` 仅处理排版、网格、间距与响应式；颜色、文字层级、边框与圆角统一引用主题 Token，禁止硬编码割裂色值或 `!important` 覆盖组件内部样式。
   - 同一横向工具栏或输入行内的 `VSelect`、`VInput`、`VSegmented`、`VButton` 等控件必须统一 `size` 档位（同为 `small`、默认或 `large`）并配合 `align-items: center`，避免大小混搭导致高度失衡。
   - 若使用 `@veyra-ui/theme-flat-glass`，严禁给玻璃表面添加 `backdrop-filter`。

4. **缺失业务模块的同源风格延展**：
   - 遇到组件库未直接覆盖的业务模块（如饼状图、折线图、柱状图等可视化图表，或复杂分析型数据表格、看板等），外框与筛选/分页/操作控件必须复用本主题 `V*` 组件；
   - 内部配色、坐标轴、网格线、Tooltip 与表面层次必须动态读取本主题 CSS Token，并监听 `data-theme` 切换同步更新，保持与主题完全一致的视觉气质、圆角、数值等宽对齐（`tabular-nums`）与材质禁忌。

5. **组件级 `motionEffect` 按场景按需切换与互斥**：
   - **按需必读规则**：只要本次设计或编码用到了 `SKILL.md` 动效对照表中的组件（`VButton` / `VCard` / `VInput` / `VTag` / `VCheckTag` / `VAlert` / `VSegmented`），动手前**必须**查阅表中链接的对应专项文件 `node_modules/<THEME_PACKAGE>/skill/references/motion/<component>.md`；**只读本次实际涉及的组件说明**，未用到的行不必全读。
   - 使用 `motion-effect="..."` 按场景推荐声明单一互斥特效，切勿占用 Element Plus 原生 `effect` 属性；建议仅在主 CTA、AI 触发、重点卡片与焦点输入使用强调光效，常规次级按钮/密集表格/静态状态标签保持静默（或按实际业务合理扩展）。
   - 自定义非 `V*` DOM 节点需扩展动效时，再调用 `<THEME_PACKAGE>/capabilities` 或 `@veyra-ui/effects/<subpath>` 并在 `onBeforeUnmount` 释放句柄。

6. **交付前必须自检**：
   - 每次编写前端代码或设计界面前先读取 `node_modules/<THEME_PACKAGE>/skill/SKILL.md`（或已同步的同源 Skill）并严格执行；
   - 运行 `node scripts/check-veyra-usage.mjs` 通过 0 违规；
   - 切换本项目支持的全部 `data-theme` 模式，验证页面、Teleport 浮层及延展图表/表格模块无串色、无控制台报错。
