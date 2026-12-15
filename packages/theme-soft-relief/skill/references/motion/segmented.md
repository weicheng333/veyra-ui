# VSegmented 动效控制指南 (`motionEffect`)

`VSegmented` 自带轨道与选中胶囊架构（Soft Relief 选中态使用 `lumen-rim` 与发光条，Flat Glass 使用物理弹性 `goo-indicator`），且维护横向滚动视口（`.v-segmented__viewport`）。因此为避免伪元素和弹性指示器打架，只开放开/关控制：

| 取值 | Soft Relief 行为 | Flat Glass 行为 | 适用场景 |
| --- | --- | --- | --- |
| `auto`（默认） | 每个选项挂载柔感浮雕边缘流光 | 启用液态粘滞弹性胶囊滑块 | 常规模式切换、顶栏/工作台分段控制 |
| `none` | 关闭 Canvas 流光（保留物理拟物选中底面） | 关闭弹性粘滞动效 | 极简静态表单切换或自动化测试基准页 |

```vue
<template>
  <VSegmented v-model="mode" :options="['Standard', 'Pro']" motion-effect="none" />
</template>
```
