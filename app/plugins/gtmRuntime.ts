export default defineNuxtPlugin(() => {
  if (import.meta.server) return
  const gtmId = useRuntimeConfig().public.gtmId
  if (!gtmId) return

  const browser = window as Window & { dataLayer?: unknown[] }
  const dataLayer = (browser.dataLayer ??= [])
  dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' })
  useHead({
    script: [{ key: 'gtm', async: true, src: `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}` }],
  })
})
