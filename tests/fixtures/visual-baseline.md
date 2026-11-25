# UI Kit 浏览器回归与视觉审查

## Foundations 生产页面

`pnpm check:design-system:browser` 构建官网，使用 Vite 在随机本机端口提供生产页面，运行 Playwright 驱动的 Chrome 回归，并在结束后关闭预览。截图写入已忽略的 `coverage/foundations/`。可在有 Chrome 与 Playwright 的开发机上运行。浏览器工具可复用现有来源，无需为官网新增运行依赖。

```sh
VEYRA_PLAYWRIGHT_DIR=/absolute/path/to/node_modules/playwright pnpm check:design-system:browser
```

如果还没有 Playwright，可在仓库外指定目录执行 `npm install --prefix <tool-dir> --no-save playwright`，再把上述变量指向该目录的 `node_modules/playwright`。已有可从仓库解析的 Playwright 时可直接运行检查。该检查使用已安装的 Google Chrome。

| 模块 | 自动断言 |
| --- | --- |
| Colors | 四组色板、色块内的 HEX／完整 Token／复制图标、各组独立规范与 CSS 映射、对应分组对比度、窄屏边界与复制 |
| Typography | 八级 Token 与计算字号、字重、行高一致、标尺列不重叠、表格和控件继承 UI 字体、筛选与重置 |
| Iconography | 真实图标和三种尺寸、图标按钮可用键盘触发 |
| Spacing & Sizing | 八档标尺与实际像素一致、两个适配体系的测量值对应实际控件 |
| Radius | 预览半径与 Token 一致，Dialog 使用适配样式并在 Escape 后恢复焦点 |
| Borders & Shadows | 真实描边和深度样例、Tab 聚焦后阴影变化、Popover 可开启 |
| Effects | 真实渐变、光晕、禁用透明度、遮罩和 Dialog |
| Layout & Grid | 820 / 821px 断点、边距和列数、三列与列表详情切换 |
| Motion | Core 时长、状态切换、浮层显隐、真实加载动画和减少动效下的静态占位 |

矩阵覆盖 320、390、820、821、1280、1920px，以及 Smoked、Rose、Polar Lavender 三套配色，共 18 种组合。另验证直接锚点、展开全部详情后的 320px 布局、Element Plus Select / Drawer、加载完成及控制台错误。普通文本样例以 4.5:1 为目标。已记录的 Smoked muted / surface 为 3.96:1，检测下限为 3.95:1，以拦截进一步下降。样例达到 4.5:1 后应移除该例外。阈值只判断已测的四组组合及默认状态。[对比度标准](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)

四个分区同时检查默认折叠、可用工具栏、面板切换和再次点击收起。颜色检查色值常显、透明色 HEX、标签对比度、点击复制，以及各组面板与色板 Token 逐项对应。圆角检查代码里的六个半径与可见标尺逐项对应。材质检查各层规格、V5 层序、扫描方向及背景切换。组件检查 78 个预览入口、Native CSS 对照、外观切换与代码页签。组合示例检查独立子项的规格、真实筛选、保存和分段导航，并对照 Vue 文件与剪贴板内容。

### 人工视觉检查

将本次截图与改动前同配色、同视口的截图比较。新模块记录首个可复测版本和所用视口。逐项记录通过、差异或待验。

- 视觉焦点与层级。先看到真实样张和主要用法，规格、附加说明与开发参数清晰分级。
- 布局与留白。检查标题、标尺、色板与控件对齐。留白应便于区分内容，窄屏无遮挡且保持阅读顺序。
- 阅读。检查中英文混排、字体回退、断行、实际背景下的细文本和信息提示。对渐变、玻璃和透明遮罩的文字按显示场景复核。
- 色彩与材质。核对三套配色的可辨认状态、边缘与阴影深度。比较样张与真实浮层，检查浅色背景。
- 交互。亲自操作主要示例，检查焦点可见性、浮层遮挡与关闭、状态反馈和减少动效下的可理解性。

截图用于人工比较。自动检查依据 DOM、计算样式和实际操作断言；其他浏览器、Element Plus 版本以及本页样例未覆盖的状态需针对变更范围补验。

