# Veyra Design System 文档索引

## 核心架构与规范（`docs/specs/`）

每份规范承担单一职责，彼此零重叠：

| 文档 | 核心内容 |
| --- | --- |
| [ARCHITECTURE.md](specs/ARCHITECTURE.md) | Monorepo 分层、包边界、依赖方向、单一数据流与发布交付架构 |
| [TAXONOMY_AND_SHOWCASE.md](specs/TAXONOMY_AND_SHOWCASE.md) | 5 大一级分类 + 54 个二级分类（已裁剪布局与区块、动效参数）、主题清单契约、统一分组渲染与门禁规则 |
| [SHARED_CAPABILITIES.md](specs/SHARED_CAPABILITIES.md) | 共享交互与动效引擎、参数 Schema、`/interaction-motion` 实时实验台与按需打包 |
| [THEME_EXTENSION.md](specs/THEME_EXTENSION.md) | 主题设计语言分析、标准组件适配、发散组件设计、组合冲突校验与已验收视觉锁 |
| [REBUILD_PLAN.md](specs/REBUILD_PLAN.md) | 旧规范清理记录、有效工程资产盘点与后续三阶段实施计划 |

## 工程与运维指南（`docs/guides/`）

| 文档 | 核心内容 |
| --- | --- |
| [LOCAL_DEVELOPMENT.md](guides/LOCAL_DEVELOPMENT.md) | 本地环境搭建与开发命令 |
| [DEPLOYMENT.md](guides/DEPLOYMENT.md) | 云效 Flow 流水线、ECS 原子切换、健康检查与回滚契约 |
| [ICP_FILING.md](guides/ICP_FILING.md) | 域名备案操作手册 |
| [PLATFORM_USAGE.md](guides/PLATFORM_USAGE.md) | Web / Vue / React 及多平台使用说明 |
| [THIRD_PARTY_ADAPTERS.md](guides/THIRD_PARTY_ADAPTERS.md) | 第三方组件库适配器接入说明 |
