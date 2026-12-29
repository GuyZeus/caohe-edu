import { copyFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

/**
 * 部署前缀：默认根路径；部署到 GitHub Pages 子路径时通过环境变量注入，例如 VITE_BASE=/caohe-edu/
 */
function resolveBase(raw: string | undefined): string {
  const value = (raw ?? '').trim()
  if (!value || value === '/') return '/'
  const withLeading = value.startsWith('/') ? value : `/${value}`
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`
}

/**
 * GitHub Pages 等静态托管没有 SPA 回退规则：
 * 构建结束后把 index.html 复制一份为 404.html，
 * 这样直接访问 /news/1 等深层路由刷新时仍能由前端路由接管。
 */
function spaFallback404(): Plugin {
  return {
    name: 'caohe-spa-fallback-404',
    apply: 'build',
    closeBundle() {
      const outDir = resolve(import.meta.dirname, 'dist')
      copyFileSync(resolve(outDir, 'index.html'), resolve(outDir, '404.html'))
    },
  }
}

export default defineConfig({
  base: resolveBase(process.env.VITE_BASE),
  plugins: [react(), spaFallback404()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    target: 'es2023',
    assetsInlineLimit: 4096,
  },
})
