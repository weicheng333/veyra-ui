# 背景特效分类与直接画布预览

## 实现
- 用户授权新增 `background-effects`（背景特效 / Background Effects）。权威字典交互与动效子分类由12增至13，总二级分类由47增至48；五个一级目录、组件下十组保持不变。分类Schema、数量校验、文档及分类目录计数同步更新。
- 空间粒子背景改归背景特效，原稳定能力ID和公开JS API保持不变。交互粒子扩散与轨迹仍属于粒子特效，不混并。
- 应用场景为 `Background`。能力资源库缩略图和工作台预览均直接铺满展示画布，不含演示按钮、卡片、图标或文字载体。
- 背景自动播放，提供暂停/继续；不显示无意义的触发计数和物理读数。退出页面时继续复用引擎销毁逻辑，未改动官方粒子算法或首页Classic参数。

## 验证
`pnpm typecheck`：3 successful, 3 total；`pnpm build`：67 pass, 0 fail；`node --test tests/background-effects.test.mjs tests/official-particles-source.test.mjs`：4 pass, 0 fail。
真实Chrome：能力库显示分类目录13，背景特效1项、粒子特效1项；背景筛选得到空间粒子背景。进入工作台观察到纯粒子画布，实际点击暂停/继续，控制台error/warn为[]。
Impeccable截图位于 `/private/tmp/veyra-background-category/shots/`，包括1440×1000和390×844。未部署线上，未逐项重测其余21项动效。

## 文件与回滚
详见 `/private/tmp/veyra-background-category/FILES.json`、`DIFF_FILE.patch`、`VERIFICATION.txt`、`ROLLBACK.sh`。回滚在独立副本上验证，只撤销本轮变化，保留此前未提交修改；实际仓库回滚后重新生成轻量适配器。
