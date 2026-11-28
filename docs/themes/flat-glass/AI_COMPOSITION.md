# Flat Glass 页面组合指南

适用于使用 `@veyra-ui/theme-flat-glass` 的项目。全局设计规则、组件要求和验收入口见 [UI Kit Showcase 规范](../../design-system/UI_KIT_SHOWCASE.md)。Flat Glass 的承载层、光效和配色边界见 [材质分层](MATERIAL_TIERS.md)。

## 组合原语

按页面任务选择结构。同一主题可用于文档、表单、列表详情和不同密度的数据界面。优先从现有布局类和语义 Token 取值。

| 需要解决的问题 | 可用实现 |
| --- | --- |
| 控制阅读宽度、组织区块 | `.fg-container`、`.fg-section`，上限和区块间距由主题提供 |
| 保持垂直节奏 | `.fg-stack`、`.fg-stack--tight`、`.fg-stack--loose` |
| 排列同行操作与多列内容 | `.fg-row`、`.fg-grid--2/3/4/auto`，根据内容选择间距及折列 |
| 区分页面与区块标题 | `.fg-page-title`、`.fg-section-title`、`.fg-lead`，保持语义标题层级 |
| 显示简短的统计或摘要 | `.fg-stat-row`、`.fg-stat` |

## 可选示例 · 内容概览

此示例适合带简短摘要和并列内容的页面。标题、摘要和栅格可独立使用。

```html
<main class="fg-container">
  <header class="fg-section fg-stack">
    <h1 class="fg-page-title">工作空间</h1>
    <p class="fg-lead">浏览最近更新的项目。</p>
  </header>

  <section class="fg-section fg-stack" aria-labelledby="latest-projects">
    <h2 id="latest-projects" class="fg-section-title">最近更新</h2>
    <div class="fg-grid fg-grid--3">
      <article class="fg-card">
        <div class="fg-stack fg-stack--tight">
          <h3>界面组件</h3>
          <p class="fg-text-muted">整理用于演示和开发的物料。</p>
        </div>
      </article>
    </div>
  </section>
</main>
```

## 验收

- 阅读顺序和主操作在宽窄视口均清楚。通过容器和 Stack 管理一组内容的宽度与间距。
- 三套配色下复查文字、边界及浮层。消费者样式沿用已导出的语义变量与组件配方。
- 按实际承载层选择材质，卡片内部的表面和动作遵循 [材质分层](MATERIAL_TIERS.md)。
- 组合结构需要机器验证时，使用包导出的版本化规则和 Validator。运行 `pnpm check:design-system` 可检查当前规则及其历史兼容。

布局类与节奏变量定义在 [主题 CSS](../../../packages/theme-flat-glass/css/index.css)，布局规格见 [layout.json](../../../packages/theme-flat-glass/components/specs/layout.json)。[导入和平台接入顺序](../../guides/PLATFORM_USAGE.md)
