# 第零泳道 · 星期八

> 一九九九年七月零日，星期八。<br>
> 放学铃已经响过了。教室的水刚好淹到椅脚。<br>
> 黑板上有两行字，最后一笔还没擦掉。

**[走进教室](https://darkflam3mast3r.github.io/lane-zero/)**　·　[离线单文件](https://github.com/DarkFlam3Mast3r/lane-zero/releases/latest/download/LaneZero.html)　·　[55 秒有声短片](https://github.com/DarkFlam3Mast3r/lane-zero/releases/latest/download/LaneZero.mp4)　·　[六张 4K 壁纸](https://github.com/DarkFlam3Mast3r/lane-zero/releases/latest/download/LaneZero-4K.zip)

[![放学后的三年二班。课桌漂在水里，晚霞透过窗帘，旧电视正在播放泳馆的画面。](assets/fallback-room.jpg)](https://darkflam3mast3r.github.io/lane-zero/)

一段可以自由环顾的三维梦境。从晚霞里的三年二班出发，点课桌上的旧电视走进云海市少年游泳馆，再沿水里的楼梯回到教室。两处空间有 12 个镜头和三种时段。

## 第一次来

戴上耳机，按 **M** 打开声音，再按 **V** 放映。镜头从空教室出发，跟着一通电话走完一圈。放映结束后，仍然可以自己逛。手机上点扬声器和右下角的三角形。

- 点黑板或红气球，看看迟迟没被擦掉的约定。点左下角的箭头，找找墙上的全班合影。照片可以进去。
- 到泳馆后点水面、纸船或金鱼。电话亭里有三段不同的留言。接通电话时，留意倒影和天空谁先入夜。
- 汽水机有三层货架，每一层都通往不同的时刻。瓶盖里还有字。

[![空中游过的金鱼和水里的电话亭，远处的楼梯通向教室。](assets/fallback-sunset.jpg)](https://darkflam3mast3r.github.io/lane-zero/)

| 操作 | 快捷键与手势 |
| --- | --- |
| 环顾、缩放 | 拖动、滚轮或双指捏合 |
| 小步移动 | W A S D |
| 切换镜头 | ← →，或按编号选择。教室 1–5，泳馆 1–7 |
| 晴昼、晚霞、星夜 | T 或点挂钟，右上角的入场券也可以直接选时刻 |
| 让雨倒流 | 在泳馆按 G 或点雨云 |
| 接听或挂断 | 在泳馆按 Enter 或点红色电话亭 |
| 在教室和泳馆之间穿行 | E 或点旧电视、楼梯 |
| 音效、暂停 | M、空格 |
| 自动放映、退出当前演出 | V、Esc |
| 全屏、隐藏界面、导出无界面 PNG | F、H、P |
| 回到晚霞里的教室、查看入场券 | R、? |

## 打开方式

网页和单文件版都能直接运行。下载 `LaneZero.html` 后用 Chrome 或 Edge 打开即可，离线版内嵌了脚本和素材，不发起网络请求。实时画面需要 WebGL 2，不支持时可以翻看六张场景剧照。界面会自动隐去，移动鼠标或触摸可唤回。系统偏好“减少动态效果”时，场景从暂停状态开始。

## 画面与声音

教室、桌椅、电扇、老电视、泳池、楼梯、金鱼和布帘均由 Three.js 几何体构建。自写 GLSL 负责鱼鳍和布帘的运动、镜面倒影、折射、焦散、环境遮蔽、体积光和辉光。远景使用内置 imagegen 生成的 [晴昼](assets/summer.png)、[晚霞](assets/afterglow.png)、[星夜](assets/midnight.png) 天空贴图，保留了[完整提示词](assets/art.txt)。Three.js 的 MIT 许可已嵌入网页。

水花、脚步、风、电话铃和放学铃通过 Web Audio 实时合成。网页初始静音，留言用字幕呈现。短片为 1920 × 1080、60 帧每秒，另有立体声音轨。壁纸由场景直接渲染至 3840 × 2160。

## 本地构建

需要 Node.js 和 npm。安装依赖后，`npm run build` 输出供 GitHub Pages 使用的 `index.html` 和单文件版 `dist/第零泳道.html`。Pages 使用 `main` 分支的根目录。若部署到其他地址，可在 `build.cjs` 调整分享网址。

```sh
npm ci
npm run build
npm test
npm run discover
npm run journey
```

- 测试需要本机 Chrome。`npm test` 检查首次进入、重置、操作、导图、屏幕旋转、双指缩放及无 WebGL 的剧照模式。`npm run discover` 检查汽水机与三张照片的回程。`npm run journey` 在离线模式下完整跑一次自动放映。
- `npm run stills` 生成六张壁纸到 `dist/`，更新备用图和教室里的照片后重新打包。
- `npm run film` 使用 FFmpeg 和 libx264 逐帧导出 `checks/final.mp4`。生成过程沿用网页的分镜和音效。
- `src/story.js` 负责镜头和两处空间的穿行，`src/tour.js` 负责分镜时间线。`src/room.js`、`src/school.js` 和 `src/album.js` 负责教室与照片，`src/hall.js` 和 `src/soda.js` 负责泳馆和汽水机。`src/materials.js`、`src/water.js`、`src/optics.js` 负责材质、水面和后期。
