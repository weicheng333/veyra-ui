# 让 AI 拼出来的页面也好看（组合规则 / composition）

> 适用：把 `@veyra-ui/theme-flat-glass` 交给 AI（Cursor / Claude Code / Copilot / v0）去写页面时，避免「零件都对、拼起来难看」。

## 1. 为什么会出现「组件都不错，组合起来很难看」

设计系统里只有**零件**是不够的。官方展示站好看，靠的不只是 `.fg-card`，而是零件外面那一层**节奏**：

| 层 | 内容 | 之前在哪里 |
|---|---|---|
| 1. 节奏 token | 间距标尺、容器宽度、区块间距、标题字号/字距/行高 | 只存在于展示站的 `main.css` 里，写死成 px |
| 2. 骨架原语 | `.fg-container` / `.fg-section` / `.fg-stack` / `.fg-grid` / `.fg-page-title` / `.fg-lead` | **不存在**，AI 只能自己猜 margin |
| 3. 整页配方 | hero = eyebrow + 标题 + 摘要 + 数据；区块 = 标题行 + 栅格 | **不存在**，只能靠读懂整页源码 |

缺第 1、2 层时，AI 每次会自己编一套间距（`margin: 24px`、`gap: 18px`、`max-width: 1400px` 混着来），单个组件越精致，堆在一起越像草稿。这就是你看到的现象。

从这一版主题包起，第 1、2 层已经进包内（`css/index.css`），第 3 层就是本文档。已经发布到 npm 的 `0.3.0` 没有这两层，重新发版后才会带上。

## 2. 页面骨架（复制这段开始，不要从零写）

```html
<div class="fg-container">
  <div class="fg-page">

    <!-- 区块一：页头 -->
    <div class="fg-section">
      <p class="fg-eyebrow"><span class="fg-eyebrow-line"></span>Product</p>
      <h1 class="fg-page-title">一句主张，最多两行，<em>关键词</em>用强调色。</h1>
      <p class="fg-lead">一到两句摘要，不超过 510px 宽，别写满整行。</p>
      <div class="fg-stat-row">
        <div class="fg-stat"><span class="fg-stat-value">3</span><span class="fg-text-muted">配色主题</span></div>
        <div class="fg-stat"><span class="fg-stat-value">14+</span><span class="fg-text-muted">组件类</span></div>
      </div>
    </div>

    <!-- 区块二：内容网格 -->
    <div class="fg-section">
      <div class="fg-row fg-row--between">
        <h2 class="fg-section-title">区块标题</h2>
        <div class="fg-segmented" role="tablist">
          <button class="fg-segmented-item" role="tab" aria-selected="true">选项一</button>
          <button class="fg-segmented-item" role="tab" aria-selected="false">选项二</button>
        </div>
      </div>
      <div class="fg-grid fg-grid--3">
        <div class="fg-card"><div class="fg-stack fg-stack--tight">
          <h3>卡片标题</h3><p class="fg-text-muted">一句说明。</p>
        </div></div>
        <!-- 重复卡片 -->
      </div>
    </div>

  </div>
</div>
```

要点：

- `.fg-container` 负责宽度（1180 / 移动端 24px 边距），`.fg-section` 负责区块间距（54px），`.fg-stack` 负责元素间距。**这三层各管一件事，不要互相兼职。**
- 卡片里再开 `.fg-stack`，不要给卡片内的元素逐个写 margin。
- 一页只用一个 `h1.fg-page-title`，区块用 `h2.fg-section-title`。

## 3. 可直接贴给 AI 的硬规则

```
用 @veyra-ui/theme-flat-glass 写页面时，遵守以下约束（不要自行发挥）：

1. 页面最外层必须是 .fg-container > .fg-page，每个区块包在 .fg-section 里。
   禁止给页面级元素手写 margin / padding / max-width。
2. 区块内的元素垂直排列用 .fg-stack（默认 16px，--tight 8px，--loose 32px）；
   横向并排用 .fg-row（--between 两端对齐）；多列用 .fg-grid--2/3/4/auto。
3. 标题只用 .fg-page-title（页级，每页一个）和 .fg-section-title（区块级），
   摘要用 .fg-lead，数据用 .fg-stat-row。不要自定 font-size / letter-spacing。
4. 颜色只用 --fg-* token 或现成类；禁止硬编码 #hex、rgba() 和自定义阴影。
5. 玻璃材质类（.fg-card / .fg-panel / .fg-button）只加在叶子容器上，
   不要加在栅格或包裹层上（材质有 overflow:hidden 和斜向边缘光，套在布局层上会裁掉圆角和光效）。
6. 不要给材质加 backdrop-filter，不要改动七层背景顺序。
7. 需要强调的只有一处：一个 <em> 在标题里，或一个主按钮。全页不要出现两个以上强调色块。
8. 间距只允许：4/8/12/16/24/32/48/64（对应 --fg-space-1..10）。出现 15px、18px、27px 这类值就是错的。
9. 按材质分层选类：物件（卡片/面板/弹窗/按钮）用完整玻璃 .fg-card/.fg-panel；常驻容器（侧边栏/切换器/正文）用安静层 .fg-sidebar/.fg-surface；输入框/select 触发器/表格不要用玻璃材质，保持凹陷槽。详见 docs/MATERIAL_TIERS.md。
10. 光效用 .fg-scan/.fg-laser 类；不要手写光效颜色，改用 --fg-scan-line/--fg-scan-glow。
```

## 4. 常见「难看」的成因对照

| 现象 | 真实原因 | 正确做法 |
|---|---|---|
| 组件之间忽宽忽窄、留白不均 | 每个元素各写 margin | 外层 `.fg-stack` / `.fg-section` 统一给间距 |
| 页面全屏铺满、读起来累 | 没有容器宽度约束 | 套 `.fg-container` |
| 标题像加大号正文 | 自己设 `font-size: 40px`，字距行高不对 | 用 `.fg-page-title`（clamp + 负字距 + 1.08 行高） |
| 一片橙，找不到重点 | 强调色用了多次 | 一处 `<em>` 或一个主按钮，其余用中性色 |
| 卡片边缘发灰、圆角被切 | 材质类套在了布局层上 | 布局层只做布局，材质放叶子节点 |
| 换配色后对比度崩了 | 硬编码颜色 | 只用 `--fg-*` token |

## 5. 自查清单（交给 AI 后逐条核）

- [ ] 页面外层有 `.fg-container` + `.fg-page`
- [ ] 每个区块是 `.fg-section`，区块之间没有手写 margin
- [ ] 全页只有一个 `h1.fg-page-title`
- [ ] 没有出现非标尺间距（15/18/22/27px…）
- [ ] 没有硬编码颜色
- [ ] 材质类没有套在 grid / 容器上
- [ ] 切换 `data-palette` 到 `rose` / `polar-lavender` 后，布局不塌、文字可读

## 6. 相关文件

- 节奏 token 与骨架类：`packages/theme-flat-glass/css/index.css`（`:root` 的 Rhythm tokens 段 + 文件末尾的 layout primitives 段）
- 规格：`packages/theme-flat-glass/components/specs/layout.json`
- 安装与导入顺序：`README.md`、`docs/PLATFORM_USAGE.md`
