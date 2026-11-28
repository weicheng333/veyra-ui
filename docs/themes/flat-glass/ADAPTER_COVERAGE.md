# 适配器组件覆盖清单

> 由 `scripts/build-coverage.mjs` 生成，不要手改；改组件清单请改脚本里的 `components` 表再重跑。

## 判定规则

一个组件是否需要主题化，按三问判断：

1. **它有没有自己的表面**（背景 / 边框 / 阴影 / 文字色）？没有 → 不主题化。
2. **它的内容是不是由媒体或用户自由内容主导**？是 → 不主题化（轮播、图片、水印）。
3. **它是独立反馈表面，还是通用气泡的变体**？Alert、Message、Notification、Dialog、Drawer、Loading 和 MessageBox 单独评估。Popconfirm 和 Popover 可通过通用 popper 样式接入。

## 读表前提：样式覆盖的判定方式

| 适配器 | 方式 | 表里 "—" 的含义 |
|---|---|---|
| 原生 CSS | 按类名 | 确实没有这个类 |
| Element Plus | **变量映射为主**（`:root:root` 映射 20+ 个 `--el-*`） | 没有显式选择器，**多半仍会自动跟随**，必须实测 |

Element Plus 的显式选择器计数可能低估实际着色范围。

## Element Plus 官网全目录

画廊使用 Element Plus 2.14.7，保留 Native CSS 对照。官网基线包含 Foundations 的引用项。多部件组件通常共享一项目录入口。

| 口径 | 数量 |
| --- | ---: |
| 官方目录基线 | 82 |
| Components 实际预览 | 78 |
| 迁至 Foundations 的基线条目 | 4 |
| 常规组件条目 | 69 |
| 服务或指令条目 | 4 |
| 行为与配置条目 | 6 |
| CSS 基础参考条目 | 3 |
| 有显式适配选择器 | 60 |
| 复用专门的控件或浮层样式 | 11 |
| 依赖继承和组合 | 3 |
| CSS 参考或无需独立样式的行为 | 8 |

