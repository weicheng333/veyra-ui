# 导航选中指示与示例代码规范核对

## 已修复
- 移除 Soft Relief 旧规则 desktop-links > a:first-child::after { display:none }。主题、共享交互与动效、平台共用 aria-current=page 的选中指示样式，不用位置特例。
- 快速开始通用分支移除旧 data-palette，统一 data-veyra-theme + data-theme 与 /style.css。
- 两主题完整示例使用本主题 V*，补齐 VConfigProvider；浮雕明确可配置 caretGlow；表格带边框并限制展示宽度。
- 明确 Element Plus、图标与 effects 为包依赖自动安装；纠正“内联/嵌入共享算法”的误述，独立效果仍可按需引用。
- 配色切换源码改为可执行 TS 初始化与 setTheme 函数，不再把多个互斥 html 根标签堆在同一示例。
- 四个当前自定义 SFC 示例改用主题 /style.css 与主题 /icons 公开入口，保证复制源码包含基础组件样式。
- CSS-only 分支明确为主题资源而非组件方案，不再用原生按钮冒充主题封装组件。

## 自动核对覆盖
- official: 1186
- custom: 4
- quickStart: 2
- resourceOnly: 2
- displaySourceFiles: 7
- literalCodeImports: 23
- dynamicFragments: 6

1186 个主题官方案例 = 593 个官方场景 × 2 主题。核对 Vue 模板语法、实际公开导出、包子路径解析、原生 el-* 残留；原始 upstream 哈希与两主题转换一致性由 official-examples 测试验证。7 个源文件中的 23 个字面量代码导入也核对实际包导出。动态片段另列边界。

## 发现但未批量重写的历史代码
**以下 78 条是历史注册表中的原始片段，不是已经确认完整的独立 SFC。** 部分由 exampleCode 补充状态脚本、或作为官方案例旁的特色示例使用；这里的数目不等于 78 个实际页面运行故障。缺少显式 template/主题组件导入意味着其“可直接复制到独立项目”的契约尚不完整。本轮用户要求检查，未擅自用批量包装改变这些历史示例及其功能。

| 注册表 | 条目 ID |
| --- | --- |
| apps/showcase/src/data/componentSamples.ts | checkbox, radio, slider, input-number, segmented, result, breadcrumb, alert, message, notification, tree, pagination, steps, tabs, collapse, descriptions, progress, timeline, statistic, tag, badge, empty, card, button, skeleton, input, select, table, divider, drawer |
| apps/showcase/src/data/elementPlusCatalog.ts | layout-container, layout, link, text, scrollbar, space, splitter, config-provider, auto-complete, cascader, color-picker-panel, color-picker, date-picker-panel, date-picker, datetime-picker, form, input-tag, input-otp, mention, rate, virtualized-select, switch, time-picker, time-select, transfer, tree-select, upload, avatar, calendar, carousel, image, infinite-scroll, virtualized-table, virtualized-tree, tour, affix, anchor, backtop, dropdown, menu, page-header, dialog, loading, message-box, popconfirm, popover, tooltip, watermark |

## 实际验证
- node scripts/audit-showcase-examples.mjs：errors []，exit 0；表示上述机器检查通过，不表示历史片段全部符合独立复制规范。
- node --test tests/official-examples.test.mjs：2/2 通过，exit 0。
- node --test tests/navigation-and-quick-start.test.mjs：修改前 0/2（exit 1），修改后 2/2（exit 0）。
- 两主题快速开始的 main.ts/App.vue 实际提取到独立临时目录，以当前包依赖运行 vue-tsc：exit 0；临时目录已清理。
- pnpm typecheck：3 successful, 3 total，exit 0。
- pnpm build：通过，设计系统 tests 68，pass 68，fail 0，exit 0。
- 真实 Chrome /themes 与 /guides/integration：“主题”“平台”当前链接的 ::after 均 display block、height 2px、rgb(108,120,255)，截图确认主题底部光条已出现。
- 浏览器打开 Soft Relief 快速开始，确认实际展示 /style.css、VConfigProvider、caretGlow 和最新根选择器。

## 未验证范围与已知项
- 未逐例手工运行 1186 个场景、交互事件、网络请求和每种配色；静态/类型验证不冒充完整视觉或行为验收。
- 6 处含主题名插值的动态片段及其他说明性材质/CSS 片段未宣称为完整独立应用。未使用的 BasicSearch.vue 不计入当前运行示例。
- Node 审计加载主题 dist 时报告 package.json 缺少 type:module 的 MODULE_TYPELESS_PACKAGE_JSON 提示；不影响当前 Vite/类型检查，未扩展为打包架构修改。
- 未发布、未部署。分类、资产 ID、组件 API 及动效算法不变，两份 classification-trace 同步记录。
