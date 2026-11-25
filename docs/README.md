# Veyra 文档索引

| 想了解什么 | 从这里开始 |
| --- | --- |
| 视觉 Chat 与 Codex 如何交换资料、校准和验收 | [交接契约](guides/DESIGN_HANDOFF.md) · [项目快照](guides/DESIGN_PROJECT_PROFILE.md) · [模拟样例](guides/DESIGN_HANDOFF_EXAMPLE.md) |
| 开工前该读哪些规范、复用哪些实现 | [按任务查规范与能力](guides/AGENT_ROUTING.md) |
| 官网、主题包和适配器如何组织 | [设计系统架构](architecture/ARCHITECTURE.md) |
| UI Kit、Foundations、组件、主题遵循哪些规则 | [UI Kit Showcase v1.2 产物规范](design-system/UI_KIT_SHOWCASE.md) · [实现规则与 Agent 流程](design-system/UI_KIT_IMPLEMENTATION.md) |
| Flat Glass 如何组合、适配哪些组件 | [材质分层](design-system/MATERIAL_TIERS.md) · [页面组合指南](design-system/AI_COMPOSITION.md) · [适配器覆盖](design-system/ADAPTER_COVERAGE.md) |
| 如何启动项目或部署 | [本地开发](guides/LOCAL_DEVELOPMENT.md) · [部署](guides/DEPLOYMENT.md) |
| 如何接入不同框架与第三方组件 | [平台接入](guides/PLATFORM_USAGE.md) · [第三方适配器接入](guides/THIRD_PARTY_ADAPTERS.md) |
| 当前项目状态和后续工作 | [项目上下文](planning/PROJECT_CONTEXT.md) · [路线图](planning/ROADMAP.md) |
| Flat Glass v1.2 各产物的归属与保留情况 | [逐项迁移审计](reports/UI_KIT_V1_2_MIGRATION.md) |

## 运行与工程验收

- `pnpm check:design-system` 检查设计契约、词元一致性、适配覆盖清单和组合规则；`pnpm check:design-system:browser` 验证生产 Showcase 并生成截图。[验收范围](design-system/UI_KIT_IMPLEMENTATION.md#验证清单) · [复测与人工检查](../tests/fixtures/visual-baseline.md)
- [部署与发布](guides/DEPLOYMENT.md) · [ICP 备案](guides/ICP_FILING.md)
- [Token 与组件质量阶段记录](reports/COMPONENT_QUALITY.md)
- [主题与组合校验验收](reports/DESIGN_SYSTEM_VERIFICATION.md) · [D11 父级材质判断变更](reports/architecture/CHANGE_REQUEST_D11_PARENT_CONTEXT.md)
