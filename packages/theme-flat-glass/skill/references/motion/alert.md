# VAlert 动效选型指南 (`motionEffect`)

> **关键提醒**：`VAlert` 的 `effect="light" | "dark"` 是原生明暗对比变体；**光影特效请传 `motion-effect="..."`**。

| 业务场景 | 推荐 `motionEffect` | 说明 |
| --- | --- | --- |
| 常规说明提示、表单校验汇总 | `auto`（默认 `none`） | 保持文字最高对比度可读性 |
| 系统实时检测公告、关键状态上线通知 | `scan-light` 或 `lumen-rim` | 用轻微扫描线或柔光边界提示状态活跃 |
| 高优先级安全警示 / 限时升级公告条 | `border-beam` 或 `laser-glow` | 在不破坏排版的前提下第一时间吸引视线 |
| 交互引导型横幅（内部带跳转链接） | `pointer-glow` | 鼠标掠过提供轻量区域高光 |

```vue
<template>
  <VAlert
    type="info"
    effect="light"
    motion-effect="border-beam"
    title="系统架构升级已完成"
    :closable="false"
    show-icon
  />
</template>
```
