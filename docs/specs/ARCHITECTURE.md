# 目标架构设计（VEYRUI Target Architecture）

> **职责边界**：定义 VEYRUI Monorepo 的分层结构、包依赖方向、唯一数据流、Showcase 路由与独立 NPM 交付架构。不重复定义分类字典细节或组件组合规则。

---

## 1. 架构总原则

1. **开发一体化，交付独立化**：单仓库管理核心基准（`@veyra-ui/core`）、独立共享交互动效包（`@veyra-ui/effects`）、多个独立主题包（`@veyra-ui/theme-<name>`）与官方展示站点；外部项目既可单独安装 `@veyra-ui/effects` 使用动效，也可安装一个或多个主题包并共享同一兼容版本的 `@veyra-ui/effects`。
2. **单一事实源（SSOT）**：
   - 分类字典唯一源：`packages/core/taxonomy/ui-theme-taxonomy.json`（非组件目录沿用既有分类，组件下采用官方七组与项目三组）；
   - 共享交互动效唯一源：`packages/effects/registry.json` 与 `packages/effects/src/`（独立发布为 `@veyra-ui/effects`）；
   - 主题物料唯一源：各主题包的 `theme-manifest.json` + `tokens/` + `capabilities.config.json`。
3. **Vue 3 + Element Plus 单平台主题一体化**：各主题包（`@veyra-ui/theme-<name>`）直接以 `vue` 和 `element-plus` 为对等依赖，通过 `@veyra-ui/core/vue` 与 `@veyra-ui/core/element-plus` 统一扩展并导出自己的 `V*` 组件与内置动效逻辑，同时保留 `@veyra-ui/effects` 独立算法零内联复用。
4. **渲染与数据强一致**：Showcase 页面导航、二级分组标题、侧栏目录、预览载体与代码映射均直接由清单与注册表生成，消除手写平行结构与“名实分离”。

各主题组件的封装及 CSS 与浮层约定见 [组件与主题 CSS](COMPONENTS_AND_THEME_CSS.md)。

### 主题挂载

全页应用在 `<html>` 根节点初始化 `data-veyra-theme`（主题家族）与 `data-theme`（家族内配色或明暗）；局部多主题并存预览容器仍使用 `.veyra-flat-glass[data-theme="..."]` 或 `.veyra-soft-relief[data-theme="..."]`。
官网壳层及公共页面自身（`/`、`/themes`、`/interaction-motion` 公共实验台面板、`/guides/integration`）统一挂载 `@veyra-ui/theme-soft-relief` 并消费其导出的 `V*` 组件，不得混用其他主题包控件；具体主题的预览舞台仅在局部隔离容器内呈现目标主题风格。
Flat Glass 的 Element Plus 控件统一使用实底表面，不提供 Glass / Solid 外观选项；原生玻璃材质资产保持独立。

---

## 2. Monorepo 分层与包边界

```text
veyra-design-system/
├── packages/
│   ├── core/                     # @veyra-ui/core（公开基础包）
│   │   ├── taxonomy/             # 权威分类字典（5 大一级分类 + 47 个二级分类）
│   │   ├── tokens/               # 风格无关基础 Token（间距、字阶、圆角、动效基准）
│   │   ├── css/                  # --uds-* 基础 CSS 变量
│   │   └── schemas/              # taxonomy / theme-manifest / theme-extension / core.tokens Schema
│   │
│   ├── effects/                  # @veyra-ui/effects（独立可发布共享交互动效 NPM 包，零外部依赖）
│   │   ├── registry.json         # 共享能力唯一注册表（含 Parameter Schema v2、预设与依赖图）
│   │   ├── schemas/              # capability-registry.schema.json
│   │   └── src/                  # 纯 ESM + 按需子路径 CSS 交互/物理/光影算法 + 组合校验引擎 + 类型声明
│   │
│   ├── theme-flat-glass/         # @veyra-ui/theme-flat-glass（独立主题包：Dark Minimal Glass）
│   ├── theme-soft-relief/        # @veyra-ui/theme-soft-relief（独立主题包：Soft Relief 柔感浮雕）
│   └── theme-<future>/           # 后续独立主题包（同构契约）
│
├── apps/
│   └── showcase/                 # @veyra-ui/showcase（Vue 3 + TS + Vite 官网与设计实验台）
│
├── scripts/                      # 构建期打包、覆盖矩阵、校验器发布与部署脚本
├── tests/                        # 分类校验、共享能力打包、组合验证、元数据与工程卫生门禁
└── docs/                         # 零重叠新规范体系（specs/）与通用工程指南（guides/）
```

### 依赖方向（严格单向）

```text
apps/showcase
  ├── @veyra-ui/core (taxonomy, tokens, schemas)
  ├── @veyra-ui/effects (实验台与公共组件直接消费真实共享动效包)
  ├── @veyra-ui/theme-* (主题 CSS、Element Plus 适配器、清单与轻量能力适配层)
  └── Vue 3 / Vue Router / Vue I18n / Element Plus / Element Plus Icons

@veyra-ui/effects（独立 npm 交付产物，可脱离任意主题单独安装）
  ├── dependencies: {}（零外部依赖，框架无关）
  ├── sideEffects: ["**/*.css"]（原生支持按需子路径引用与 Tree Shaking）
  └── exports: ".", "./css", "./<effect>", "./<effect>.css", "./registry", "./schema", "./utils", "./composition-check"

@veyra-ui/theme-<name>（独立 npm 交付产物）
  ├── dependencies: { "@veyra-ui/core": "...", "@veyra-ui/effects": "^...", "element-plus": "2.14.7", "@element-plus/icons-vue": "^2.3.2" }
  ├── peerDependencies: { "vue": "^3.5.13" }
  ├── style.css / dist/icons.{mjs,d.mts} / skill/  ← 统一单行样式入口、锁版本图标导出与随包外发 AI 约束 Skill
  ├── dist/components/           ← 本主题封装的 V* Vue 3 组件（内置主题动效与专属逻辑）
  └── dist/capabilities.{mjs,d.mts,css}  ← 仅保留主题预设与 @veyra-ui/effects/<subpath> 按需引用（零内联重复）
```

