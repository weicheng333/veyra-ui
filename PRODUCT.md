# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

前端工程师和设计师同等优先。前端工程师需要判断主题能否接入现有项目，并找到安装入口、依赖要求和可试用的示例；设计师需要比较主题的设计语言、组件状态与适用场景，判断哪套主题适合当前项目。

## Product Purpose

Veyra UI 是框架无关、主题可独立发布的 UI 设计系统。官方 Showcase 把主题浏览、真实预览和接入指引放在同一条路径上。首要成功标准是：用户能快速选定并接入一套适合项目的主题。单项组件和动效的探索与复用服务于这条主路径。

## Positioning

同一套分类和物料语义帮助用户比较不同主题；选定后可以独立引入主题包，不必沿用 Showcase 的技术栈。跨主题共享的交互动效由独立的 `@veyra-ui/effects` 交付，主题保留自己的预设和适用规则。第三方组件库适配是可选入口，不是使用主题的前提。

## Operating Context

典型路径：从主题目录比较候选主题，在主题页试玩组件并检查状态，再通过「快速开始」和代码示例完成接入。Showcase 同时提供交互与动效实验台，供用户比较预设和参数。网站使用 Vue 3、TypeScript 和 Vite；这不构成主题使用方的框架要求。

## Capabilities and Constraints

- 主题清单和共享能力注册表是展示内容的依据。按仓库权威分类呈现物料，来源只标注、不另立分类；空分类隐藏。
- 主题 CSS 与共享动效保持框架无关；各主题通过轻量参数层引用共享动效，不重复打包共享引擎。
- 页面模板按实际需求提供，不为填满目录制造样例。
- 保留已验收的主题视觉锁，未经明确审查不改动 Flat Glass V5 的锁定材质参数。具体约束以仓库规范为准。

## Evidence on Hand

- `apps/showcase/src/router/index.ts`：主题目录、Flat Glass 与 Soft Relief 主题页，以及共享交互与动效入口。
- `packages/theme-*/theme-manifest.json`、`packages/effects/registry.json`：可追溯的物料与共享能力。
- `docs/specs/ARCHITECTURE.md`、`docs/specs/TAXONOMY_AND_SHOWCASE.md`：包边界、分类与展示契约。
- 暂未设定选型耗时或接入转化率的量化目标。

## Product Principles

1. 先帮助用户做主题选择，再按需深入单项物料。
2. 让真实预览支撑比较，让安装说明和示例接住选型决定。
3. 同时说清设计差异和工程接入代价，不让一类用户替另一类用户翻译。
4. 保持展示、清单、代码示例与可引入的包一致。
