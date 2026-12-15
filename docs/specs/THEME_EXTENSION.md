# 主题衍生、组件适配与组合验证规范（Theme Extension）

> **职责边界**：规定在主题基础物料与共享能力就绪后，如何进行设计语言分析、标准组件库适配、发散组件设计、材质/嵌套/动效组合校验以及已批准主题视觉锁保护。AI 执行新主题分析、参数调校与合规构建时应遵循工作区 Skill：[veyra-theme-onboarding](../../.agents/skills/veyra-theme-onboarding/SKILL.md)，并严守本规范与分类字典的审计和白名单约束。

---

## 1. 设计语言分析（衍生前提）

主题扩展前需在主题包内维护 `theme-extension-plan.json`（受 `packages/core/schemas/theme-extension.schema.json` 校验），明确九项主题特征：
1. 色彩语言（平级 Palette 边界、物理色与语义强调色分离）
2. 字体与排版语言（字阶、字重与回退栈）
3. 视觉材质语言（表面层级分配与禁用红线）
4. 光影与空间层级（光照方向、内缘、阴影与是否允许背景模糊）
5. 交互行为反馈（悬停、聚焦、按压与禁用）
6. 动效物理性格（时长、阻尼曲线与减弱动效回退）
7. 第三方组件库适配边界（保留官方 API，独立 CSS 适配器）
8. 空间节奏与响应式断点
9. 不可破坏的已验收视觉锁

---

## 2. 主题组件 CSS 与动效选择

主题在自身的组件 CSS 中直接实现状态与材质，不维护材质适配矩阵。CSS 接入规则见 [COMPONENTS_AND_THEME_CSS.md](COMPONENTS_AND_THEME_CSS.md)。

1. **动效按需接入**：主题专属效果由主题实现；可复用算法按 DOM 挂载点引入独立动效包。对需支持组件级动态切换的核心交互组件，统一接入 `@veyra-ui/core/motion` 的 `createComponentMotionEnhancer`、`WithMotionEffect` 与按需异步 `motion-loaders.ts`，统一暴露 `motionEffect`（不得占用 EP 原生 `effect`）并接入 Showcase `<ComponentMotionSwitcher>`。
2. **API 与挂载保真**：不修改第三方组件库（Element Plus）原生 Props / Events / Slots / 键盘模型；浮层组件（Dialog / Drawer / Select / Popover 等）必须在真实挂载点（`body` / teleported popper）验证配色作用域与可读性；每个原创衍生组件必须提供真实可运行实现、完整 Props / Events / Slots、材质与动效引用关系以及可折叠开发映射。
3. **消费端推荐场景同步**：主题每新增标志性组件、模式切换器形态或新支持 `motionEffect` 的组件，须同步补充到 `packages/core/skills/veyra-ui-consumer/` 对应推荐指南（写明典型身份与适用场景，同时明确支持业务按需扩展）并执行 `node scripts/sync-consumer-skill.mjs`。

---

## 3. 发散组件设计边界

1. **归属统一**：主题组件归入「组件」一级目录下的十个分组，以官方分类与项目字典裁定归属，禁止另建平行目录。
2. **优先复用**：优先组合现有 Element Plus 组件、Element Plus Icons、主题 CSS 配方与共享能力，不为凑数量重复造轮子。
3. **双维度来源追踪**：每项物料在 `theme-manifest.json` 独立记录：
   - `designSource`：`reconstructed`（原始复现） / `adapted`（标准适配） / `derived`（主题发散）；
   - `implementationSource`：`shared`（共享能力实现，必填 `capabilityId`） / `theme-specific`（主题专属实现）。
   - `derived` 物料严禁覆盖或破坏已验收的 `reconstructed` 物料。

---

## 4. 组合与嵌套验证机制

独立物料验收通过不代表组合后一定成立，必须通过两层自动化 + 浏览器组合验证：

