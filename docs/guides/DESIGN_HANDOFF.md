# VEYRUI 主题交接与集成契约

本文定义通用 UI 主题分类包（由 `ui-theme-classification` Skill 产出）进入 **VEYRUI** 仓库后的工程交接边界、处理步骤与验收标准。

## 1. 职责隔离

| 环节 | 权威归属 | 产出物 | 禁止越界 |
|---|---|---|---|
| **UI 复现** | 上游视觉/前端复现任务 | 原始可运行样板、参考定位 | 不修改 VEYRUI 项目治理 |
| **UI 主题分类** | 通用 `ui-theme-classification` Skill | 标准化六分类包（`theme-profile.json`、`source-inventory.json`、`manifest.json`、`relationships.json`） | 不写入 VEYRUI 工程迁移、共享注册、构建或扩展逻辑 |
| **VEYRUI 工程集成** | `.agents/skills/veyra-theme-integration/SKILL.md` | 主题包配置、共享能力绑定、六分类 Showcase 集成与内联产物 | 不降低原始复刻精度，不虚构未观察实现 |
| **主题衍生与扩展** | [THEME_EXTENSION.md](../design-system/THEME_EXTENSION.md) | 设计语言分析、能力适配矩阵、发散组件与组合校验 | 不覆盖已验收的 `reconstructed` 原始复刻物料 |

## 2. 标准输入契约

VEYRUI 仅接收符合 `ui-theme-classification` 输出契约的目录，至少包含：

- `theme-profile.json`：主题身份、视觉/交互/动效/空间语言及 `unknowns`。
- `source-inventory.json`：原始文件与参考来源清单及访问限制。
- `manifest.json`：六大一级分类的唯一权威资产表（`id`、`category`、`subcategory`、`implementationStatus`、`reusePotential`、`evidenceType`、`sourceRefs`、`implementationRefs`、`details`）与 `coverage`、`unresolved`。
- `relationships.json`：资产间设计关系（`USES` / `VARIANT_OF` / `COMPOSED_OF` / `APPLIES_TO` / `NESTED_IN` / `COMBINES_WITH` / `MAY_CONFLICT_WITH` / `SIMILAR_TO`）。

## 3. 工程接入流程

执行 `.agents/skills/veyra-theme-integration/scripts/integrate-classification.mjs <package-dir>` 完成初筛与映射草稿，然后按以下步骤落地：

1. **校验分类唯一性与来源真实性**：确认每项资产具有唯一主归属与可追溯定位；将 `REFERENCE_ONLY` / `UNKNOWN` 与 `STANDALONE` / `EMBEDDED` 严格区分。
2. **盘点现有工程能力**：读取 `packages/shared-capabilities/registry.json` 与 `apps/showcase/package.json`（参见 [AGENT_ROUTING.md](AGENT_ROUTING.md)），不重复造轮子。
3. **共享能力等价性分析**：按分类、触发器（`triggers`）、运动模型（`motionModel`）与参数契约（`parameterContract`）比对，禁止仅按名称判定等价；决策复用、兼容扩展、新增共享能力或保留主题专属。
4. **双维度来源登记**：在主题 `theme-manifest.json` 中独立记录 `designSource`（`reconstructed` / `adapted` / `derived`）与 `implementationSource`（`shared` / `theme-specific`）。
5. **按需内联构建**：在 `capabilities.config.json` 写入主题参数，运行 `node scripts/build-theme-capabilities.mjs` 将所需共享能力及传递依赖打包至主题 `dist/`，确保最终消费者无需安装 `@veyra-ui/shared-capabilities`。
6. **Showcase 集成与组合校验**：由主题 `theme-manifest.json` 动态驱动六大分类目录（空类省略），同步运行外观矩阵与组合冲突校验。
7. **全链路验收**：通过 `pnpm check:design-system`、`pnpm typecheck`、`pnpm build`、离线 `npm` 包消费者测试及 Chrome 浏览器实测。