截图素材不参与目录预览。Image 沿用原示例内容，上传示例仅展示本地选取。适配分类来自 CSS 选择器和共享样式证据，不等同于逐变体浏览器验证。每项识别结果见主题包的 components/coverage.json。全目录以 [官网 Overview](https://element-plus.org/en-US/component/overview) 为基线。

Input OTP 需要 2.14+，Color Picker Panel 和 Date Picker Panel 需要 2.11+，Splitter 需要 2.10+，Input Tag 需要 2.9+。已有适配器的 peer range 仍为 `>=2.8.0 <3`，画廊的运行基线为 2.14.7。

## Component Appearance Capability Matrix

每个主题的 `appearanceCapabilities` 由目录结构、区域策略和实际配方生成，包含默认材质、作用区域、排除原因和验证状态。使用 `node scripts/build-coverage.mjs --appearance-plan` 可查看组件生成输入。[适配判断规范](../../design-system/COMPONENT_APPEARANCE.md)

## 汇总

| 项 | 数量 |
|---|---|
| 组件总数 | 60 |
| 需主题化（theme） | 42 |
| 视情况（conditional） | 11 |
| 复用主题或保留行为（原 skip 项） | 7 |
| Element Plus 已覆盖 | 41 / 42 |
| 原生 CSS 有等价类 | 17 / 42 |

## 需要主题化（theme）

| 组件 | Element Plus | 原生 CSS |
|---|---|---|
| 按钮 `button` | ✅ `.el-button` | ✅ `.fg-button` |
| 输入框 `input` | ✅ `.el-input` | 无等价类 |
| 数字输入框 `input-number` | ✅ `.el-input-number` | 无等价类 |
| 多行输入 `textarea` | ✅ `.el-textarea` | 无等价类 |
| 下拉选择 `select` | ✅ `.el-select` | 无等价类 |
| 复选框 `checkbox` | ✅ `.el-checkbox` | 无等价类 |
| 单选框 `radio` | ✅ `.el-radio` | 无等价类 |
| 开关 `switch` | ✅ `.el-switch` | 无等价类 |
| 滑块 `slider` | ✅ `.el-slider` | 无等价类 |
| 表单容器 `form` | ✅ `.el-form` | 无等价类 |
| 表格 `table` | ✅ `.el-table` | 无等价类 |
| 分页 `pagination` | ✅ `.el-pagination` | 无等价类 |
| 标签 `tag` | ✅ `.el-tag` | ✅ `.fg-tag` |
| 进度条 `progress` | ✅ `.el-progress` | ✅ `.fg-progress` |
| 树 `tree` | ✅ `.el-tree` | 无等价类 |
| 徽标 `badge` | ✅ `.el-badge` | ✅ `.fg-badge` |
| 卡片 `card` | ✅ `.el-card` | ✅ `.fg-card` |
| 分割线 `divider` | ✅ `.el-divider` | ✅ `.fg-divider` |
| 空状态 `empty` | ✅ `.el-empty` | ✅ `.fg-state-empty` |
| 骨架屏 `skeleton` | ✅ `.el-skeleton` | ✅ `.fg-skeleton-line` |
| 文字提示 `tooltip` | ✅ `.el-popper` | 无等价类 |
| 对话框 `dialog` | ✅ `.el-dialog` | 无等价类 |
| 抽屉 `drawer` | ✅ `.el-drawer` | 无等价类 |
| 轻提示 `message` | ✅ `.el-message` | 无等价类 |
| 通知 `notification` | ✅ `.el-notification` | 无等价类 |
| 加载遮罩 `loading` | ✅ `.el-loading-mask` | 无等价类 |
| 消息弹框 `message-box` | ✅ `.el-message-box` | 无等价类 |
| 导航菜单 `menu` | ✅ `.el-menu` | ✅ `.fg-sidebar` |
| 标签页 `tabs` | ✅ `.el-tabs` | ✅ `.fg-segmented` |
| 面包屑 `breadcrumb` | ✅ `.el-breadcrumb` | 无等价类 |
| 下拉菜单 `dropdown` | ✅ `.el-dropdown` | 无等价类 |
| 分段控制 `segmented` | ✅ `.el-segmented` | ✅ `.fg-segmented` |
| 数值展示 `statistic` | ✅ `.el-statistic` | ✅ `.fg-stat` |
| 头像 `avatar` | ✅ `.el-avatar` | 无等价类 |
| 警告提示 `alert` | ✅ `.el-alert` | ✅ `.fg-surface--note` |
| 布局容器 `layout` | — `.el-container` | ✅ `.fg-container` |
| 链接 `link` | ✅ `.el-link` | 无等价类 |
| 步骤条 `steps` | ✅ `.el-steps` | 无等价类 |
| 折叠面板 `collapse` | ✅ `.el-collapse` | ✅ `.fg-collapse` |
| 时间线 `timeline` | ✅ `.el-timeline` | ✅ `.fg-timeline` |
| 描述列表 `descriptions` | ✅ `.el-descriptions` | ✅ `.fg-descriptions` |
| 结果页 `result` | ✅ `.el-result` | 无等价类 |

## 视情况（conditional）

| 组件 | Element Plus | 原生 CSS |
|---|---|---|
| 气泡确认框 `popconfirm` | — `.el-popconfirm` | 无等价类 |
| 气泡卡片 `popover` | ✅ `.el-popover` | 无等价类 |
| 日期选择 `date-picker` | ✅ `.el-date-picker` | 无等价类 |
| 时间选择 `time-picker` | — `.el-time-picker` | 无等价类 |
| 级联选择 `cascader` | ✅ `.el-cascader` | 无等价类 |
| 树选择 `tree-select` | — `.el-tree-select` | 无等价类 |
| 上传 `upload` | ✅ `.el-upload` | 无等价类 |
| 颜色选择 `color-picker` | ✅ `.el-color-picker` | 无等价类 |
| 评分 `rate` | ✅ `.el-rate` | 无等价类 |
| 日历 `calendar` | ✅ `.el-calendar` | 无等价类 |
| 自动补全 `auto-complete` | — `.el-autocomplete` | 无等价类 |

## 复用主题或保留行为（原 skip 项）

| 组件 | 理由 |
|---|---|
| 图片 `image` | 内容保持原图，加载占位和失败状态使用主题表面 |
| 轮播 `carousel` | 内容由使用方提供，主题作用于导航按钮与示例容器 |
| 回到顶部 `backtop` | 保留滚动行为，按钮共享主题表面 |
| 锚点 `anchor` | 纯滚动锚点，无表面 |
| 固钉 `affix` | 纯定位行为，无视觉 |
| 水印 `watermark` | 内容就是水印本身，主题化等于改用户数据 |
| 漫游引导 `tour` | 引导卡片采用主题玻璃材质 |
