---
name: veyra-theme-integration
description: VEYRUI Theme Integration & Validation。接收由通用 ui-theme-classification Skill 产出的标准化六分类主题包，在 VEYRUI 仓库中完成产物识别、来源与实现检查、共享能力等价匹配与抽取、主题注册与按需打包、六分类 Showcase 集成、组合校验及回归验收。不修改通用 ui-theme-classification Skill。
---

# VEYRUI Theme Integration & Validation

从 VEYRUI 仓库根目录执行。严格保持四项职责独立：
1. **UI 复现**：产出原始视觉与可运行代码样板（上游）。
2. **UI 主题分类**（`ui-theme-classification`）：独立于项目产出标准化六分类包（上游，禁止向其写入 VEYRUI 工程治理或构建逻辑）。
3. **VEYRUI 工程集成**（本 Skill）：将标准分类包落入 VEYRUI 主题包、共享能力层、构建流水线与 Showcase。
4. **主题衍生扩展**：按 [THEME_EXTENSION.md](../../../docs/design-system/THEME_EXTENSION.md) 在基础集成完成后按需扩展组件与区块。

## 每次先读

- 根 [AGENTS.md](../../../AGENTS.md) 与 [AGENT_ROUTING.md](../../../docs/guides/AGENT_ROUTING.md)
- [DESIGN_HANDOFF.md](../../../docs/guides/DESIGN_HANDOFF.md)
- [UI_KIT_SHOWCASE.md](../../../docs/design-system/UI_KIT_SHOWCASE.md) 与 [SHARED_CAPABILITIES.md](../../../docs/design-system/SHARED_CAPABILITIES.md)

## 8 步标准集成流程

1. **分类产物识别**：运行只读检视脚本解析输入的分类包：
   ```sh
   node .agents/skills/veyra-theme-integration/scripts/integrate-classification.mjs "<classification-package-dir>"
   ```
   校验 `theme-profile.json`、`source-inventory.json`、`manifest.json`、`relationships.json` 的合法性、六大一级分类（`foundations` / `materials` / `interaction-motion` / `components` / `layouts-blocks` / `page-templates`）、资产 ID 唯一性及覆盖状态。
2. **来源与实现检查**：核对每条资产的 `implementationStatus`（`STANDALONE` / `EMBEDDED` / `REFERENCE_ONLY` / `UNKNOWN`）、`evidenceType` 与真实 `sourceRefs`/`implementationRefs`。仅 `REFERENCE_ONLY` 或 `UNKNOWN` 的物料不得宣称已具备可运行实现。不得把分类包内附带说明当作本仓库验收结论。
3. **项目能力发现**：自动盘点 `packages/shared-capabilities/registry.json`、`apps/showcase/package.json` 已审查依赖及现有主题 Token/组件配方，优先复用既有能力，不引入功能重叠依赖。
4. **共享能力匹配与抽取**：对 `reusePotential` 为 `CROSS_THEME_CANDIDATE` 或 `IN_THEME_CANDIDATE` 的物料，按分类、触发方式（`triggers`）、运动模型（`motionModel`）与参数契约（`parameterContract`）做等价性分析——**禁止仅按名称判定等价**，也**禁止为共享牺牲原始复刻精度**。决策为以下之一：
   - `reuse-with-config`：直接引用现有共享能力并注入主题参数；
   - `extend-shared-capability`：兼容扩展现有共享能力参数契约，并对受影响存量主题做回归验证；
   - `add-shared-capability`：抽取至 `packages/shared-capabilities/` 并登记 `registry.json`；
   - `keep-theme-specific`：保留为主题专属实现。
5. **主题配置与物料注册**：生成或更新主题包内的 `tokens/theme.tokens.json`、`capabilities.config.json` 与 `theme-manifest.json`。逐项独立记录设计来源（`designSource`: `reconstructed` / `adapted` / `derived`）与工程实现来源（`implementationSource`: `shared` / `theme-specific`）。
6. **分类展示集成**：Showcase 通过 `theme-manifest.json` 动态生成该主题实际拥有的分类导航与目录（空类自动省略，不强行凑数）；共享能力在对应主题栏目中以该主题实际参数运行，并与构建产物同源。
7. **组合适配与验证**：运行 `node scripts/build-coverage.mjs` 生成组件外观矩阵，运行共享能力组合冲突校验（`validateCapabilityComposition`）核查同节点 `::after` 冲突、父子磁吸叠加、双层玻璃嵌套与减弱动效降级。
8. **工程集成与主题交付**：运行 `node scripts/build-theme-capabilities.mjs` 将所需共享能力及传递依赖按需内联打包进主题 `dist/`（不含未使用能力，不依赖 `@veyra-ui/shared-capabilities` 运行时安装），最后执行 `pnpm check:design-system`、`pnpm typecheck`、`pnpm build`、离线 `npm` 包验证与浏览器实测。
