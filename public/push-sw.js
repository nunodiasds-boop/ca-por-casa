// Web Push (secção 9): importado pelo service worker gerado pelo vite-plugin-pwa
// (workbox.importScripts em vite.config.ts). Mostra a notificação e abre a app no sítio certo.

self.addEventListener('push', (event) => {
  let dados = {}
  try {
    dados = event.data ? event.data.json() : {}
  } catch {
    dados = { corpo: event.data ? event.data.text() : '' }
  }
  const titulo = dados.titulo || 'Cá por Casa'
  event.waitUntil(
    self.registration.showNotification(titulo, {
      body: dados.corpo || '',
      tag: dados.etiqueta || undefined,
      data: { url: dados.url || '/' },
      icon: '/pwa-192x192.png',
      badge: '/pwa-64x64.png',
      lang: 'pt-PT',
    }),
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const destino = new URL(event.notification.data?.url || '/', self.location.origin).href
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((janelas) => {
      for (const j of janelas) {
        if (new URL(j.url).origin === self.location.origin) {
          return j.focus().then(() => ('navigate' in j ? j.navigate(destino) : undefined))
        }
      }
      return self.clients.openWindow(destino)
    }),
  )
})
