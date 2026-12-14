# Veyra UI 完整设计语言与缺失业务模块同源延展指南

当外部业务项目需要开发组件库未直接覆盖的模块（如 **饼状图、折线图、柱状图、仪表盘、复杂分析型数据表格、看板、拓扑图、自定义业务卡片** 等）时，必须按本指南进行**同源风格延展**，确保第三方可视化库或自研业务组件与当前安装的 `@veyra-ui/theme-<id>` 浑然一体。

---

## 一、优先判断：先复用，再延展

| 业务场景 | 优先方案（必须先核查） | 何时延展 |
| --- | --- | --- |
| 常规/中等规模数据表格 | 直接使用 `VTable` + `VTableColumn` + `VPagination`（大列表用 `VTableV2`） | 仅当需要透视表、单元格公式编辑、多级冻结导出等超出 `VTableV2` 能力时引入专业表格库并按主题 Token 换肤 |
| 分类筛选 / 侧栏目录 / 手风琴导航 | 直接使用 `VCatalogFilter`（`mode="flat"` / `mode="accordion"`） | 仅补充业务数据映射与过滤逻辑，禁止重写侧栏按钮皮肤 |
| 全局命令检索 / 快捷跳转 | 直接使用 `VCommandPalette` | 通过 `items` 与插槽扩展业务指令 |
| 页面级标签导航 | 直接使用 `VNavTabs`（配合 `RouterLink`） | 禁止用原生 `<a>` 组手搓 |
| KPI 指标卡 / 进度展示 | 组合 `VCard` + `VStatistic` + `VProgress` + `VTag` | 涉及多维趋势折线、饼图占比、桑基/热力图时引入图表库做同源延展 |

---

## 二、各主题核心 Token 映射速查（运行时读取）

延展图表（如 ECharts / Chart.js）或自定义 Canvas/SVG 时，统一通过 `getComputedStyle(document.documentElement)` 读取当前主题 Token，禁止在代码里写死亮/暗静态色值：

### 1. Soft Relief（`@veyra-ui/theme-soft-relief`）
- 模式：`data-theme="light"`（暖瓷琥珀金） / `data-theme="dark"`（黑曜石靛蓝紫）
- 核心 Token：
  - 画布与表面：`--bg`、`--lk-panel`（浮层/Tooltip 背景）、--soft（弱填充）、`--lk-well`（内凹底槽）
  - 文字与分割线：`--fg`（主文）、`--muted`（坐标轴/图例次文）、`--line`（网格线/分割线）
  - 主题主色与强调：`--accent`、`--lk-glow`、`--el-color-success`、`--el-color-warning`、`--el-color-danger`
  - 表面类：外容器复用 `.mg-soft-raised` 或 `VCard`，数据槽/图例底座可用 `.mg-recessed`，浮层 Tooltip 对齐 `--lk-panel` + `1px solid var(--line)` + `14px` 圆角。

### 2. Flat Glass（`@veyra-ui/theme-flat-glass`）
- 配色：`data-theme="smoked" | "rose" | "polar-lavender"`
- 核心 Token：
  - 画布与表面：`--fg-canvas`、`--fg-surface-base`、`--fg-surface-deep`、`--fg-fill-light`
  - 文字与分割线：`--fg-text-primary`、`--fg-text-secondary`、`--fg-text-muted`、`--fg-divider`、`--fg-border-soft`
  - 主题主色与状态：`--fg-accent-primary`、`--fg-status-success`、`--fg-status-warning`、`--fg-status-danger`、`--fg-focus-light`
  - **视觉锁铁律**：延展出的图表容器、Tooltip、悬浮图例或自定义卡片**严禁使用 `backdrop-filter`**，保持 V5 清晰低噪的深色玻璃层次与精细边线。

### 3. 其他/未来主题（`@veyra-ui/theme-<id>`）
- 直接读取 `node_modules/@veyra-ui/theme-<id>/tokens/theme.tokens.json` 中定义的语义 Token 键名，并遵循同包 `theme-manifest.json` 的材质与模式列表。

---

## 三、图表类缺失模块（饼状图 / 折线图 / 柱状图）同源延展范式

1. **外壳与交互控件全部复用 `V*`**：
   - 卡片外框用 `VCard`（或主题表面类）；
   - 时间范围/维度切换用 `VSegmented` / `VSelect` / `VDatePicker`；
   - 导出/刷新操作用 `VButton` + `<VIcon>`；
   - 无数据时展示 `VEmpty`，加载中用 `v-loading` / `VSkeleton`。
2. **调色板同源派生**：
   - 第 1 序列（主指标）直接绑定主题主色（`--accent` 或 `--fg-accent-primary`）；
   - 第 2~5 序列从状态色与主题主色的低/中饱和度邻近色派生，保持明度与当前背景对比度 `>= 3:1`；
   - 饼图/环形图扇区之间使用画布/面板底色做 `2px` 间隙描边（避免刺眼白边），中心总计数字使用 `tabular-nums`；
   - 折线图使用平滑曲线或清晰折点，网格线仅保留水平虚线/细线（低透明度 `--line` / `--fg-divider`），坐标轴取消冗余粗黑轴线，区域渐变从主色 `22%` 柔和过渡到 `0%`。
3. **动态响应 `data-theme` 切换（示例模式）**：

```ts
import { onBeforeUnmount, onMounted, ref } from 'vue'

export function useThemeChartTokens() {
  const readTokens = () => {
    const css = getComputedStyle(document.documentElement)
    const pick = (...vars: string[]) =>
      vars.map(name => css.getPropertyValue(name).trim()).find(Boolean) ?? ''

    return {
      text: pick('--fg', '--fg-text-primary', '--el-text-color-primary'),
      muted: pick('--muted', '--fg-text-secondary', '--el-text-color-secondary'),
      line: pick('--line', '--fg-divider', '--el-border-color-light'),
      panel: pick('--lk-panel', '--fg-surface-base', '--el-bg-color-overlay'),
      accent: pick('--accent', '--fg-accent-primary', '--el-color-primary'),
      success: pick('--fg-status-success', '--el-color-success'),
      warning: pick('--fg-status-warning', '--el-color-warning'),
      danger: pick('--fg-status-danger', '--el-color-danger'),
      info: pick('--el-color-info', '--muted', '--fg-text-secondary'),
    }
  }

  const tokens = ref(readTokens())
  let observer: MutationObserver | undefined

  onMounted(() => {
    observer = new MutationObserver(() => {
      tokens.value = readTokens()
    })
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'data-veyra-theme'],
    })
  })

  onBeforeUnmount(() => observer?.disconnect())
  return tokens
}
```

---

## 四、复杂数据表格同源延展范式

1. **优先基于 `VTable` / `VTableV2` 组合**：工具栏（搜索 `VInput`、筛选 `VSelect` / `VCatalogFilter`、批量操作 `VButton`）+ 表格主体（`VTable`）+ 底部分页（`VPagination`）。
2. **数值与状态列规范**：
   - 金额、数量、百分比、时间戳列统一 `align="right"` + `font-variant-numeric: tabular-nums`；
   - 状态列统一使用 `VTag` / `VBadge`；
   - 悬浮行与表头底色只用主题柔和填充 Token，不叠加高饱和斑马纹或花哨渐变。
3. **必须引入第三方高级表格时**：容器圆角、表头字重/底色、细分割线、选中态与滚动条全部映射到当前主题 Token，并在 Flat Glass 下严禁 `backdrop-filter`。
