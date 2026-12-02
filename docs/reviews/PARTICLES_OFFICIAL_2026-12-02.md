# 首页粒子背景：官网 Code 校准

- 官方页面：https://vue-bits.dev/backgrounds/particles 。实际浏览器打开 Code 面板并按其显示的 https://vue-bits.dev/r/Particles.json 下载完整组件。
- 下载原件保存在 `docs/reference/vue-bits/Particles.vue`；SHA256：`bcdefd9d084e08c177ee932487d9acdfddcd51374839b712e0e6f70bae0bf1a3`。该完整原件与此前用户粘贴组件逐字一致。
- 运行引擎继续位于独立共享包 `packages/effects/src/particle-field.mjs`。四段官方 GLSL 原样保留，新增测试逐字比对。Vue 生命周期被适配为 attach/cleanup，保留离屏/后台暂停、低动态静态帧及资源释放，不改变正常模式的官方运动/着色算法。
- 上轮偏差来自首页参数：60/120粒子、尺寸45、透明度0.35、速度0.05和弱光晕。这次按官网 Classic 使用200个白色粒子、尺寸100、速度0.1、Glow0.5、Twinkle0.3、Opacity1，开启Intro、视差、Click Burst，使用官方自动DPR上限2；移动端不再静默削减数量。
- 延续首页 Hero 的背景位置，不改变其布局、主题家族、配色开关或组件API。
- 注册表新增 Classic 预设并作为本能力默认，原轻量预设作为可选项保留。主题组件清单无重分类。

## 验证

`pnpm typecheck`：3 successful, 3 total；`pnpm build`：67 pass, 0 fail；`node --test tests/official-particles-source.test.mjs tests/particle-field.test.mjs`：4 pass, 0 fail。
Chrome 实际查看首页并点击背景；截图观察到清晰的白色空间粒子，控制台 error/warn 为 []。不根据一张静态截图宣称帧率或所有交互参数通过。
Impeccable 桌面/移动截图：`/private/tmp/veyra-particles-official/shots/1440x1000-full.png` 与 `390x844-full.png`。
未部署线上；未做实体低端手机GPU性能及全参数组合测试。

变更包、差异、完整命令输出和隔离回滚记录位于 `/private/tmp/veyra-particles-official/`。
