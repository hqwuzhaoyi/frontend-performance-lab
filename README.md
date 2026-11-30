# Frontend Performance Lab

面向熟悉接口与服务端耗时的工程师。沿着物流订单页依次观察四个时刻：第一次看见内容、最大内容出现、订单真正可操作、点击后看到反馈。讲者用「下一步／下一课」推进演示。

## 本地运行

无需安装依赖。直接用浏览器打开 `index.html`，或通过本地 HTTP 服务运行：

```sh
python3 -m http.server 8000
```

访问 `http://localhost:8000/`。所有资源使用相对路径，Hash 路由可用于 GitHub Pages。课程从 [按下 Enter 之后](./index.html#/understand/1) 开始。18 节课共 68 个演示步骤，原有章节和步骤链接仍可直接打开。使用左右方向键或底部步骤条在本课中切换画面，末步的「下一课」进入下一节（输入控件聚焦时保留默认操作），R 重播本步，N 展开讲稿，F 切换演示模式，Esc 退出。左侧目录可跳转章节，支持移动端和深色主题。

## 课程大纲

| 目录 | 课程顺序 |
|---|---|
| 01. 第一次看见内容 | 按下 Enter → 浏览器拿到 HTML → 体验里程碑 |
| 02. 最大内容出现 | Core Web Vitals → 图片 LCP 四段耗时 |
| 03. 订单真正可操作 | 订单就绪瀑布图 → 接口迟发 → 接口返回后 Loading → 自定义业务就绪打点 |
| 04. 点击后看到反馈 | 输入排队、回调处理与下一帧呈现 |
| 选讲 · PDF 预览 | PDF 依赖 → 加载策略权衡 |
| 选讲 · 请求链路与缓存 | 请求生命周期 → 发布与旧资源 |
| 选讲 · 上线保障 | RUM 下钻 → CI 性能预算 → 灰度决策 → 治理闭环 |

前 10 节为主线，后 8 节可从目录按需选讲。分享总时长及各选讲专题的现场时间由讲者决定。

页面内「讲稿」包含每节提示、假设及过渡。LCP/INP 模拟依据 Google 官方文档；全部订单和业务性能数字都是虚构教学数据。PDF 依赖图及大小为模拟，未实际引入 pdfjs-dist。主线程实验与 User Timing 使用真实浏览器 API，但业务请求/计算是本地模拟。未连接真实业务系统、监控或 CI/CD 平台。不会上传用户数据。

## 发布到 GitHub Pages

### 使用 GitHub CLI（新建公开仓库）

先在本机安装 `gh`（macOS: `brew install gh`），并运行 `gh auth login`。然后在解压的项目根目录执行：

```sh
bash deploy.sh
```

脚本以当前 gh 登录账号创建新公开仓库 `frontend-performance-lab`、提交本地文件、推送 main，并请求开启 main 根目录的 Pages。要求 GitHub CLI 登录态有仓库创建、推送与 Pages 管理权限。若同名仓库已存在，脚本停止，不会覆盖已有仓库。Pages 生成是 GitHub 自己的异步构建过程；脚本只会查询 Pages 状态，不声称站点已上线。

若最后一步因权限失败，可在 GitHub 仓库 Settings → Pages → Build and deployment → Source 选择 Deploy from a branch → main → /(root) → Save。Actions / Pages 设置页面可查看真实部署结果。

### 手动发布

新建公开仓库 `frontend-performance-lab`（不自动生成 README），上传 `index.html`、`style.css`、`classroom.css`、`course.js`、`app.js`、`components/`、`lessons/`、`vendor/`、`.nojekyll`、`README.md`，在 Settings → Pages 选择 main 与 /(root)。默认项目网站地址形如 `https://<owner>.github.io/frontend-performance-lab/`，以 Pages 设置显示为准。

## 文件

- `index.html` — 应用入口与课程框架
- `style.css` — 响应式、深色、演示样式
- `course.js` — 18 节课程正文、讲稿与参考链接
- `app.js` — 课程路由、目录、讲解和步骤导航；课内切换更新已挂载的场景，切换课程时清理动画与实验。画布随视口调整，代码和补充解释可在「实验说明」中查看
- `lessons/` — 18 个实验组件，每个函数接收画布容器，需要步骤、导航或清理时使用第二个参数 `context`
- `components/classroom.js` — 共享课程目录、步骤导航与右侧讲解面板
- `components/controls.js` — 模式选择、参数滑块、指标卡、阶段流程和实验面板
- `components/graphics.js` — 浏览器预览、SVG 图元、对比条和交互式耗时分解图
- `components/playback.js` — GSAP 瀑布图时钟、拖动与回放控件、网络请求动画
- `vendor/` — 本地随站发布的 GSAP 播放依赖
- `deploy.sh` — 在本机登录 GitHub CLI 后创建仓库并启用 Pages
- `check.sh` — 课程静态文件的 JS 语法检查

## 官方资料

- [Google: Understand the critical path](https://web.dev/learn/performance/understanding-the-critical-path)
- [Google: Largest Contentful Paint](https://web.dev/articles/lcp)
- [Google: Optimize LCP](https://web.dev/articles/optimize-lcp)
- [Google: Optimize INP](https://web.dev/articles/optimize-inp)
- [Google: Code splitting](https://web.dev/articles/codelab-code-splitting)
- [Chrome DevTools Performance](https://developer.chrome.com/docs/devtools/performance/)
- [GitHub Pages REST API](https://docs.github.com/en/rest/pages/pages)
