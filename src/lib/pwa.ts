/** 仅在正式构建且浏览器支持 Service Worker 时注册，开发环境不注册以免缓存干扰 HMR */
export function registerServiceWorker() {
  if (!import.meta.env.PROD || typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return

  const register = () => {
    const base = import.meta.env.BASE_URL
    void navigator.serviceWorker.register(`${base}sw.js`, { scope: base }).catch(() => {
      /* 注册失败不影响正常浏览，下次访问会重试 */
    })
  }

  if (document.readyState === 'complete') register()
  else window.addEventListener('load', register, { once: true })
}