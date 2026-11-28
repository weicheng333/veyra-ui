# 主题衍生与扩展规范（Theme Derivation & Extension）

本文规范在完成 UI 主题分类与基础集成后，如何基于该主题既有设计语言进行标准组件适配、发散组件设计、组合冲突校验与来源追踪。

## 1. 设计语言分析（输入前提）

任何扩展开始前，必须在主题包内建立 `theme-extension-plan.json`（受 `packages/core/schemas/theme-extension.schema.json` 校验），分析九项维度：
1. 色彩语言（Palette 切换边界、物理色与语义色分离）
2. 字体语言（主字体、等宽字体、字阶与回退）
3. 视觉材质语言（表面层级分配与禁用红线）
4. 光影与空间层级（光照方向、内缘、阴影与是否允许模糊）
5. 交互行为（悬停、聚焦、按压与禁用反馈）
6. 动效规律（基础时长、物理阻尼性格与减弱动效降级）
7. 组件设计语言（第三方组件库 API 兼容与覆盖边界）
8. 布局及页面风格（画布所有权、留白节奏与响应式断点）
9. 适用场景与硬性约束（明确禁止破坏的已验收视觉锁）

## 2. 标准组件适配矩阵（Material × Capability × Component）

- 表面外观适配继续复用 [COMPONENT_APPEARANCE.md](COMPONENT_APPEARANCE.md) 与 `scripts/build-coverage.mjs`。
- 交互与动效能力适配记录在 `theme-extension-plan.json` 的 `capabilityAdaptationMatrix`，逐组件判定：
  - 支持的外观与共享能力；
  - 明确排除的能力与设计理由（例如高密度表单输入与表格排除磁吸与扫光，防止视觉干扰与几何偏移）；
  - 不适合的能力严禁强行附着。

## 3. 发散组件设计约束

基于主题独特材质与共享能力进行发散设计时：
- 允许方向：现有组件变体（归原组件）、系统功能组件（如 `components.system.theme-switcher`）、复合与业务场景组件（如 `components.business.device-control-panel`）、布局区块与页面模板。
- **优先复用**：必须优先复用项目已有 Element Plus 组件、Element Plus Icons、主题 CSS 配方与共享能力，禁止机械复制样式或无意义扩充组件数量。
- **归属不变**：发散产物仍然严格归入 `ui-theme-classification` 六大分类，不另立“创意组件”或“风格扩展”平行目录。

## 4. 组合与嵌套校验机制

独立组件通过验证不代表组合后一定成立，必须通过以下两层组合校验：
1. **材质与浮层挂载校验**：复用主题包自带的 `proposal-2` 组合校验器（验证玻璃嵌套、浮层挂载点与输入/动作配对）。
2. **共享能力与运动叠加校验**（`packages/shared-capabilities/src/composition-check.mjs`）：
   - 同节点 `::after` 伪元素冲突（`scan-light`、`laser-glow`、`pointer-glow` 互斥于同一 DOM 节点）；
   - 父子磁吸运动叠加冲突（禁止磁吸容器嵌套磁吸子元素）；
   - 玻璃叠玻璃视觉噪音警示；
   - `pointer-glow`（`overflow: hidden`）与非 teleported 内联浮层的裁剪警示；
   - 减弱动效下静态焦点与语义状态保留检查。

禁止全局一刀切禁用材质嵌套或动效组合，应结合实际渲染与组合规则做出分层判断（例如外层单层 V5 Glass + Pointer Glow、内层降级 `.fg-surface` + Element Plus 控件、叶节点独立磁吸操作按钮）。

## 5. 双维度物料来源追踪

每个主题的 `theme-manifest.json` 对每条资产独立记录两项来源属性：

| 维度 | 可选值 | 含义 |
|---|---|---|
| **设计来源（`designSource`）** | `reconstructed` / `adapted` / `derived` | 原始参考复现 / 基于原有能力标准适配 / 基于主题设计语言发散产生 |
| **工程实现来源（`implementationSource`）** | `shared` / `theme-specific` | 引用共享能力层（必填 `capabilityId`） / 主题专属实现 |

发散物料（`derived`）严禁覆盖、改写或破坏任何已验收的原始复刻物料（`reconstructed`）。
