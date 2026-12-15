# VInput 动效与光影选型指南 (`motionEffect`)

`VInput` 的 `motionEffect` 自动作用于内部 `.el-input__wrapper` 凹槽（`type="textarea"` 自动静默，避免大段多行文本输入产生眩光干扰）。

- **Soft Relief 默认（`auto`）**：开启 **`caret-glow`**（光标输入位置实时发光跟随）；保留 `:caret-glow="false"` 兼容开关。
- **Flat Glass 默认（`auto`）**：保持 **`none`**（中性低调聚焦边框），可按需传入 `motion-effect="caret-glow"` 启用跨主题光标追光。

| 业务场景 | 推荐 `motionEffect` | 说明 |
| --- | --- | --- |
| 高密表单批量录入字段（姓名/邮箱/备注） | `none` | 大量密集输入框保持朴素清晰聚焦环即可 |
| AI 提示词框、全局主搜索栏、命令输入 | `caret-glow` 或 `border-beam` | `caret-glow` 让每次打字都有细腻物理光随光标游走 |
| 轻悬停强调但不想在输入过程追光 | `lumen-rim` 或 `pointer-glow` | 仅沿鼠标边界追随高亮 |
| 单次触发高亮检索框 | `laser-glow` | 聚焦或点击时斜掠高光反馈 |

```vue
<template>
  <!-- 在 Flat Glass 下也可以按需开启共享光标追光 -->
  <VInput v-model="prompt" motion-effect="caret-glow" placeholder="输入 AI 指令…" />

  <!-- 普通表单次级字段显式静默 -->
  <VInput v-model="note" motion-effect="none" />
</template>
```
