import { defineConfig } from 'vitepress'

const basePath = (process.env.PAGES_BASE || '').replace(/^\/+|\/+$/g, '')

export default defineConfig({
  lang: 'zh-CN',
  title: 'Frontend Performance Lab',
  description: '沿着物流订单页学习前端性能排查与上线保障。',
  base: basePath ? `/${basePath}/` : '/',
  appearance: false,
  cleanUrls: false
})
