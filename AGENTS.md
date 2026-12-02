# 交互课程的工程架构

一个步骤有两份产物：Markdown 负责讲清知识点，Vue 场景负责把这个知识点画出来。播放器用同一个步骤索引选择两者。

## 知识点写在 Markdown

每课的正文来源是 `docs/lessons/<lessonId>.md`。「分步讲解」里每步按下面四段写，段间留空行。构建时会把它们解析为 `label`、`title`、`concept`、`example`，供步骤条、右栏和搜索使用。VitePress 也用同一份 Markdown 生成静态课页。[解析器](docs/course/catalog.data.js)

```md
### 等待字典

#### 请求参数齐了，为什么没发包？

await dictionary 挂起了当前函数。下面的 getOrders(scope) 要等字典返回才会执行。

> 1.60 s 时，参数 EAST 已备齐，网络上仍没有订单请求。
```

改概念解释或案例文案时直接改 Markdown。图中的字段名、图例、当前状态由场景就近维护。操作提示写进「讲稿」，整课结论写进「要点」。

## 图写成 Vue 场景

- 在 `docs/scenes/<模块>/` 实现场景，用计算属性把 `step`、`progress` 和实验输入转换成可见状态，再用 Vue 模板绘制。代码、表格、按钮用 HTML；节点、连线和运动路径用 SVG。复用相同的业务对象或控件，例如两课都要展示可查询的订单表时，共用 [OrderScreen.vue](docs/scenes/order-case/OrderScreen.vue)。
- 按机制决定画面结构。HTML 解析用源码游标和逐步长出的 DOM 树；主线程阻塞用两份独立状态并排画出“已经算完几批”和“屏幕已经显示几批”。即使两者用同一个时钟，数值也要能分开变化。[长任务场景](docs/scenes/investigate/Loading.vue)
- 跨课复用的订单数据、时间点和推导公式放进普通 JS 模型。画布从模型取值；改基线时一并核对 Markdown 引用的数字。三节查单案例共用 [visit.js](docs/scenes/order-case/visit.js)。

## 图和文字怎样接起来

- 课页 frontmatter 的 `visual` 对应模块 `index.js` 的场景注册键。[场景注册示例](docs/scenes/investigate/index.js) 用 `createSceneComponent` 加载 Vue 组件，用 `sceneSteps(visual, …)` 按 Markdown 顺序合入每步时长等播放配置，并校验步数。增加或调换一步时，同步调整文案顺序、播放配置和画面的步骤分支。
- [CoursePlayer.vue](docs/player/CoursePlayer.vue) 把同一步的知识点送到右栏，把从 0 开始的 `step` 和 0 到 1 的 `progress` 传给场景。循环、暂停、重播、减少动态效果由[共享 GSAP 时钟](docs/player/useStepPlayback.js)统一处理。场景应能直接画出任一进度，包括从深链接进入时的状态和静态终帧。
- 回放只推进示意画面。真实 CPU 工作、网络请求或 User Timing 打点放在显式实验动作里，切步或卸载时清理未完成的工作。这样重播一帧不会多跑一次实验。
