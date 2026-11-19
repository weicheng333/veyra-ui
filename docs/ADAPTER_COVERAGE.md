# 适配器组件覆盖清单

> 由 `scripts/build-coverage.mjs` 生成，不要手改；改组件清单请改脚本里的 `components` 表再重跑。

## 判定规则

一个组件是否需要主题化，按三问判断：

1. **它有没有自己的表面**（背景 / 边框 / 阴影 / 文字色）？没有 → 不主题化。
2. **它的内容是不是由媒体或用户自由内容主导**？是 → 不主题化（轮播、图片、水印）。
3. **它只出现在瞬时浮层里吗**？是 → 继承通用 popper 规则，归入 conditional，不单独写。

## 读表前提：三个适配器的着色方式不同

| 适配器 | 方式 | 表里 "—" 的含义 |
|---|---|---|
| 原生 CSS | 按类名 | 确实没有这个类 |
| Element Plus | **变量映射为主**（`:root:root` 映射 20+ 个 `--el-*`） | 没有显式选择器，**多半仍会自动跟随**，必须实测 |
| Arco Design | **按选择器**（逐组件写规则） | 基本等于真的没覆盖 |

所以 EP 的覆盖数会被低估，Arco 的覆盖数才是真缺口。别拿这张表直接断定 EP 缺组件。

## 汇总

| 项 | 数量 |
|---|---|
| 组件总数 | 53 |
| 需主题化（theme） | 36 |
| 视情况（conditional） | 11 |
| 不主题化（skip） | 6 |
| Element Plus 已覆盖 | 14 / 36 |
| Arco 已覆盖 | 10 / 36 |
| 原生 CSS 有等价类 | 14 / 36 |

## 需要主题化（theme）

| 组件 | Element Plus | Arco | 原生 CSS |
|---|---|---|---|
| 按钮 `button` | ✅ `.el-button` | ✅ `.arco-btn` | ✅ `.fg-button` |
| 输入框 `input` | ✅ `.el-input` | — `.arco-input` | 无等价类 |
| 多行输入 `textarea` | ✅ `.el-textarea` | — `.arco-textarea` | 无等价类 |
| 下拉选择 `select` | ✅ `.el-select` | ✅ `.arco-select` | 无等价类 |
| 复选框 `checkbox` | — `.el-checkbox` | — `.arco-checkbox` | 无等价类 |
| 单选框 `radio` | — `.el-radio` | — `.arco-radio` | 无等价类 |
| 开关 `switch` | ✅ `.el-switch` | — `.arco-switch` | 无等价类 |
| 滑块 `slider` | — `.el-slider` | — `.arco-slider` | 无等价类 |
| 表单容器 `form` | — `.el-form` | — `.arco-form` | 无等价类 |
| 表格 `table` | ✅ `.el-table` | ✅ `.arco-table` | 无等价类 |
| 分页 `pagination` | — `.el-pagination` | — `.arco-pagination` | 无等价类 |
| 标签 `tag` | ✅ `.el-tag` | — `.arco-tag` | ✅ `.fg-tag` |
| 进度条 `progress` | — `.el-progress` | — `.arco-progress` | 无等价类 |
| 树 `tree` | — `.el-tree` | — `.arco-tree` | 无等价类 |
| 徽标 `badge` | — `.el-badge` | — `.arco-badge` | ✅ `.fg-dot` |
| 卡片 `card` | ✅ `.el-card` | — `.arco-card` | ✅ `.fg-card` |
| 分割线 `divider` | ✅ `.el-divider` | ✅ `.arco-divider` | ✅ `.fg-divider` |
| 空状态 `empty` | — `.el-empty` | — `.arco-empty` | ✅ `.fg-state-empty` |
| 骨架屏 `skeleton` | — `.el-skeleton` | ✅ `.arco-skeleton` | ✅ `.fg-skeleton-line` |
| 文字提示 `tooltip` | ✅ `.el-popper` | ✅ `.arco-tooltip` | 无等价类 |
| 对话框 `dialog` | ✅ `.el-dialog` | ✅ `.arco-modal` | 无等价类 |
| 抽屉 `drawer` | ✅ `.el-drawer` | ✅ `.arco-drawer` | 无等价类 |
| 轻提示 `message` | ✅ `.el-message` | ✅ `.arco-message` | 无等价类 |
| 通知 `notification` | ✅ `.el-notification` | ✅ `.arco-notification` | 无等价类 |
| 导航菜单 `menu` | — `.el-menu` | — `.arco-menu` | ✅ `.fg-sidebar` |
| 标签页 `tabs` | — `.el-tabs` | — `.arco-tabs` | ✅ `.fg-segmented` |
| 面包屑 `breadcrumb` | — `.el-breadcrumb` | — `.arco-breadcrumb` | 无等价类 |
| 下拉菜单 `dropdown` | — `.el-dropdown` | — `.arco-dropdown` | 无等价类 |
| 分段控制 `segmented` | — `.el-segmented` | — `.arco-radio-group` | ✅ `.fg-segmented` |
| 数值展示 `statistic` | — `.el-statistic` | — `.arco-statistic` | ✅ `.fg-stat` |
| 头像 `avatar` | — `.el-avatar` | — `.arco-avatar` | 无等价类 |
| 警告提示 `alert` | — `.el-alert` | — `.arco-alert` | ✅ `.fg-surface--note` |
| 布局容器 `layout` | — `.el-container` | — `.arco-layout` | ✅ `.fg-container` |
| 链接 `link` | — `.el-link` | — `.arco-link` | 无等价类 |
| 步骤条 `steps` | — `.el-steps` | — `.arco-steps` | 无等价类 |
| 描述列表 `descriptions` | — `.el-descriptions` | — `.arco-descriptions` | ✅ `.fg-surface--spec` |

## 视情况（conditional）

| 组件 | Element Plus | Arco | 原生 CSS |
|---|---|---|---|
| 日期选择 `date-picker` | — `.el-date-picker` | — `.arco-picker` | 无等价类 |
| 时间选择 `time-picker` | — `.el-time-picker` | — `.arco-picker` | 无等价类 |
| 级联选择 `cascader` | — `.el-cascader` | — `.arco-cascader` | 无等价类 |
| 树选择 `tree-select` | — `.el-tree-select` | — `.arco-tree-select` | 无等价类 |
| 上传 `upload` | — `.el-upload` | — `.arco-upload` | 无等价类 |
| 颜色选择 `color-picker` | — `.el-color-picker` | — `.arco-color-picker` | 无等价类 |
| 评分 `rate` | — `.el-rate` | — `.arco-rate` | 无等价类 |
| 日历 `calendar` | — `.el-calendar` | — `.arco-calendar` | 无等价类 |
| 图片 `image` | — `.el-image` | — `.arco-image` | 无等价类 |
| 结果页 `result` | — `.el-result` | — `.arco-result` | 无等价类 |
| 自动补全 `auto-complete` | — `.el-autocomplete` | ✅ `.arco-autocomplete` | 无等价类 |

## 不主题化（skip）

| 组件 | 理由 |
|---|---|
| 轮播 `carousel` | 内容由媒体主导，主题只能改容器边框，改不进画面 |
| 回到顶部 `backtop` | 纯行为控件，出现在边缘，材质反而干扰 |
| 锚点 `anchor` | 纯滚动锚点，无表面 |
| 固钉 `affix` | 纯定位行为，无视觉 |
| 水印 `watermark` | 内容就是水印本身，主题化等于改用户数据 |
| 漫游引导 `tour` | 一次性引导浮层，用完即走，跟随 popper 即可 |
