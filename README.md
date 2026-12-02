# Frontend Performance Lab

面向熟悉接口与服务端耗时的工程师。沿着物流订单页依次观察四个时刻：第一次看见内容、最大内容出现、订单真正可操作、点击后看到反馈。课程有 18 节课和 68 个演示步骤。

## 本地运行

使用 Node.js 24 和 npm。

```sh
npm ci
npm run dev
```

打开终端显示的本地地址，首页会直接进入第一课。关闭 JavaScript 或打开 `/#course-directory` 可查看静态目录。生产构建和预览使用以下命令。

```sh
npm run build
npm run preview
```

默认部署路径是 `/`。模拟本站在 GitHub Pages 的项目子路径时，在构建和预览命令中使用相同的 `PAGES_BASE`。

```sh
PAGES_BASE=/frontend-performance-lab/ npm run check
PAGES_BASE=/frontend-performance-lab/ npm run preview
```

`npm run check` 构建网站并校验 18 节静态课页、68 个演示步骤、课程目录链接、旧地址映射和发布文件。增减课时或步骤后，在 `check.sh` 更新预期总数。构建产物在 `docs/.vitepress/dist/`。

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

前 10 节为主线，后 8 节可从目录按需选讲。用方向键或底部步骤条切步，用空格暂停或继续，用 R 重播。N 展开讲稿，F 切换演示模式，Esc 退出。开启系统「减少动态效果」时默认展示完成状态。

每节课都有独立地址。例如 `/lessons/lifecycle.html#step-2` 打开请求生命周期的第 2 步。站点首页和 `index.html` 上的旧课程或步骤链接也会跳转到对应课页，包括 `#/understand/2/2` 和 `#/request-lifecycle/2`。

## 维护课程

- 在 `docs/lessons/` 的 Markdown 文件中编辑标题、导语、问题、正文、要点、讲稿及参考资料。文件开头的元数据包含课程 ID、旧路由、场景名称和课程标签。
- 「分步讲解」中的每步依次写三级标题（短标签）、四级标题、解释段落和引用块（示例）。课堂和静态课页都读取这些文字。
- 在 `docs/course/outline.js` 调整分组及授课顺序。保留「核心问题」「课程正文」「要点」「分步讲解」「讲稿」和可选的「参考资料」小节标题。VitePress 读取这些小节供课堂搜索、讲稿和目录使用。
- `docs/player/` 包含课堂、步骤导航和动画播放控制。各课的交互场景在 `docs/scenes/`。
- `docs/.vitepress/` 配置站点和基础布局。`docs/public/.nojekyll` 会进入发布产物。

订单、PDF 依赖图和业务指标数字均为教学示例。主线程实验和 User Timing 使用浏览器 API，业务请求和计算在本地模拟。

## 发布到 GitHub Pages

现有仓库的 Pages 来源是 `main` 分支的根目录。首次发布 VitePress 版之前，从仓库 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。也可在已登录 GitHub CLI 且有 Pages 管理权限的情况下运行 `bash deploy.sh` 完成这次切换。

推送到 `main` 或在仓库的 **Actions** 页面手动运行 **Deploy course to GitHub Pages**。工作流读取 Pages 子路径，使用锁文件安装依赖，并发布构建产物。部署结果和站点地址可在 Actions 运行记录中查看。 [VitePress 发布指南](https://vitepress.dev/guide/deploy#github-pages)
