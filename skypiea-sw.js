/* Giúp trang Skypiea mở được khi mất sóng. Chỉ được cài khi người xem bấm lưu một nơi (xem labs/sky-save.js), và chỉ lo riêng trang /skypiea, không đụng tới trang khác.
   Có mạng: trang luôn lấy bản mới nhất. Mất mạng, hoặc chờ quá 4 giây: dùng bản đã lưu trong máy. Dữ liệu núi, dự báo của từng nơi do sky-save.js tự giữ, không đi qua đây. */
const KHUNG = 'skypiea-khung', THU = /^(localhost|127\.)/.test(location.hostname);   // THU: đang xem thử trên máy thì luôn lấy tệp mới trước

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

const tim = async (r, o) => (await caches.open(KHUNG)).match(r, { ignoreVary: true, ...o });
const mang = (r, ms) => new Promise((ok, no) => { const t = setTimeout(no, ms, new Error('slow')); fetch(r).then(v => { clearTimeout(t); ok(v); }, x => { clearTimeout(t); no(x); }); });
const giu = async (k, v) => { const c = await caches.open(KHUNG); await c.put(k, v); };

async function trang(e) {
  try { const v = await mang(e.request, 4000); if (v.ok && !v.redirected) e.waitUntil(giu('/skypiea', v.clone())); return v; } catch (x) { return await tim('/skypiea') || fetch(e.request); }
}
/* tệp có ?v= thì không bao giờ đổi, có rồi là dùng luôn. Tệp không có ?v= thì dùng bản đang có, đồng thời hỏi xem đã có bản mới chưa */
async function tep(e, u) {
  const r = e.request, co = THU ? null : await tim(r), moi = async () => {
    const v = await fetch(r); if (v.status === 200) { const b = v.clone(); e.waitUntil((async () => { const c = await caches.open(KHUNG); await c.put(r, b); if (u.search) for (const k of await c.keys()) { const o = new URL(k.url); if (o.origin === u.origin && o.pathname === u.pathname && o.search !== u.search) await c.delete(k); } })().catch(() => { })); } return v;
  };
  if (co) { if (!u.searchParams.has('v')) e.waitUntil(moi().catch(() => { })); return co; }
  try { return await moi(); } catch (x) { const cu = await tim(r) || await tim(r, { ignoreSearch: true }); if (cu) return cu; throw x; }
}
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || r.headers.has('range')) return;
  if (r.mode === 'navigate') { if (u.origin === location.origin && /^\/skypiea(\.html)?$/.test(u.pathname)) e.respondWith(trang(e)); return; }
  if (u.origin === location.origin) { if (/^\/(assets|css|js|labs)\/|^\/skypiea\.webmanifest$/.test(u.pathname)) e.respondWith(tep(e, u)); return; }
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) e.respondWith(tim(r.url).then(v => v || fetch(r)));
});