---

## 3. L1–L4 四层资产漏斗与主题包标准目录契约

VEYRUI 分类字典` 五大类的前提下，工程交付按四层严控包体积与复刻保真度：

| 架构层 | 对齐分类 | 工程落位 | 是否打入主题 NPM 包 | 职责边界 |
| --- | --- | --- | :---: | --- |
| **L1 视觉基因** | `foundations` + `materials` | `packages/theme-<id>/{tokens,css}` | **是** | 色板/明暗双模式、字阶、间距、尺寸、边框、静态材质配方 |
| **L2 公共交互动效** | `interaction-motion` | `packages/effects/` + 主题 `dist/capabilities.*` | **仅轻量参数适配层** | 跨主题可复用动效统一写入 `@veyra-ui/effects`；纯 CSS 态与主题切色插值降为 `ATTACHED` |
| **L3 通用组件皮肤** | `components` | `packages/theme-<id>/css` + `adapters/element-plus/` | **是** | 黄金判别标准「换掉业务文案后依然成立」：含 Element Plus 后台组件皮肤与高频通用件（分组筛选侧栏、搜索框、按钮、卡片壳、弹窗壳、主题切换器、命令面板等） |
| **L4 场景样板间** | `page-templates` | `apps/showcase/src/scenes/<scene>/` | **否（零业务污染）** | 收容强业务拼接（会员定价、支付核验、账号订单等）与整页搭配氛围，Showcase 通过 `?raw` 提供全屏体验与按区块源码复制 |

每个主题包 `packages/theme-<name>/` 对外遵循统一契约：

| 路径 | 职责 |
| --- | --- |
| `theme-manifest.json` | 主题全部物料的唯一权威清单（遵循 5 大分类 + 47 个二级分类） |
| `tokens/theme.tokens.json` & `tokens/palettes/*.json` | 主题设计意图、设计语言定义、视觉锁与平级配色 Token |
| `css/index.css` & `css/palettes/*.css` | 框架无关原生 CSS 配方与 `data-palette` 配色作用域 |
| `capabilities.config.json` | 本主题引用的共享能力 ID、主题专属参数与适用载体 |
| `dist/capabilities.{mjs,d.mts,css}` & `dist/capabilities-manifest.json` | 构建期生成的轻量参数适配层（通过 `@veyra-ui/effects/<subpath>` 按需引用，不内联引擎源码）与引用清单 |
| `adapters/<library>/index.css`（可选） | 第三方组件库 CSS 适配层（不内置组件库） |
| `theme-extension-plan.json`（可选） | 设计语言分析、组件能力适配矩阵与发散规划 |
| `components/coverage.json` & `validator/`（可选） | 适配覆盖矩阵与离线组合校验器 |

---

## 4. Showcase 信息架构与路由模型

Showcase 分为两层展示面与三大核心业务域：

| 路由 | 定位 | 数据驱动来源 |
| --- | --- | --- |
| `/` | 品牌展示落地页（独立全屏布局） | 静态品牌呈现，主入口进入 `/themes` |
| `/themes` | 主题目录 | 汇总所有已注册主题的 `theme-manifest.json` |
| `/themes/<themeId>/components` | 主题 UI Kit（严格 5 大分类动态导航） | 直接消费 `<themeId>/theme-manifest.json` + `@veyra-ui/core/taxonomy` + `<themeId>/dist/capabilities.*` |
| `/interaction-motion` | **全局共享交互与动效设计实验台**（公开顶栏入口，非主题第 7 分类） | 直接消费 `@veyra-ui/effects` 与 `@veyra-ui/effects/registry` + 权威 13 个 `interaction-motion` 二级分类 |
| `/guides/integration` | 平台接入与第三方组件库适配器合并指南 | 文档、覆盖矩阵统计与实时适配说明 |

---

## 5. 构建与交付流水线

1. **主题能力适配层生成**：`node scripts/build-theme-capabilities.mjs` 计算传递依赖闭包 → 校验参数边界与 `dependencies["@veyra-ui/effects"]` 声明 → 生成仅包含 `@veyra-ui/effects/<subpath>` 按需导入与主题参数绑定的 `dist/capabilities.{mjs,d.mts,css}` → 保证主题包零引擎源码与 CSS 重复。
2. **静态门禁**：`pnpm check:design-system` 运行分类一致性、共享能力打包、组合校验、元数据与工程卫生测试。
3. **应用构建与部署**：`pnpm build` 产出 `apps/showcase/dist` 静态 SPA，经云效 Flow 与 ECS 原子符号链接发布（详见 [DEPLOYMENT.md](../guides/DEPLOYMENT.md)）。
