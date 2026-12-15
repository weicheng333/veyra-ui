# 特色组件与常用交互模式推荐指南（Signature & Pattern Components）

> **定位说明**：以下为各组件在典型业务身份下的**推荐首选方案（非硬性封死限制）**。实际开发中遇到新场景或衍生形态时，完全可以按业务需要合理扩展或组合，只需同时守住主题材质视觉锁（如 Flat Glass 禁用 `backdrop-filter`）、控件尺寸一致性与无障碍基础即可。

---

## 一、跨主题高频交互模式（推荐优先复用包内导出）

| 组件导出 | 典型推荐场景 | 接入要点与扩展空间 |
| --- | --- | --- |
| `VNavTabs` | 页面顶栏主导航、模块一级分区切换 | 传 `items`（`{ id, label, href }`）、`active-id` 与 `:link-component="RouterLink"`；自动管理 `aria-current="page"` 与主题激活条。可用于任意顶栏/子导航分区，不局限于网站头部。 |
| `VCatalogFilter` | 分类筛选条（`mode="flat"`）、侧栏折叠目录/文档索引（`mode="accordion"`） | 支持 `v-model`、`count` 计数角标、`searching` 自动展开命中组。侧栏筛选、资产分类、控制台二级目录均可按需延展复用。 |
| `VCommandPalette` | 全局 `⌘K` / `Ctrl+K` 命令搜索、外观模式与快捷跳转 | 传入分组命令 `items` 与插槽，内部复用当前主题 `VInput` 与键盘上下选择；可根据业务接入 AI 快捷指令、页面跳转或配置动作。 |

---

## 二、Soft Relief 特色与标志性组件（`@veyra-ui/theme-soft-relief`）

> 下列样式类名已内置于 `@veyra-ui/theme-soft-relief/style.css`（`css/source/lumen.css` 与 `css/components.css`），动态点阵与交互轮廓流光由 `@veyra-ui/theme-soft-relief/engine` 的 `mountSoftReliefLumen` 驱动。

| 组件 / 类名 | 推荐适用身份 | 最小用法与扩展建议 |
| --- | --- | --- |
| **点阵能力卡**<br>`.capability-grid` + `.capability` | AI 能力入口、模型/技能数量矩阵、核心指标/配额概览 | 在 `.capability` 内放 `.capability-copy > strong`（名称）与 `<span>48 PACKS</span>`（带数字文本）；页面挂载 `mountSoftReliefLumen(scope)` 后自动将数字渲染为 `3×5` 点阵数字并附加悬停轮廓流光。业务中也可扩展到「配额卡片、服务节点计数」等重点概览区（注意控制同屏发光卡数量以保持主次清晰）。 |
| **资源展示卡片**<br>`.portal-card` | 技能市场、课程目录、插件/模板商店列表卡片 | 提供内嵌封面、`.portal-card-info`（标题 + `.portal-card-footer` + 状态/价格 + 点赞/收藏按钮）与悬停微抬升；若需更偏后台结构化的卡片，也可用 `VCard` 按需配合 `motion-effect`。 |
| **语言切换器**<br>`.language-toggle` | 顶栏简短双语切换（如 `中 / EN`）或轻量文本胶囊切换 | 已随 `style.css` 提供微凸瓷感按钮样式；多语言列表较长时建议扩展使用 `VSegmented` 或 `VSelect`。 |

```html
<!-- Soft Relief 点阵能力卡最小结构（需容器挂载 mountSoftReliefLumen） -->
<div class="capability-grid">
  <button type="button" class="capability">
    <div class="capability-copy">
      <strong>AI Skills</strong>
      <span>48 PACKS</span>
    </div>
  </button>
</div>
```

---

## 三、Flat Glass 特色与标志性组件（`@veyra-ui/theme-flat-glass`）

> `@veyra-ui/theme-flat-glass/style.css` 内置 `.fg-credit-card` 等标志性结构样式；如需额外扫描或聚光能力，可按需配合 `@veyra-ui/theme-flat-glass/capabilities` 或扩展 `VCard` 的 `motion-effect`。

| 组件 / 样式类 | 推荐适用身份 | 最小用法与扩展建议 |
| --- | --- | --- |
| **信用卡组件**<br>`.fg-credit-card` | 支付绑卡展示、订阅套餐卡面、企业额度/虚拟卡详情 | 严格按 ISO 85.6:53.98 比例（1.586:1）渲染玻璃卡面与金属芯片（`.fg-credit-card-chip` 使用独立 `--fg-card-chip-*` 金属 Token，不随强调色漂移）。若要呈现实时认证或扫描状态，可用 `applyThemeScanLight(cardEl, { direction: 'horizontal' })` 并记住在 `onBeforeUnmount` 卸载句柄。 |
| **指标仪表卡**<br>270° 矢量遥测仪表范式 | GPU/算力节点监控、实时吞吐率、核心服务健康度仪表盘 | 主题包通过 V5 玻璃壳 + `tabular-nums` 等宽数字 + 主题状态色（`--fg-status-*`）构建；实际业务接入时请使用 `VCard`（可选 `motion-effect="pointer-glow"`）包住 SVG/ECharts 弧形表盘并按 `design-language-and-extension.md` 监听 `data-theme` 配色。 |

```html
<!-- Flat Glass 信用卡业务组件结构 -->
<div class="fg-credit-card">
  <div class="fg-credit-card-top">
    <span class="fg-credit-card-chip"></span>
    <span class="fg-credit-card-contactless">)))</span>
  </div>
  <div class="fg-credit-card-number">4242 4242 4242 4242</div>
  <div class="fg-credit-card-bottom">
    <div class="fg-credit-card-field"><small>CARD HOLDER</small><strong>ALEX MORGAN</strong></div>
    <div class="fg-credit-card-field"><small>VALID THRU</small><strong>08/29</strong></div>
    <span class="fg-credit-card-brand">VISA</span>
  </div>
</div>
```
