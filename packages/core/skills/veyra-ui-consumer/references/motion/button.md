# VButton 动效与光影选型指南 (`motionEffect`)

`VButton` 会自动屏蔽 `.is-text`、`.is-link`、`disabled` 与 `loading` 状态下的动效挂载，切换 `motionEffect` 时自动先清理上一任效果（按需懒加载 JS/CSS）。

| 业务场景 | 推荐 `motionEffect` | 说明 |
| --- | --- | --- |
| 常规表单保存/取消、弹窗次级按钮、表格行内操作 | `none`（或保留默认无溢光按钮） | 保持页面冷静整洁，避免多个按钮同时发光抢焦点 |
| 遵循当前主题默认签名 | `auto`（省略即可） | Soft Relief 为 `lumen-rim`；Flat Glass 为 `magnetic` |
| 首屏 Hero 主 CTA / 定价转化 / 付费开通 | `border-beam` 或 `lumen-rim` | `border-beam` 适合独立高转化主按钮；`lumen-rim` 适合双模式瓷感物理边缘追光 |
| AI 生成、智能诊断、实时硬件指令触发 | `scan-light` 或 `laser-glow` | `scan-light` 持续扫频脉冲；`laser-glow` 在悬停、聚焦及点击时触发一次斜切高光 |
| 大尺寸入口卡片式按钮 | `pointer-glow` 或 `magnetic` | 光标探照高亮或轻柔物理吸附 |
| 需要干脆触感反馈、不要发光条 | `press-ripple` 或 `magnetic` | 物理按压扩散/回弹，克制不刺眼 |

```vue
<template>
  <!-- Hero AI 生成按钮：按需开启环绕光束 -->
  <VButton type="primary" motion-effect="border-beam">开始智能构建</VButton>

  <!-- 表格行内高频操作：显式关闭签名光影 -->
  <VButton size="small" motion-effect="none">导出日志</VButton>
</template>
```
