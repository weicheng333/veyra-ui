# 首页、主题展示及粒子背景交付记录

日期：2026-12-02。本记录只覆盖此次附件及其后续性能改动，不代表全站所有组件重新验收。未发布线上。

## 附件任务
|序号|实现|
|---|---|
|1|首页右侧改为「从主题到界面」系统概览，移除特定按钮/流光组件演示。同步修正 Hero 中跨框架支持的过时宣传。|
|2|删除页脚 Vue/Vite 构建描述及失效翻译项。|
|3|移除页面模板卡片下的「查看结构与代码」，保留全屏预览。|
|4|两主题材质详情复用 ShowcaseExample 预览/源码模块，保留各自主题皮肤，源码首次展开挂载。|
|5|基础规范的说明与源码使用独立按钮；CSS/Token 映射从说明槽移至代码槽。修正外框嵌套和移动字阶/参数重叠。|
|6|未保存偏好时官网默认暗色，尊重已保存的用户选择；柔感浮雕初始暗色。导航「平台与适配器」缩为「平台」。|
|7|柔感浮雕基础规范页面不再渲染 main 的主题介绍 header。|
|8|从用户提供的 Vue Bits Particles 提取独立、零依赖 WebGL2 引擎 attachParticleField，注册并导出 @veyra-ui/effects/particle-field；首页 Vue 组件仅负责挂载与配色同步。|

## 动效边界及性能措施
- 粒子算法没有内联在首页；源码和类型、共享注册表、Motion Studio 渲染与轻量适配器生成脚本同步更新。
- 首页独立异步加载；桌面120/移动60粒子，DPR上限1.25，关闭连线和点击迸发。离屏和页面隐藏停止循环；低动态模式只绘静态帧；WebGL2不支持或上下文丢失时装饰降级，不影响正文。
- 销毁会移除 Canvas、观察器、全局监听器和 GPU 对象；配置更新不重建整个背景。
- 上轮的屏外官方案例延迟挂载、源码首次展开挂载继续保留，不改主题组件 API、配色、焦点追光或 Lumen 算法。
- 不能将 localhost 的时间与此前线上时间直接比较；没有声称速度提升百分比。CDN新连接异常/HTML回源及生产环境多轮统计仍需单独验证，不修改部署配置。

## 验证
- pnpm typecheck：3 successful, 3 total。
- pnpm build（包括设计系统检查）：67 pass, 0 fail。
- pnpm check:component-api：10 pass, 0 fail。
- node --test tests/particle-field.test.mjs tests/showcase-performance.test.mjs tests/official-examples.test.mjs：6 pass, 0 fail。包括无 WebGL 降级/幂等销毁和案例来源守恒。生命周期静态断言不等同于 GPU 性能测试。
- 真实 Chrome：桌面首页与暗色粒子背景、浮雕字体说明→代码切换、浮雕材质源码展开、玻璃V5源码展开、模板仅保留全屏预览，实际操作验证。交互重用现有动画、复制及 Esc 关闭处理。
- Impeccable context 与 shot 真实执行。截图：/private/tmp/veyra-completion/home-shots/{1440x1000,390x844}-full.png；/private/tmp/veyra-completion/foundation-shots/{1440x1000,390x844}-full.png。首次发现移动字阶重叠及多余外框后已修正并复拍。
- 开发中曾出现 MagicStick 缺失导入及 CSS 中误插入模板属性；均已修正，不作为验收通过的证据。

## 未验证范围
非所有593个案例逐项重测；未测低端实体手机、长时间GPU/内存曲线、真实用户p75 INP、新动效全部参数组合与多浏览器兼容性。没有使用移除特色动效的方法换取性能。

## 变更追溯
详细文件差异、原始/修改哈希、逐命令输出和隔离副本回滚测试见 /private/tmp/veyra-completion/VERIFICATION.txt、FILES.json、DIFF_FILE.patch 和 ROLLBACK.sh。回滚仅针对本轮改动，保留开工前已有未提交修改。

## 本轮文件清单
- `apps/showcase/src/components/FlatGlassMaterials.vue`
- `apps/showcase/src/components/LandingParticles.vue`
- `apps/showcase/src/components/MaterialShowcaseContainer.vue`
- `apps/showcase/src/components/ShowcaseExample.vue`
- `apps/showcase/src/components/SiteShell.vue`
- `apps/showcase/src/components/ThemeTaxonomySection.vue`
- `apps/showcase/src/components/capabilities/CapabilityPreviewStage.vue`
- `apps/showcase/src/components/foundations/FoundationColors.vue`
- `apps/showcase/src/components/foundations/FoundationGeometry.vue`
- `apps/showcase/src/components/foundations/FoundationSection.vue`
- `apps/showcase/src/components/foundations/FoundationSurfaces.vue`
- `apps/showcase/src/components/foundations/FoundationTypography.vue`
- `apps/showcase/src/composables/useSiteTheme.ts`
- `apps/showcase/src/data/sharedCapabilities.ts`
- `apps/showcase/src/i18n/locales/en-US.ts`
- `apps/showcase/src/i18n/locales/zh-CN.ts`
- `apps/showcase/src/styles/flat-glass-demo-polish.css`
- `apps/showcase/src/styles/soft-relief-demo-polish.css`
- `apps/showcase/src/views/LandingPage.vue`
- `apps/showcase/src/views/SoftReliefKit.vue`
- `docs/reviews/SHOWCASE_COMPLETION_2026-12-02.md`
- `docs/specs/SHARED_CAPABILITIES.md`
- `packages/effects/README.md`
- `packages/effects/package.json`
- `packages/effects/registry.json`
- `packages/effects/src/index.d.mts`
- `packages/effects/src/index.mjs`
- `packages/effects/src/particle-field.d.mts`
- `packages/effects/src/particle-field.mjs`
- `packages/theme-flat-glass/classification-trace.json`
- `packages/theme-soft-relief/classification-trace.json`
- `scripts/build-theme-capabilities.mjs`
- `tests/particle-field.test.mjs`

生产预览 4173 最终确认：独立 particle-field chunk 7736 字节（编码体积），背景 Canvas 1424×600；浅/深色开关 aria-checked false→true，控制台 error/warn 为 []。这不是新增背景前后的整站速度对照。
