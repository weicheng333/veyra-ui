# VTag / VCheckTag 动效选型指南 (`motionEffect`)

> **关键提醒**：Element Plus 的 `effect="dark" | "light" | "plain"` 控制的是标签配色底色；**光影特效必须传 `motion-effect="..."`**，两者完全正交、互不冲突。

| 组件 | 业务场景 | 推荐 `motionEffect` | 禁用说明 |
| --- | --- | --- | --- |
| `VTag` / `VCheckTag` | 表格状态列、列表筛选标签、常规属性 Tag | `auto`（默认即 `none`） | 高频重复组件默认零特效零开销 |
| `VTag` | 头部功能角标（`NEW` / `AI BETA` / `LIVE`） | `laser-glow` 或 `scan-light` | — |
| `VTag` | 重点权益/VIP 徽章 | `border-beam` 或 `lumen-rim` | 体积较小，不开放 `pointer-glow` 和 `magnetic` |
| `VCheckTag` | 关键工作台已选筛选胶囊、强调切换标签 | `lumen-rim` / `border-beam` / `laser-glow` | 仅支持轻量边界/扫光，不支持 `scan-light` |

```vue
<template>
  <VTag effect="plain" type="primary" motion-effect="border-beam">PRO</VTag>
  <VCheckTag v-model:checked="aiOnly" motion-effect="laser-glow">仅看 AI 能力</VCheckTag>
</template>
```
