# 主题正文导航与复合输入框修正

## 范围与结果
- Flat Glass、Soft Relief 主题页删除 main 的直接子级 hero header；主题名称、返回入口与配色/明暗/语言操作仍保留在顶部站点栏。
- 分类导航与 AI 约束按钮移动到 main 中的正文工具栏。保持分类、数量、路由和原有选择逻辑。
- 浮雕输入框的主题特色栏目删除冗余“基础用法”；官方 Element Plus 基础案例保留。
- 复合搜索改为主题导出 VInput + append 插槽中的 VButton；表单提交、v-model、主题样式和可选 caretGlow 能力保留。实例 CSS 仅负责宽度和结果排版。
- 两套主题的组件适配 CSS 修正复合输入框：接缝圆角为 0、外缘圆角保留、清除 Element Plus 按钮负 margin、显式居中图标。不改底层组件 API 和动效算法。
- 两份 classification-trace 更新说明；无资产删除、分类迁移或新增独立示例资产。按语义审查清单核对：主体保留、无冒充物料、无动效合并、无凑数。

## 修改文件
- apps/showcase/src/views/SoftReliefKit.vue
- apps/showcase/src/views/ThemeComponents.vue
- apps/showcase/src/components/examples/soft-relief/SubmitSearch.vue
- packages/theme-soft-relief/adapters/element-plus/index.css
- packages/theme-flat-glass/adapters/element-plus/index.css
- packages/theme-soft-relief/classification-trace.json
- packages/theme-flat-glass/classification-trace.json
- packages/theme-soft-relief/components/coverage.json（生成）
- packages/theme-flat-glass/components/coverage.json（生成）
- tests/theme-content-toolbar.test.mjs
- 本报告

## 验证
- 原始快照上新增目标测试：3 项，0 通过、3 失败（exit 1）；这是目标行为的基线，不表示原工程无法构建。
- 修改后目标测试：3/3 通过，exit 0。
- pnpm typecheck：3 successful, 3 total，exit 0。
- pnpm check:component-api：10 tests，pass 10，fail 0，exit 0。
- pnpm build：构建通过，随后设计系统检查 68 tests，pass 68，fail 0，exit 0。
- 真实 Chrome：两主题 main > header 数量均为 0；分类导航、AI 入口均在 main 内。
- 浮雕复合搜索输入 VEYRUI，点击按钮显示 VEYRUI；追光案例及配置开关仍存在。
- 浮雕官方复合案例搜索按钮 radius 0px 13px 13px 0px，margin 0px，图标垂直居中。
- 玻璃官方复合案例搜索按钮 radius 0px 10px 10px 0px，margin 0px；图标中心与按钮中心偏差 [0,0] px。
- 玻璃 AI 入口点击后实际打开规范抽屉，关闭正常。
- Impeccable shot：实际桌面/手机截图，保留在 /private/tmp/veyra-theme-toolbar/。

## 边界
本轮不重构分类、主题架构、命令搜索组件或其他页面。未对所有配色、全部输入状态和每个主题栏目逐项回归；不宣称全站视觉验收。未部署、未提交 Git。
