# 音乐与金融页面样例

在仓库根启动。页面使用 Native CSS Flat Glass 和浏览器原生 JavaScript。示例无需安装新的前端依赖。

```sh
node prototypes/design-agent/examples/serve.mjs 5193
```

- [音乐工作台](http://127.0.0.1:5193/prototypes/design-agent/examples/music/)支持歌单选曲、播放与暂停状态、进度条、下一首和队列重排。曲目、艺术家与时长为示例数据，播放时间由浏览器计时，样例无音轨。
- [资产工作台](http://127.0.0.1:5193/prototypes/design-agent/examples/finance/)支持资产总览、行情定位和按标的筛选交易记录。资产、价格和记录为示例数据。

`node prototypes/design-agent/examples/replay.mjs` 通过真实 Engine 生成两个样例的需求快照、参考包、蓝图、实施规格与校验记录。测试项目使用获准的本地图像夹具和合成 Owner 在场输入。页面根据已记录的宿主提议实现，由本地浏览器独立验收。

在另一个终端复跑浏览器检查。Chrome 需已安装。第三个参数可传入本机 Playwright 的 ESM 入口路径。

```sh
node prototypes/design-agent/examples/browser-check.mjs http://127.0.0.1:5193 /tmp/veyrui-browser-check /absolute/path/to/playwright/index.mjs
```
