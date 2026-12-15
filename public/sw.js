importScripts('https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js');

// FoxEngine PWA — Service Worker
// Objectif : garantir que les apps DEJA INSTALLEES recoivent les mises a jour.
//  - Navigations (documents HTML) : NETWORK-FIRST -> on va toujours chercher la
//    derniere version en ligne ; repli sur le cache UNIQUEMENT hors-ligne.
//    (Corrige le HTML fige en cache des PWA installees, notamment iOS.)
//  - Toutes les autres requetes : PASSTHROUGH pur (comportement d'origine).
// skipWaiting + clients.claim : le nouveau SW s'active immediatement.
self.addEventListener('install', (event) => {
  self.skipWaiting();
});
self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});
self.addEventListener('fetch', (event) => {
  const req = event.request;
  // Uniquement les navigations de page (chargement d'un document HTML).
  if (req && req.mode === 'navigate') {
    event.respondWith(
      fetch(req).catch(function () { return caches.match(req); })
    );
    return;
  }
  // Autres requetes (JS, CSS, images, API...) : passthrough pur — inchange.
  return;
});
