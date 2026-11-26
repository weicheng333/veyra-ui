# 最小交接样例 · Select

这是一次模拟的阶段性交接。所引用的项目截图实际存在，用户批准记录为空。正文可用作单文件清单模板。

**identity** · contractVersion 1，handoffId select-study，revision 2，previousRevision 1，profile 为 veyra-flat-glass / 2，flat-glass / rose。范围为选择器的收起和展开状态，阶段为核心样板校准。

**sources / artifacts** · S1 为[既有 Rose Select 截图](../reports/assets/d13/rose-select.png)，1280 × 800。用作视觉对照；对外发送本例时一并附上原图。S2 为随包的[项目快照](DESIGN_PROJECT_PROFILE.md)。P1 为下方完整 HTML，复制到 preview.html 后用浏览器打开。P1 用于核对字段、选项和触发器轮廓，原生选项列表的绘制因平台而异。

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Select handoff sample</title>
<style>
  :root { color-scheme: dark; --sample-radius: 10px }
  body { font: 16px system-ui; background: #20151d; color: #f6ecf1 }
  label, select { display: block }
  select { width: min(24rem, 100%); border-radius: var(--sample-radius);
    background: #39232f; color: inherit; padding: .4em .75em }
</style>
<label for="device">Device</label>
<select id="device"><option>Monitor</option><option>Keyboard</option></select>
</html>
```

**decisions**

| ID | 类别 | 依据与结论 |
| --- | --- | --- |
| D1 | Observed | S1 中部 Equipment 卡片，Device 标签下方显示 Monitor，展开列表中另有 Keyboard。 |
| D2 | Inferred | S1 触发器左上角接近紧凑圆角。样板试用 10px，待同尺度比较。 |
| D3 | Derived | 为键盘操作增加收起状态的焦点验收，依据 S2 的组件兼容约束。 |

**tokens / materials** · T1 为 Rose 触发器四角半径，候选值 10px，依据 D2，映射 --fg-radius-compact → --uds-radius-compact。P1 色值仅为本次校准的近似值。M1 引用 S2 中 Select 的 solid 配方，触发器为凹槽、展开列表为不透明表面；当前无独立动态装饰。

**components / applicability** · C1 归 Components / Form & Data Entry，映射 ElSelect + ElOption、v-model、label、value。候选默认 solid，区域为触发器与选项浮层，依据 M1。排除 glass，原因是浮层覆盖卡片时选项仍需清晰可读。项目矩阵为 single，快照中的实现状态与本样板的验证记录分别保留。

**baseline / locks** · B1 revision 1，Calibrating，目标环境为桌面 1280 × 800、Rose、收起及展开。L1 为待确认候选，目标 T1；批准人、消息和允差均待确认，当前生效锁为空。下次如果用户只确认收起状态的轮廓，就仅绑定 P1 对应版本、该状态和 T1，展开列表继续校准。

**verification / gaps** · 已读取 S1 并对照 D1；P1 和截图尚未做同环境视觉比对，键盘和菜单挂载待 Codex 实测。Foundations 与 Style Materials 引用现有 T1、M1，Components 仅覆盖 C1，Extended Components 无新增接口。未进入全量扩展。接收判定为可校准、待用户确认；该样例不能作为替换现有主题的授权。
