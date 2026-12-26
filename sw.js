// Notificaciones de mapochoverde.cl. Se instala solo en el navegador de quien toca «Avisarme».
// No guarda páginas ni interviene la navegación: solo muestra el aviso y abre la página.
const PAGINA = '/?de=aviso#cambios';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(clients.claim()));
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data.json(); } catch (x) {}
  e.waitUntil(registration.showNotification(d.t || 'Hay una actualización', {
    body: d.x || 'Toca para ver qué cambió.', icon: '/apple-touch-icon.png', lang: 'es-CL', tag: 'mapocho', renotify: true }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil((async () => {
    for (const c of await clients.matchAll({ type: 'window' })) {
      try { await c.navigate(PAGINA); return await c.focus(); } catch (x) {}
    }
    return clients.openWindow(PAGINA);
  })());
});
// Algunos navegadores cambian la dirección del aviso cada cierto tiempo: se avisa la nueva y se borra la anterior.
self.addEventListener('pushsubscriptionchange', e => e.waitUntil((async () => {
  const manda = (r, s) => fetch('/avisos/' + r, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(s) });
  const { k } = await (await fetch('/avisos/llave')).json();
  const s = e.newSubscription || await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: k });
  await manda('alta', s);
  if (e.oldSubscription) await manda('baja', { endpoint: e.oldSubscription.endpoint });
})()));
