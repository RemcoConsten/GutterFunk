// Keeps the game on the device, so it also starts without internet.
const NAME = 'gutter-funk-b31ef12698';
const GAME = ["play.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "lib/addons/geometries/RoundedBoxGeometry.js", "lib/addons/objects/Reflector.js", "lib/addons/postprocessing/EffectComposer.js", "lib/addons/postprocessing/MaskPass.js", "lib/addons/postprocessing/OutputPass.js", "lib/addons/postprocessing/Pass.js", "lib/addons/postprocessing/RenderPass.js", "lib/addons/postprocessing/ShaderPass.js", "lib/addons/postprocessing/UnrealBloomPass.js", "lib/addons/shaders/CopyShader.js", "lib/addons/shaders/LuminosityHighPassShader.js", "lib/addons/shaders/OutputShader.js", "lib/addons/utils/BufferGeometryUtils.js", "lib/cannon-es.js", "lib/three.module.min.js", "leaderboard/shared/names.js", "leaderboard/shared/score.js", "leaderboard/web/house.js", "leaderboard/web/leaderboard.config.js", "leaderboard/web/leaderboard.js", "speed-test.js"];
addEventListener('install', e => { e.waitUntil(caches.open(NAME).then(c => c.addAll(GAME.map(u => new Request(u, { cache: 'reload' })))).then(() => skipWaiting())); });
addEventListener('activate', e => { e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('gutter-funk-') && k !== NAME).map(k => caches.delete(k)))).then(() => clients.claim())); });
addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('.mp4')) return;      // the trailers always come from the web
  if (q.mode === 'navigate') {                                                                       // pages: the newest one if there is internet, the kept one if not
    const page = u.pathname.endsWith('play.html');
    e.respondWith(fetch(q).then(r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(NAME).then(k => k.put(page ? 'play.html' : 'index.html', c))); } return r; }).catch(async () => await caches.match(page ? 'play.html' : 'index.html') || caches.match('play.html')));
    return;
  }
  e.respondWith(caches.match(q, { ignoreSearch: true }).then(m => m || fetch(q)));
});
