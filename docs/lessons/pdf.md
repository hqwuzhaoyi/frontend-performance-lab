---
lessonId: "pdf"
route: "investigate/4"
visual: "pdf"
label: "BUNDLE / DEPENDENCY GRAPH"
---

# Case 04 · 新增 PDF 预览，首屏却变慢了

一个低频功能，为什么让所有用户都付出了加载成本？

## 核心问题

PDF 预览未渲染，相关 JavaScript 是否已经被加载？

## 课程正文

静态 import 可能把 pdfjs-dist 或其依赖纳入首屏模块图。网络、解压、解析、编译与执行均有成本；Worker 通常在预览初始化时另行加载，取决于配置。

## 要点

拆包不等于按需加载，要检查实际首屏请求。

## 分步讲解

### 静态引入

#### 静态依赖会进入入口的加载链路

订单入口静态引入 PDF 预览时，打包器可能把预览库放进入口包或首屏加载的依赖包。用户尚未打开预览也会下载它。

> 这组模拟产物的首屏脚本为 2.5 MB，其中包含 PDF 预览依赖。

### 按需加载

#### 把预览模块的加载推迟到使用时

动态 import 可以把预览拆成独立模块。只有应用也推迟挂载预览组件，这次加载才会等到用户需要它。

> 订单列表先加载 0.5 MB 的核心脚本，PDF 模块此时尚未请求。

### 打开预览

#### 首次预览要承担尚未支付的加载成本

用户首次打开 PDF 时，应用才取回预览模块、初始化阅读器，并按配置启动 Worker。

> 这次打开预览把 PDF 库和 Worker 接入了加载链路；此前打开订单列表的用户已经省掉了这部分首屏下载。

## 讲稿

5 min。对比构建产物和依赖关系，点击模拟预览。展示 React.lazy + 动态 import，并说明组件必须条件挂载，否则仍会提前加载。预览依赖的大小是教学示例，不是实测 PDF.js。

## 参考资料

- [Google · Reduce JavaScript payloads with code splitting](https://web.dev/articles/codelab-code-splitting)
- [PDF.js 官方项目](https://github.com/mozilla/pdf.js)
