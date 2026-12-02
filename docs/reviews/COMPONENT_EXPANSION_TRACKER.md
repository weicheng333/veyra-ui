# VEYRUI 组件案例扩充与视觉精修完成度清单（Per-Component Inventory & Tracker）

- 官方分类条目：82 项（其中 78 项 Vue 组件对应 593 份 Element Plus 2.14.7 官方案例 + 4 项设计基础引导 `border`/`color`/`icon`/`typography` 对应 ThemePrimitiveExample）
- VEYRUI 定制/系统条目：8 项（含 Soft Relief 严格排除项 `appearance-mode` / `components-theme-switch`）
- 静态/类型/构建全覆盖：78 组（593 例 × 2 主题 = 1,186 生成 SFC）均已通过 `tests/official-examples.test.mjs`、`tsconfig.official-examples.json` 与 `pnpm build`。
- 视觉实测说明：下表严格区分“已实景截图/交互核验（25 组官方 Vue 组件 + `appearance-mode`）”与“仅完成生成/编译/共享样式适配、尚未逐页单独截图（53 组）”。

| Group | Entry ID | EP Slug | Name | EP Demos | V* Parity | FG & SR Theme CSS | Browser Visual & Modes | Note |
| --- | --- | --- | --- | ---: | --- | --- | --- | --- |
| basic | `button` | `button` | 按钮 / Button | 10 | verified (V* + build/tsc) | shared-adapter-updated | verified (desktop, mobile-390, interactive/modes) | Restored to official 2.14.7 + preserved Soft Relief featured demos |
| basic | `border` | `border` | 边框 / Border | 3 | ThemePrimitiveExample | existing | pending-individual-visual | Design primitive guide (not Vue EP component) |
| basic | `color` | `color` | 色彩 / Color | 0 | ThemePrimitiveExample | existing | pending-individual-visual | Design primitive guide (not Vue EP component) |
| basic | `layout-container` | `container` | 布局容器 / Container | 8 | verified (V* + build/tsc) | shared-adapter-updated | verified (desktop, mobile-390) | - |
| basic | `icon` | `icon` | 图标 / Icon | 0 | ThemePrimitiveExample | existing | pending-individual-visual | Design primitive guide (not Vue EP component) |
| basic | `layout` | `layout` | 布局 / Layout | 6 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| basic | `link` | `link` | 链接 / Link | 4 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| basic | `text` | `text` | 文本 / Text | 5 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| basic | `scrollbar` | `scrollbar` | 滚动条 / Scrollbar | 5 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| basic | `space` | `space` | 间距 / Space | 10 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| basic | `splitter` | `splitter` | 分隔面板 / Splitter | 6 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| basic | `typography` | `typography` | 排版 / Typography | 3 | ThemePrimitiveExample | existing | pending-individual-visual | Design primitive guide (not Vue EP component) |
| configuration | `config-provider` | `config-provider` | 全局配置 / Config Provider | 8 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| form | `auto-complete` | `autocomplete` | 自动补全 / Autocomplete | 5 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| form | `cascader` | `cascader` | 级联选择器 / Cascader | 18 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| form | `checkbox` | `checkbox` | 多选框 / Checkbox | 8 | verified (V* + build/tsc) | shared-adapter-updated | verified (desktop) | - |
| form | `color-picker-panel` | `color-picker-panel` | 颜色选择器面板 / Color Picker Panel | 5 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| form | `color-picker` | `color-picker` | 颜色选择器 / Color Picker | 4 | verified (V* + build/tsc) | shared-adapter-updated | verified (desktop) | - |
| form | `date-picker-panel` | `date-picker-panel` | 日期选择器面板 / Date Picker Panel | 4 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| form | `date-picker` | `date-picker` | 日期选择器 / Date Picker | 13 | verified (V* + build/tsc) | shared-adapter-updated | verified (desktop, mobile-390, interactive/modes) | - |
| form | `datetime-picker` | `datetime-picker` | 日期时间选择器 / DateTime Picker | 7 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| form | `form` | `form` | 表单 / Form | 9 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| form | `input` | `input` | 输入框 / Input | 13 | verified (V* + build/tsc) | shared-adapter-updated | verified (desktop, mobile-390, interactive/modes) | Restored to official 2.14.7 + preserved Soft Relief featured demos & VInput :caret-glow |
| form | `input-number` | `input-number` | 数字输入框 / Input Number | 10 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| form | `input-tag` | `input-tag` | 标签输入框 / Input Tag | 12 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| form | `input-otp` | `input-otp` | 验证码输入 / Input OTP | 8 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| form | `mention` | `mention` | 提及 / Mention | 8 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| form | `radio` | `radio` | 单选框 / Radio | 6 | verified (V* + build/tsc) | shared-adapter-updated | verified (desktop) | - |
| form | `rate` | `rate` | 评分 / Rate | 7 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| form | `select` | `select` | 选择器 / Select | 19 | verified (V* + build/tsc) | shared-adapter-updated | verified (desktop, mobile-390, interactive/modes) | - |
| form | `virtualized-select` | `select-v2` | 虚拟化选择器 / Virtualized Select | 20 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| form | `slider` | `slider` | 滑块 / Slider | 9 | verified (V* + build/tsc) | shared-adapter-updated | verified (desktop) | - |
| form | `switch` | `switch` | 开关 / Switch | 10 | verified (V* + build/tsc) | shared-adapter-updated | verified (desktop) | - |
| form | `time-picker` | `time-picker` | 时间选择器 / Time Picker | 3 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| form | `time-select` | `time-select` | 时间选项 / Time Select | 3 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| form | `transfer` | `transfer` | 穿梭框 / Transfer | 6 | verified (V* + build/tsc) | shared-adapter-updated | verified (desktop, interactive/modes) | - |
| form | `tree-select` | `tree-select` | 树形选择 / TreeSelect | 8 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| form | `upload` | `upload` | 上传器 / Upload | 10 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| data | `avatar` | `avatar` | 头像 / Avatar | 5 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| data | `badge` | `badge` | 徽章 / Badge | 5 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| data | `calendar` | `calendar` | 日历 / Calendar | 5 | verified (V* + build/tsc) | shared-adapter-updated | verified (desktop) | - |
| data | `card` | `card` | 卡片 / Card | 4 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| data | `carousel` | `carousel` | 走马灯 / Carousel | 7 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| data | `collapse` | `collapse` | 折叠面板 / Collapse | 6 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| data | `descriptions` | `descriptions` | 描述列表 / Descriptions | 5 | verified (V* + build/tsc) | shared-adapter-updated | verified (desktop) | - |
| data | `empty` | `empty` | 空状态 / Empty | 4 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| data | `image` | `image` | 图片 / Image | 8 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| data | `infinite-scroll` | `infinite-scroll` | 无限滚动 / Infinite Scroll | 2 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| data | `pagination` | `pagination` | 分页 / Pagination | 6 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| data | `progress` | `progress` | 进度条 / Progress | 8 | verified (V* + build/tsc) | shared-adapter-updated | verified (desktop) | - |
| data | `result` | `result` | 结果 / Result | 2 | verified (V* + build/tsc) | shared-adapter-updated | verified (desktop) | - |
| data | `skeleton` | `skeleton` | 骨架屏 / Skeleton | 9 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| data | `table` | `table` | 表格 / Table | 25 | verified (V* + build/tsc) | shared-adapter-updated | verified (desktop, mobile-390) | - |
| data | `virtualized-table` | `table-v2` | 虚拟化表格 / Virtualized Table | 23 | verified (V* + build/tsc) | shared-adapter-updated | verified (desktop) | - |
| data | `tag` | `tag` | 标签 / Tag | 7 | verified (V* + build/tsc) | shared-adapter-updated | verified (desktop) | - |
| data | `timeline` | `timeline` | 时间线 / Timeline | 6 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| data | `tour` | `tour` | 漫游式引导 / Tour | 6 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| data | `tree` | `tree` | 树形控件 / Tree | 12 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| data | `virtualized-tree` | `tree-v2` | 虚拟化树形控件 / Virtualized Tree | 8 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| data | `statistic` | `statistic` | 统计组件 / Statistic | 3 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| data | `segmented` | `segmented` | 分段控制器 / Segmented | 7 | verified (V* + build/tsc) | shared-adapter-updated | verified (desktop, interactive/modes) | Restored to official 2.14.7 + preserved Soft Relief featured demos |
| navigation | `affix` | `affix` | 固钉 / Affix | 3 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| navigation | `anchor` | `anchor` | 锚点 / Anchor | 6 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| navigation | `backtop` | `backtop` | 回到顶部 / Backtop | 2 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| navigation | `breadcrumb` | `breadcrumb` | 面包屑 / Breadcrumb | 2 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| navigation | `dropdown` | `dropdown` | 下拉菜单 / Dropdown | 9 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| navigation | `menu` | `menu` | 菜单 / Menu | 5 | verified (V* + build/tsc) | shared-adapter-updated | verified (desktop, interactive/modes) | - |
| navigation | `page-header` | `page-header` | 页头 / Page Header | 7 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| navigation | `steps` | `steps` | 步骤条 / Steps | 7 | verified (V* + build/tsc) | shared-adapter-updated | verified (desktop) | - |
| navigation | `tabs` | `tabs` | 标签页 / Tabs | 9 | verified (V* + build/tsc) | shared-adapter-updated | verified (desktop) | - |
| feedback | `alert` | `alert` | 提示 / Alert | 7 | verified (V* + build/tsc) | shared-adapter-updated | verified (desktop) | - |
| feedback | `dialog` | `dialog` | 对话框 / Dialog | 12 | verified (V* + build/tsc) | shared-adapter-updated | verified (desktop, interactive/modes) | - |
| feedback | `drawer` | `drawer` | 抽屉 / Drawer | 7 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| feedback | `loading` | `loading` | 加载 / Loading | 3 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| feedback | `message` | `message` | 消息提示 / Message | 7 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| feedback | `message-box` | `message-box` | 消息弹出框 / Message Box | 11 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| feedback | `notification` | `notification` | 通知 / Notification | 8 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| feedback | `popconfirm` | `popconfirm` | 气泡确认框 / Popconfirm | 4 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| feedback | `popover` | `popover` | 弹出框 / Popover | 6 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| feedback | `tooltip` | `tooltip` | 文字提示 / Tooltip | 10 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| others | `divider` | `divider` | 分割线 / Divider | 4 | verified (V* + build/tsc) | shared-adapter-updated | pending-individual-visual | - |
| others | `watermark` | `watermark` | 水印 / Watermark | 4 | verified (V* + build/tsc) | shared-adapter-updated | verified (desktop) | - |
| theme-essentials | `appearance-mode` | `appearance-mode` | 外观模式切换器 / Appearance Mode | 0 | excluded (custom) | untouched (excluded) | verified (SR dark/light toggle untouched) | STRICTLY EXCLUDED in Soft Relief (components-theme-switch) |
| theme-essentials | `theme-palette` | `theme-palette` | 主题配色切换器 / Theme Palette | 0 | custom-VEYRUI | existing | pending-individual-visual | Custom VEYRUI component |
| theme-essentials | `language-switcher` | `language-switcher` | 语言切换器 / Language Switcher | 0 | custom-VEYRUI | existing | pending-individual-visual | Custom VEYRUI component |
| interaction-patterns | `directory` | `directory` | 目录 / Directory | 0 | custom-VEYRUI | existing | pending-individual-visual | Custom VEYRUI component |
| interaction-patterns | `toolbar` | `toolbar` | 工具栏 / Toolbar | 0 | custom-VEYRUI | existing | pending-individual-visual | Custom VEYRUI component |
| interaction-patterns | `command-palette` | `command-palette` | 命令搜索面板 / Command Palette | 0 | custom-VEYRUI | existing | pending-individual-visual | Custom VEYRUI component |
| signature-components | `credit-card-design` | `credit-card-design` | 信用卡设计 / Credit Card Design | 0 | custom-VEYRUI | existing | pending-individual-visual | Custom VEYRUI component |
| signature-components | `other-signature-designs` | `other-signature-designs` | 其他经过确认的标志性组件 / Other Signature Designs | 0 | custom-VEYRUI | existing | pending-individual-visual | Custom VEYRUI component |
