# VSegmented 隐藏滚动条与长标签溢出修复

## 改动
- 在 Core 的 VSegmented 扩展层中为横向 group 增加一个 Vue 管理的局部滚动视口，非 Showcase 页面补丁。
- 两个主题各自导入结构 CSS：根背景受可用宽度约束，标签保留自然宽度及内边距，不挤压、省略或换行；空间不足时可横滚。
- 隐藏标准及 WebKit 滚动条，保留触控板、触摸和原生键盘单选行为。选中项自动滚入局部视口，不触发整页 scrollIntoView。
- 关闭主题动效时仍保留布局处理；竖向及空选项不包裹横向视口。方向变化时重挂需要更新 DOM 目标的主题增强器。
- 柔感浮雕的 Lumen Canvas 移到滚动视口外的组件根中，通过可选 canvasHost/canvasViewport 同步位置及屏外可见性，保留外部流光。其他调用者默认挂载方式不变。
- 所有 Props、Events、Slots、Expose 与 v-model 沿用原组件，不增加下拉替代或页面专用特例；分类及物料清单不变。

## 实测
真实Chrome共享动效工作台的基础运动类型：组件宽246px，内容视口236px，内容总宽383px；四个选项各约93px，scrollbar-width为none。原生方向键切换到「纯粹淡入」后，局部scrollLeft从0变成146.5px；流光Canvas的父元素是组件根，不在滚动裁剪层内。截图可见外部辉光。
玻璃主题官方分段示例点击Tue后正确选中，滚动条为none；动态选择Vertical后，实际竖向组无横向视口。未进行实体触摸设备和RTL浏览器操作验证。
浏览器日志中没有发现项目错误；记录过一条chrome-extension来源的startsWith错误，属于浏览器扩展录制器，不作为项目功能错误。

## 验证结果
- BASELINE `pnpm typecheck`：3 successful, 3 total，exit 0。
- MODIFIED `pnpm typecheck`：3 successful, 3 total，exit 0。
- `pnpm check:component-api`：10 pass / 0 fail，exit 0。
- `node --test tests/segmented-overflow.test.mjs`：4 pass / 0 fail，exit 0。覆盖SSR API/原始文字、竖向与空列表、局部滚入/观察器清理、两主题隐藏条CSS。
- 最终 `pnpm build`：三个构建任务成功、Vite产物生成；随后静态检查68项中67 pass、1 fail，整体exit 1。失败为另一份临时新增的外部规范文档（后已转为 `veyra-ui-consumer` Skill 并移除）被链接检测识别出正则片段 `@veyra-ui\\/theme-[a-z0-9-]+`；本次未改动该无关文件或放宽检查。
- Impeccable desktop/mobile截图：`/private/tmp/veyra-segmented-scroll/shots/`。当前未部署线上。

## 交付
文件清单、原始哈希、差异、命令完整输出及隔离副本回滚记录见 `/private/tmp/veyra-segmented-scroll/`。回滚只针对本轮，保留此前的其他修改。
