# Element Plus 组件封装与主题样式接入

`@veyra-ui/*` packages are installed from the public npm registry (no custom registry or token required).

## 原则
VEYRUI 当前聚焦 Vue 3 + Element Plus 单栈体系。每个 `@veyra-ui/theme-<id>` 主题包直接封装并导出属于自己的 `V*` Vue 组件（保留全部 Element Plus 原生接口），并把该主题的签名 JS 动效与专属逻辑内置到组件生命周期中；不再建设 React/Web 多平台或外部 UI 库适配器。

## 安装与引入

在 Vue 3 应用中安装 Element Plus 与目标主题包（以 `flat-glass` 为例，切换为 `soft-relief` 只需替换包名）：

```bash
pnpm add element-plus @veyra-ui/theme-flat-glass
```

按以下顺序引入样式与组件：

```ts
import 'element-plus/dist/index.css'
import '@veyra-ui/theme-flat-glass/css'
import '@veyra-ui/theme-flat-glass/components'
import { VButton, VInput, VSegmented, VDialog } from '@veyra-ui/theme-flat-glass'
```

在 HTML 根节点初始化一次主题与配色：

```html
<html data-veyra-theme="flat-glass" data-theme="smoked">
```

## 配色与浮层作用域
- `Flat Glass` 平级配色：`smoked` / `rose` / `polar-lavender`；
- `Soft Relief` 双模式：`light` / `dark`；
- 在 `<html>` 初始化后，所有传送到 `body` 的浮层（`VDialog`、`VDrawer`、`VSelect`、`VPopover` 等）会自动继承主题与配色；若在同一页面做局部多主题对照预览，可改用 `.veyra-flat-glass` / `.veyra-soft-relief` 容器并显式传入 `append-to` / `popper-class` / `:teleported="false"`。
