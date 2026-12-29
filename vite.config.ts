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

/** 站点源：归一化为小写主机名并去掉末尾斜杠，未配置时回退到默认 Pages 域名 */
function resolveOrigin(): string {
  const value = (process.env.VITE_SITE_URL ?? '').trim()
  if (!value) return 'https://guyzeus.github.io'
  try {
    return new URL(value).origin
  } catch {
    return value.replace(/\/+$/, '')
  }
}

/** 站点绝对地址（含部署 base），用于 canonical / Open Graph / JSON-LD */
function resolveSiteUrl(base: string): string {
  return `${resolveOrigin()}${base}`
}

/** 把 index.html 中的 __SITE_URL__ 替换为当前构建的站点地址 */
function seoHtmlPlugin(base: string): Plugin {
  return {
    name: 'caohe-seo-html',
    transformIndexHtml(html) {
      return html.replaceAll('__SITE_URL__', resolveSiteUrl(base))
    },
  }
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

export default defineConfig(() => {
  const base = resolveBase(process.env.VITE_BASE)
  return {
    base,
    plugins: [react(), seoHtmlPlugin(base), spaFallback404()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    build: {
      target: 'es2023',
      assetsInlineLimit: 4096,
    },
  }
})