1. **材质与浮层层级校验（主题包 `validator`）**：
   - 独立物件使用单层完整玻璃；嵌套内容降级为安静表面（`.fg-surface`）；输入与常规操作使用凹槽/平面表面；
   - 验证内联挂载与 `body` / portal 浮层挂载的材质与配色一致性。
2. **交互动效与材质组合冲突校验（`packages/effects/src/composition-check.mjs`）**：
   - 同节点 `::after` 伪元素互斥（`scan-light`、`laser-glow`、`pointer-glow` 禁止叠加在同一 DOM 节点）；
   - 禁止父子两层同时启用 `magnetic`（防止位移累加与指针抖动）；
   - 检测玻璃叠玻璃视觉噪音；
   - 检测 `pointer-glow`（`overflow: hidden`）裁剪非 teleported 内联浮层的风险；
   - 验证 `prefers-reduced-motion` 下静态焦点与语义状态完整保留。

---

## 5. 已批准主题视觉锁（Flat Glass V5）

以下参数为 Dark Minimal Glass（`@veyra-ui/theme-flat-glass`）已视觉验收的不可破坏约束，未经明确审查不得改动：

- **V5 平面玻璃本体**：保留精确的七层背景层序；对角光照为**左上与右下亮、右上与左下暗**；右下角保留小范围表面光；**严禁开启 `backdrop-filter`**。
- **平级三配色**：`smoked`（默认）、`rose`、`polar-lavender`（签名渐变 `linear-gradient(110deg, #E8EDF7 0%, #BCC8E6 55%, #9299C9 100%)`）为完全平级的 `data-palette` 配色作用域；`css/palettes/smoked.css` 保留完整默认变量重置以支持嵌套切换。
- **物理金属色独立**：金属高光（`--fg-card-chip-*`）保持物理金属质感，不随语义强调色漂移。
- **悬停与聚焦**：中性烟熏光晕（`--fg-hover-glow` / `--fg-focus-glow`），聚焦明显强于悬停且不污染玻璃本色。

---

## 6. 已有源码主题的入库裁决与高保真迁移约束

当外部主题提供分类包与一方源码（`source/`）时，**上游分类包仅作为全量源码审计台账**，进入 VEYRUI 必须经过入库裁决并遵守以下五条红线：

1. **先裁决再入库（Audit ≠ Catalog）**：
   - 主题切色插值、单组件纯 CSS 悬停/淡入态、开关内部局部细节等非独立能力，在 `classification-trace.json` 中记为 `ATTACHED` 归回所属基础规范或组件，**严禁塞入 `interaction-motion` 交互库**；
   - 换掉业务文案后不再通用的强业务面板（如会员充值、支付核验、账号订单）不打入主题 NPM 包，归入 Showcase L4 场景样板间并通过 `?raw` 公开源码；
   - 换掉业务文案后依然通用的高频控件（如分组筛选侧栏、内凹搜索框、卡片壳、主题切换器）保留在 L3 主题 NPM 包内并同步补充 Element Plus 适配器。
2. **公共动效先沉淀进 `@veyra-ui/effects`**：凡具备跨主题复用价值的独立动效（如交互轮廓流光 `lumen-rim`、双向跑马灯 `marquee`、横向吸附滚动 `shelf-scroll`），先写入 `packages/effects/` 并接入 Motion Studio，再由主题通过 `capabilities.config.json` 传参引用。
3. **样式层直迁（Scope, Don't Rewrite）**：通用基础与材质 CSS 直接以原源码为底本做根作用域隔离，保留原始色温插值与投影公式，禁止手写精简替代版。
4. **统一主题页骨架红线**：Hero 副标题仅描述设计风格与适用场景（严禁出现文件名、迁移过程或数量统计日志）；配色/明暗切换器固定置于分类导航栏右侧工具位；基础规范全部通过通用可视化渲染器自动呈现，严禁留文字空壳。
5. **标志性交互实测**：浏览器验收必须实测原版核心交互手感与预览舞台隔离，确保官网壳体与多主题预览舞台互不串色。
