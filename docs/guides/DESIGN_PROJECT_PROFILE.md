# 给视觉设计 Chat 的 Project Profile

| 快照字段 | 本次导出值 |
| --- | --- |
| profileId / revision | veyra-flat-glass / 2 |
| contractVersion / 产物标准 | 1 / UI Kit Showcase v1.2 |
| 适用范围 | 现有 flat-glass 主题的视觉样板与 Showcase；其他主题需另行核对主题专属部分 |
| 项目包 | @veyra-ui/core 与 @veyra-ui/theme-flat-glass 0.3.1 |
| 已安装环境 | Vue 3.5.44、TypeScript 5.7.3、Vite 6.4.5、Element Plus 2.14.7、@element-plus/icons-vue 2.3.2 |
| 外观矩阵版本依据 | coverage 的 sourceFingerprint 为 `232de2a4894eb6238612399e829b9ae7bb21a25179dd904696c799ac8226e94c` |

**发给 Chat 时**，随本页附上 [UI Kit v1.2 正文](../design-system/UI_KIT_SHOWCASE.md)、本次用户参考和涉及物料的参数或配方摘录。Chat 可以离线使用下表。若某个具体值或状态缺少资料，请标为待映射，由 Codex 核对。

| 设计涉及的事项 | Chat 需要知道的项目约束 |
| --- | --- |
| 组件和封装 | 表单、树、选择器、弹窗使用 Element Plus 原组件。宿主已全局注册；Select 用 v-model 与 el-option，Tree 用 data 和 node-key。键盘、焦点、禁用态和弹层挂载沿用实际 API。MaterialShowcaseContainer 提供预览、工具栏、详情面板；FoundationSection、FoundationTokens、GallerySample 分别承接基础样张、参数和组件实例。 |
| Tokens 与 CSS | JSON 保存设计意图，CSS 适配器目前手工维护。Core 尺度使用 --uds-*，主题角色与材质使用 --fg-*，Element Plus 的 --el-* 消费映射。例如 --el-color-primary 引用 --fg-accent-primary，--fg-radius-compact 引用 --uds-radius-compact。作用域含根节点和 [data-palette]；传送到 body 的浮层在实际挂载点验收。 |
| 包边界 | Native CSS 独立于框架，Element Plus 为可选 peer。保持包名、公开导出、组件 Props / Events / Slots、主题 ID、路由和选择器兼容。加载顺序为 Element Plus 基础 CSS → 主题 /css → /element-plus → /css/palettes/*.css。公开数据入口包括 /tokens、/metadata、/coverage、/schema/theme、/schema/component。 |
| 配色与材质 | smoked、rose、polar-lavender 为三个平级配色，共享一套组件。Flat Glass V5 的七层背景按既定次序，左上和右下亮，另两角暗，无背景模糊。独立物件与较大弹层可用完整玻璃，表单触发器用凹槽，短列表弹层使用不透明轻表面。新主题另定材质策略。 |
| 外观边界 | 当前 EP Button 仅 Solid，Native Button 支持 Solid 与 Glass。ElCard 可切换；ElSelect 的 Solid 覆盖触发器及选项浮层，Glass 排除；Dialog 的玻璃仅作用于面板。其他组件请向 Codex 索取矩阵对应行。区分“设计适用”“已实现”“已在浏览器验证”。 |
| 字体、图标与动效 | 已有 Inter、DM Mono 和中文回退策略；UI 图标使用 Element Plus Icons。材质与装饰优先用 CSS，动效支持 prefers-reduced-motion。现有 Showcase 没有直接引入专用动画播放器。参考图和验收截图仅用于比对；交付的开发物料不新增位图或独立 SVG 资产。 |
| 目录 | 九项 Foundations、主题独有 Style Materials、Element Plus 七类 Components、具有独立复用接口的 Extended Components。旧称 Style-Extended Components；组合和业务样例归 Patterns & Examples。当前官方目录口径为 82 项，78 项组件预览，4 项指向 Foundations。 |

**Codex 维护方式。** 生成或更新快照时，按[能力路由](AGENT_ROUTING.md)核对已安装版本及调用位置，从[包清单](../../packages/theme-flat-glass/package.json)、[主题数据](../../packages/theme-flat-glass/tokens/theme.tokens.json)及[覆盖矩阵](../../packages/theme-flat-glass/components/coverage.json)提取本任务相关项。锁文件、封装、主题策略、矩阵指纹或产物标准变化时复核差异，影响交接内容就递增 revision，保存旧导出副本供已有交接包引用。可附所需 Token 的路径、数值、单位和配方层序摘录。导出范围限于上述设计信息，省略环境变量、账号、发布配置及源码整包。