## Flat Glass V5 独立消费者浏览器基线

以本地打包的 Core 和 Flat Glass 0.3.0 为输入。在独立 Vite 生产构建中使用 Vue、Element Plus 2.14.7、Chrome 158.0.8127.37 和 Playwright。当前环境未列出 Browser 插件及其运行技能，使用 Playwright 驱动真实 Chrome。三套平级配色均使用同一页面与组件。测试视口为 1280 × 800 和 390 × 844。

| 验证 | 结果 |
| --- | --- |
| Native CSS V5 | 三套配色的计算背景互异，各有七层渐变，角光坐标按批准顺序且无 backdrop-filter。Smoked 左上、右下为亮色，右上、左下为暗色。 |
| 嵌套 Smoked 和其他配色 | 原生玻璃 Card 内的 Element Plus Card 无叠加渐变。 |
| Native CSS 按钮 | Tab 能到达，focus-visible 有效，Enter 可触发动作。 |
| Element Plus Select | 有可访问名称，聚焦并按 ArrowDown 可以打开，通过指针选择可更新选项且关闭菜单，弹层挂载到 body，背景有可见填充。 |
| Element Plus Drawer | 挂载到 body，有可访问对话框名称，继承所在配色的七层背景，无 blur。Escape 关闭并恢复触发器焦点。 |
| 窄屏和页面健康 | 未检测到页面横向滚动、浏览器执行错误或控制台错误。 |

| 配色 | 桌面 Select | 桌面 Drawer | 移动 Drawer |
| --- | --- | --- | --- |
| Smoked | [截图](../../docs/reports/assets/d13/smoked-select.png) | [截图](../../docs/reports/assets/d13/smoked-desktop-drawer.png) | [截图](../../docs/reports/assets/d13/smoked-mobile-drawer.png) |
| Rose | [截图](../../docs/reports/assets/d13/rose-select.png) | [截图](../../docs/reports/assets/d13/rose-desktop-drawer.png) | [截图](../../docs/reports/assets/d13/rose-mobile-drawer.png) |
| Polar Lavender | [截图](../../docs/reports/assets/d13/polar-lavender-select.png) | [截图](../../docs/reports/assets/d13/polar-lavender-desktop-drawer.png) | [截图](../../docs/reports/assets/d13/polar-lavender-mobile-drawer.png) |

### 独立消费者复测

执行 `node --test tests/package-compatibility.test.mjs` 可重新打包并通过 offline npm install 验证独立 Node 消费者。浏览器复测需要本机 Chrome 与可解析的 Playwright。将下列脚本中的 `d13_playwright` 设为本机 Playwright 包根目录，再从仓库根执行。

```sh
repo=$(pwd)
fixture=$(mktemp -d /tmp/veyrui-d13.XXXXXX)
cp tests/fixtures/d13-browser/* "$fixture/"
pnpm --dir packages/core pack --pack-destination "$fixture"
pnpm --dir packages/theme-flat-glass pack --pack-destination "$fixture"
printf '{"private":true,"type":"module"}\n' > "$fixture/package.json"
npm --prefix "$fixture" install --offline --ignore-scripts --no-audit --no-fund \
  --cache "$fixture/npm-cache" "$fixture/veyra-ui-core-0.3.0.tgz" "$fixture/veyra-ui-theme-flat-glass-0.3.0.tgz"
for package in vue element-plus vite; do
  ln -s "$repo/apps/showcase/node_modules/$package" "$fixture/node_modules/$package"
done
ln -s "$d13_playwright" "$fixture/node_modules/playwright"
cd "$fixture"
node node_modules/vite/bin/vite.js build
python3 -m http.server 5189 --bind 127.0.0.1 --directory dist &
d13_server=$!
trap 'kill "$d13_server" 2>/dev/null || true' EXIT
until curl -fsS http://127.0.0.1:5189/ >/dev/null; do sleep 1; done
node check.mjs http://127.0.0.1:5189 "$fixture/screenshots"
```

目前基线使用真实打包 CSS、真实 Element Plus、合成页面数据。截图提供人工对照。自动回归根据计算样式和交互状态断言。其他浏览器、Element Plus 版本矩阵和全站视觉快照未覆盖。
