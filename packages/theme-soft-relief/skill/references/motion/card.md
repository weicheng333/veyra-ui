# VCard 动效与光影选型指南 (`motionEffect`)

`VCard` 适合展示结构化内容卡片与核心特性模块。切换到内部扫光类（`scan-light` / `laser-glow` / `pointer-glow`）时，适配器会自动切换 `overflow: hidden` 裁切内光，切换回 `lumen-rim` / `border-beam` 时自动恢复 `overflow: visible`。

| 业务场景 | 推荐 `motionEffect` | 说明 |
| --- | --- | --- |
| 长列表/密集信息展示卡片、统计表格外框 | `none` | 降低大面积页面视觉噪声 |
| 主题默认卡片质感 | `auto`（省略即可） | Soft Relief 默认 `lumen-rim`；Flat Glass 默认 `pointer-glow` |
| 设备遥测状态卡、模型训练监控面板 | `scan-light` | 持续低存在感激光扫描，体现实时在线状态 |
| 主推方案卡 / 重点增值套餐 / 推荐卡 | `border-beam` 或 `lumen-rim` | 外框轨道或微拟物物理流光锚定视线焦点 |
| 交互展台、暗色多卡矩阵探索区 | `pointer-glow` 或 `laser-glow` | 指针跟随聚光或悬停一闪的高亮质感 |

> **禁止**：不要给内部包含非 Teleport 下拉弹层的卡片开启 `scan-light` / `laser-glow` / `pointer-glow`，防止被 `overflow: hidden` 裁切。

```vue
<template>
  <VCard motion-effect="scan-light" shadow="never">GPU Telemetry Node</VCard>
</template>
```
