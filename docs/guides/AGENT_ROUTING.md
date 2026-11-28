# 开工前的规范与能力查找

## 任务对应的规范

选中所有与本次改动直接相关的行，打开链接阅读对应章节。一个组件同时涉及浮层和材质时，两行都适用。找不到项目约定时，检查调用方和测试，记录采用的假设。

| 任务条件 | 权威入口和阅读范围 |
| --- | --- |
| 接收 `ui-theme-classification` 分类包并集成主题 | 使用 [VEYRUI Theme Integration](../../.agents/skills/veyra-theme-integration/SKILL.md) 与[主题交接契约](DESIGN_HANDOFF.md)，运行 `integrate-classification.mjs` 校验分类、匹配共享能力并生成配置草稿。 |
| 新建、移动或删除 UI Kit 物料 | [产物与展示规范 v2.0](../design-system/UI_KIT_SHOWCASE.md)的六大分类与双维度来源标注、[工程规则](../design-system/UI_KIT_IMPLEMENTATION.md)的目录条目职责判定。对照最相近的现有样张。 |
| 新增、修改或复用跨主题共享动效/能力 | 阅读[共享设计能力规范](../design-system/SHARED_CAPABILITIES.md)，核对 `packages/shared-capabilities/registry.json` 与 `scripts/build-theme-capabilities.mjs`，禁止按名称盲目合并或破坏原始复刻精度。 |
| 基于已有主题做组件适配、发散扩展或组合校验 | 阅读[主题衍生与扩展规范](../design-system/THEME_EXTENSION.md)与[组件外观兼容](../design-system/COMPONENT_APPEARANCE.md)，同步更新 `theme-extension-plan.json` 与组合校验。 |
| 调整字体、颜色、布局、动效或展示模板 | [工程规则](../design-system/UI_KIT_IMPLEMENTATION.md)的 Foundations 运行映射、受影响模块及展示结构。动效还需核对[减少动效验收](../../tests/fixtures/visual-baseline.md)。 |
| 修改组件交互、浮层或外观 | 阅读[组件外观兼容](../design-system/COMPONENT_APPEARANCE.md)和[适配器指南](THIRD_PARTY_ADAPTERS.md)，查[覆盖清单](../themes/flat-glass/ADAPTER_COVERAGE.md)定位现有适配。 |
| 修改主题、配色或材质 | 阅读[主题定义](../design-system/THEME_DESIGN.md)。涉及 Flat Glass 时加读[主题规格](../themes/flat-glass/THEME_SPEC.md)及[材质分层](../themes/flat-glass/MATERIAL_TIERS.md)；涉及表面嵌套和页面组合时加读[组合规则](../themes/flat-glass/AI_COMPOSITION.md)。 |
| 修改共享包、导出或网站边界 | 阅读[工程架构](../architecture/ARCHITECTURE.md)中对应模块，再查该包的 package.json 和实际消费者。 |
| 修改本地开发、构建或发布 | 按目标读取[本地开发](LOCAL_DEVELOPMENT.md)或[部署契约](DEPLOYMENT.md)。 |

## 功能对应的已有实现

下表覆盖 Showcase 直接运行依赖。版本列记录上次审查的安装版本。修改调用前打开示例及已安装包的声明确认签名。

| 包 | 审查版本 | 任务、调用方式和参考实现 |
| --- | --- | --- |
| element-plus | 2.14.7 | 表单选择用 el-select 配合 v-model，见[组件画廊](../../apps/showcase/src/views/ThemeComponents.vue)。层级展示用 el-tree 的 data 和 node-key，见[数据展示](../../apps/showcase/src/components/DataDisplayPreview.vue)。树选择、虚拟树和对话框见[目录预览](../../apps/showcase/src/components/ElementPlusCatalogPreview.vue)。组件在[应用入口](../../apps/showcase/src/main.ts)注册。 |
| @element-plus/icons-vue | 2.3.2 | 搜索、折叠、关闭等图标使用具名导入，参照[目录侧栏](../../apps/showcase/src/components/ThemeDetailSidebar.vue)。 |
| vue-i18n | 11.4.18 | 语言切换调用已有 setLocale，沿用现有语言包、持久化和 HTML lang 同步，见[国际化入口](../../apps/showcase/src/i18n/index.ts)。 |
| vue-router | 4.6.4 | 页面导航和深链接沿用[路由表](../../apps/showcase/src/router/index.ts)及已有 RouterLink。 |
| vue | 3.5.44 | 需要基础物料运行值或主题生命周期时先查[基础物料组合函数](../../apps/showcase/src/composables/useFoundationShowcase.ts)和[主题组合函数](../../apps/showcase/src/composables/useThemeCanvas.ts)。 |
| @veyra-ui/theme-flat-glass | 0.3.0 | 沿用[主题加载顺序](../../apps/showcase/src/main.ts)和现有 Native CSS 或 Element Plus 适配器。 |
| @fontsource/inter | 5.3.0 | 基础 UI 字体通过[应用入口](../../apps/showcase/src/main.ts)按字重加载。 |
| @fontsource/dm-mono | 5.3.0 | 等宽字体复用[应用入口](../../apps/showcase/src/main.ts)已加载的字重。 |

新增展示面板先用[共享展示容器](../../apps/showcase/src/components/MaterialShowcaseContainer.vue)。菜单、弹层状态过渡参照[可交互动效样例](../../apps/showcase/src/components/foundations/FoundationBehavior.vue)。当前直接依赖中没有专用视频、图表或音频引擎，按实际播放、渲染需求再评估平台能力。

## 执行与增量维护

1. 动手前指出适用条款、现有调用位置、拟复用的能力和可观察的验收结果。涉及归属时说明与最接近的样张有什么功能差异。
2. 先查内部组件与组合函数，再查直接依赖及其当前版本 API。用 Props、Slots、变量和组合完成定制。原生 HTML/CSS 适合语义结构与布局。决定自行实现成熟交互或引入库时，记录已有方案缺少的具体能力；遇到规范冲突，说明受影响的规则和可行选择。
3. 完成后对照改动核查实际导入、调用、依赖增量和原有行为，运行根指令指定的检查。交互改动在实际页面操作。修复发现的问题，交付时列出证据及未验证范围。
4. 修改依赖清单、锁文件、内部封装或规范时，用 Git 差异找出受影响的条目，对照新版本类型和使用方复测。新增库须补充用途、版本、调用示例、与已有实现的重叠及选用条件；升级后更新原行，移除后修复调用与入口。开发工具变动核对受影响命令，传递依赖变动核对对应直接消费者。保持同一份路由表，只更新受影响行。

依赖变更后，在干净工作区执行 `pnpm install --frozen-lockfile`，再运行 `pnpm check:agent-routes`。前者同步锁定的安装环境，后者比对 Showcase 直接运行依赖与已审查版本。仅改锁文件、尚未同步本地安装时，单独运行后者不能证明锁文件一致。检查通过后仍需审阅调用示例是否适用于新版。
