/* Lưu một nơi vào máy để dùng Skypiea khi mất sóng.
   Mỗi nơi là một ngăn riêng trong bộ nhớ của trình duyệt (Cache Storage): ô bản đồ núi, nước, nhà, loại đất, ảnh vệ tinh, độ tối bầu trời, và dự báo kèm giờ lưu. Bản thân trang thì /skypiea-sw.js giữ. Mọi thứ chỉ nằm trên máy người xem.
   Tệp này nạp trước sky-land.js và sky-places.js, hai tệp đó lấy dữ liệu bản đồ qua layTep(). */
(function (g) {
  const NGAN = 'skypiea-noi ', KHUNG = 'skypiea-khung', GHI = '/skypiea/noi.json', can = 'caches' in g && 'serviceWorker' in navigator && g.isSecureContext;
  const ten = o => NGAN + o.lat.toFixed(4) + ',' + o.lng.toFixed(4), cung = (a, b) => ten(a) === ten(b);
  const khoa = u => u.replace(/(openfreemap\.org\/planet)\/[^/]+\/(?=\d)/, '$1/');   // địa chỉ ô bản đồ có ngày phát hành, bỏ đi để bản đã lưu vẫn khớp khi bản đồ ra bản mới
  const ngu = ms => new Promise(r => setTimeout(r, ms));
  const mang = async (u, ms) => { const c = new AbortController(), t = setTimeout(() => c.abort(), ms); try { return await fetch(u, { signal: c.signal }); } finally { clearTimeout(t); } };
  let noi = [];   // những nơi đã lưu, mới nhất đứng đầu: {place, at, wt, wx, size}

  /* lấy một tệp dữ liệu: đã lưu thì dùng luôn, chưa thì tải, rớt mạng thì thử thêm một lần. moi: hỏi mạng trước rồi mới tới bản đã lưu */
  g.layTep = async (u, moi) => {
    await S.ready;
    const cu = async () => noi.length ? caches.match(khoa(u), { ignoreVary: true }).catch(() => null) : null; if (!moi) { const v = await cu(); if (v) return v; }
    for (let i = 0; i < 2; i++) { try { return await mang(u, moi ? 5000 : 20000); } catch (e) { if (moi || navigator.onLine === false) break; await ngu(500); } }
    const v = moi && await cu(); if (v) return v; throw new Error('offline');
  };

  const doc = async () => {
    if (!can) return noi = []; const l = []; for (const k of await caches.keys()) if (k.startsWith(NGAN)) { const r = await (await caches.open(k)).match(GHI); if (r) l.push(await r.json()); } return noi = l.sort((a, b) => b.at - a.at);
  };
  const ghi = async s => (await caches.open(ten(s.place))).put(GHI, new Response(JSON.stringify(s), { headers: { 'content-type': 'application/json' } }));

  const xa = (a, b) => Math.hypot(a.lat - b.lat, (a.lng - b.lng) * Math.cos(a.lat / 57.3)) * 111;
  const S = g.SAVED = {
    can, ready: doc().catch(() => []), all: () => noi, same: cung, of: o => noi.find(s => cung(s.place, o)) || null,
    /* nơi đã lưu gần nhất trong vòng d km, để người đang đi quanh đó vẫn có dự báo */
    near: (o, d) => noi.map(s => [xa(s.place, o), s]).filter(x => x[0] <= d).sort((a, b) => a[0] - b[0]).map(x => x[1])[0] || null,
    async weather(o, wx) { const s = S.of(o); if (s) { s.wx = wx; s.wt = Date.now(); await ghi(s).catch(() => { }); } },
    /* files: ô bản đồ của nơi này; frame: tệp của trang; step(phần đã xong, 0 đến 1). Trả về nơi đã lưu, ném lỗi 'net' khi thiếu tệp, 'full' khi máy hết chỗ, 'ban' khi trình duyệt không cho giữ trang */
    async add(o, { files, frame, wx, sqm }, step) {
      const c = await caches.open(ten(o)), k = await caches.open(KHUNG), q = [...frame.map(u => [k, u, new URL(u, location.href).href]), ...files.map(u => [c, u, khoa(u)])], n = q.length; let xong = 0, thieu = 0, het = false;
      await navigator.serviceWorker.register('/skypiea-sw.js', { scope: '/skypiea' }).catch(async () => { throw new Error(await mang('/skypiea-sw.js', 8000).then(r => r.ok, () => false) ? 'ban' : 'net'); }); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { });
      await Promise.all([0, 1, 2, 3].map(async () => {
        while (q.length && !het) {
          const [cc, u, key] = q.shift(); try {
            if (cc === k || !await cc.match(key)) {
              let r = null; for (let i = 0; i < 3 && !r; i++) { if (i) await ngu(700 * i); r = await mang(u, 25000).catch(() => null); if (r && !r.ok && r.status !== 404) r = null; }
              if (!r) thieu++; else { const b = r.ok ? await r.blob() : null; await cc.put(key, new Response(b, { status: r.status, headers: { 'content-type': r.headers.get('content-type') || 'application/octet-stream' } })); }   // 404: chỗ đó không có dữ liệu, ví dụ giữa biển
            }
          } catch (e) { if (e && e.name === 'QuotaExceededError') het = true; else thieu++; }
          step(++xong / n);
        }
      }));
      if (het || thieu) throw new Error(het ? 'full' : 'net'); let size = 0; for (const r of await c.matchAll()) size += (await r.blob()).size;
      const { me, far, sub, ...p } = o, s = { place: { ...p, sqm, ...(me ? {} : { sub }) }, at: Date.now(), wt: wx && wx[0] ? Date.now() : 0, wx, size }; await ghi(s); await navigator.serviceWorker.ready; await doc(); return s;
    },
    /* xoá nơi cuối cùng thì gỡ luôn phần giữ trang */
    async remove(o) { await caches.delete(ten(o)); await doc(); if (!noi.length) { await caches.delete(KHUNG); const r = await navigator.serviceWorker.getRegistration('/skypiea'); if (r) await r.unregister(); } }
  };
})(window);
