/* Tìm địa điểm và tra độ tối bầu trời cho Skypiea.
   Danh sách có sẵn: gần 7.000 núi, đèo, đảo, bãi biển, xã ở Việt Nam từ OpenStreetMap. Toà nhà, đường, khu đô thị, địa chỉ đầy đủ thì hỏi Photon (cũng là OpenStreetMap). Máy chủ Photon miễn phí và chặn khi hỏi dồn, nên chỉ hỏi khi người gõ dừng tay, hỏi lần lượt và nhớ lại câu đã hỏi. */
(function (g) {
  const KHO = new URL('../assets/sky/', document.currentScript.src).href;
  const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9|]+/g, ' ').trim(), T = g.T;
  const KIND = [['Núi', 'Mountain'], ['Đèo', 'Pass'], ['Điểm ngắm cảnh', 'Viewpoint'], ['Biển', 'Coast'], ['Đảo', 'Island'], ['Vườn quốc gia, khu bảo tồn', 'Nature reserve'], ['', ''], ['Xã, phường', 'Commune'], ['Điểm cắm trại', 'Campsite'], ['Điểm tham quan', 'Attraction']], WEIGHT = [0, 0, .3, .5, .4, .5, .2, .6, .7, .9];
  /* người gõ có dấu thì nơi đúng dấu đứng trước ("Đường Láng" khác "Đường Làng"); "hoà" và "hòa" coi như một */
  const TONE = { 'òa': 'oà', 'óa': 'oá', 'ỏa': 'oả', 'õa': 'oã', 'ọa': 'oạ', 'òe': 'oè', 'óe': 'oé', 'ỏe': 'oẻ', 'õe': 'oẽ', 'ọe': 'oẹ', 'ùy': 'uỳ', 'úy': 'uý', 'ủy': 'uỷ', 'ũy': 'uỹ', 'ụy': 'uỵ' }, tone = s => s.normalize('NFC').toLowerCase().replace(/[òóỏõọ][ae]|[ùúủũụ]y/g, x => TONE[x]).trim(), marked = s => /[^\x00-\x7f]/.test(s);
  let list = null, wait = null; const num = n => T(String(n).replace(/\B(?=(\d{3})+$)/g, '.'), String(n).replace(/\B(?=(\d{3})+$)/g, ','));
  const ready = () => wait || (wait = fetch(KHO + 'dia-diem.json').then(r => r.json()).then(j => { list = j.d.map(d => ({ n: d[0], lat: d[1], lng: d[2], k: d[3], ele: d[4], p: j.p[d[5]], key: plain(d[0]).replace(/^(nui|dinh|deo|dao|hon|bai bien|bai) (?=.)/, ''), alias: d[6] || '', full: plain(d[0] + '|' + (d[6] || '')) })); }).catch(() => { wait = null; }));
  const sub = o => [KIND[o.k] && !plain(o.n).startsWith(plain(KIND[o.k][0] || '-')) && !(o.k === 0 && /^(nui|dinh) /.test(plain(o.n))) ? T(...KIND[o.k]) : '', o.p, o.ele ? num(o.ele) + ' m' : ''].filter(Boolean).join(' · ');
  function local(q, area, typed) {   // area: phần sau dấu phẩy, dùng để đưa nơi đúng tỉnh lên trước
    const w = q.split(' '), out = [], t = tone(typed || ''), strict = marked(t); if (!list || !q) return out;
    for (const o of list) {
      const prov = plain(o.p), withProv = prov && q.startsWith(o.key + ' ') && prov.startsWith(q.slice(o.key.length + 1)); if (!withProv && !w.every(x => o.full.includes(x))) continue;
      const s = withProv || o.key === q || plain(o.n) === q ? 0 : o.key.startsWith(q) ? 1 : (' ' + o.full.replace(/\|/g, ' ')).includes(' ' + q) ? 1.6 : (' ' + o.full).includes(q) ? 2.6 : 3.4;
      out.push([s + WEIGHT[o.k] - (o.ele ? Math.min(.25, o.ele / 14000) : 0) + (area && !(prov && area.includes(prov)) ? 2 : 0) + (strict && !tone(o.n + ' ' + o.p + '|' + o.alias).includes(t) ? 1.2 : 0), o]);
    }
    return out.sort((a, b) => a[0] - b[0]).slice(0, 7).map(([s, o]) => { const hit = o.alias && !w.every(x => plain(o.n).includes(x)) ? o.alias.split('|').find(a => w.every(x => plain(a).includes(x))) : ''; return { n: o.n, al: hit ? hit.replace(/^(Núi|Đỉnh) /, '') : '', sub: sub(o), lat: o.lat, lng: o.lng, area: o.k > 5 && o.k < 8 || o.k === 4 || /^đồi chè/i.test(o.n) ? 1500 : 0, isle: o.k === 4 || list.some(x => x.k === 4 && x.lat === o.lat && x.lng === o.lng), top: s < 1.9, spot: o.k < 6 && (o.key === q || plain(o.n) === q) }; });
  }

  /* ---- địa chỉ chi tiết ----
     Người gõ "Chung cư viện 103, Văn Quán, Hà Đông", bản đồ lại ghi "Khu nhà ở cán bộ, nhân viên Bệnh viện 103", và phường cũ thì không còn. Nên bỏ chữ chỉ loại nhà, tách tên nơi với tên khu vực, rồi tự chấm xem kết quả nào khớp */
  const DROP = ['khu chung cư', 'chung cư', 'chung cu', 'toà nhà', 'tòa nhà', 'toa nha', 'căn hộ', 'khu tập thể', 'phường', 'thị trấn', 'thị xã', 'thành phố', 'thanh pho', 'tp.', 'tp', 'xã', 'quận', 'huyện', 'tỉnh', 'việt nam', 'viet nam', 'vietnam'].map(x => x.split(' '));
  const SAME = { hn: 'Hà Nội', hcm: 'Hồ Chí Minh', tphcm: 'Hồ Chí Minh', hcmc: 'Hồ Chí Minh', sg: 'Hồ Chí Minh', bv: 'bệnh viện', kdt: 'khu đô thị', 'kđt': 'khu đô thị', cc: 'chung cư' };
  const SOFT = new Set('khu nha o so duong pho phuong xa quan huyen tinh thanh tp thi tran toa chung cu ngo ngach hem to'.split(' '));   // khớp thì tốt, thiếu cũng được
  const tidy = part => {
    const w = part.normalize('NFC').trim().split(/\s+/).flatMap(x => (SAME[x.toLowerCase()] || x).split(' ')).filter(Boolean), out = [];
    for (let i = 0; i < w.length;) { const d = DROP.find(d => d.every((x, k) => (w[i + k] || '').toLowerCase() === x)); if (d) i += d.length; else out.push(w[i++]); } return out.length ? out.join(' ') : w.join(' ');
  };
  /* không có dấu phẩy: gỡ dần tên phường, quận, tỉnh quen thuộc ở cuối câu ra khỏi tên nơi */
  let areas = null; function peel(text) {
    if (!list) return [text]; if (!areas) { areas = new Set(list.filter(o => o.k === 7 || o.k === 6).map(o => plain(o.n))); list.forEach(o => o.p && areas.add(plain(o.p))); }
    const w = text.split(' '), tail = []; for (let more = true; more && w.length > 1;) { more = false; for (let n = Math.min(4, w.length - 1); n; n--) { const t = w.slice(-n).join(' '); if (areas.has(plain(t)) && !tail.includes(t)) { tail.unshift(t); w.length -= n; more = true; break; } } } return [w.join(' '), ...tail];
  }
  const bits = t => plain(t || '').split(' ').filter(Boolean), hits = (w, bag) => w.filter(x => bag.some(b => b === x || !/\d/.test(x) && x.length > 1 && b.startsWith(x)));
  function match(fs, name, area, home) {   // home: người gõ có chữ chung cư, toà nhà… thì nơi để ở đứng trước
    const tw = tone(name).split(/\s+/), strict = marked(name);
    const w = bits(name), hard = w.filter(x => !SOFT.has(x)), need = hard.length ? hard : w, aw = bits(area), out = [];
    for (const f of fs) {
      const p = f.properties, road = [p.housenumber, p.street].filter(Boolean).join(' '), n = p.name || road; if (!n || p.countrycode !== 'VN') continue;
      const own = bits(n + ' ' + road), all = own.concat(bits([p.locality, p.district, p.city, p.county, p.state].join(' '))), num = /^\d/.test(need[0]) && need.length > 1 && p.osm_key === 'highway' ? need.slice(1) : need;   // chưa có số nhà thì lấy cả con đường
      if (hits(num, all).length < num.length || !hits(num, own).length) continue;
      const s = 2 * hits(w, bits(n)).length / w.length + (aw.length ? 1.5 * hits(aw, all).length / aw.length : 0) + (plain(n).startsWith(plain(name)) ? .6 : 0) + (home && p.osm_key !== 'highway' && /^(residential|apartments)$/.test(p.osm_value) ? 1.2 : 0) + (strict ? 1.5 * tw.filter(x => tone(n + ' ' + road).split(/[\s,]+/).includes(x)).length / tw.length : 0) - ({ bus_stop: 1.3, platform: 1.3, motorway_link: 2, trunk_link: 2, primary_link: 2 }[p.osm_value] || { shop: .8, highway: .1, office: .3 }[p.osm_key] || 0);
      const place = [p.name && p.street !== n ? p.street : '', p.locality, p.district, p.city || p.county, (p.state || '').replace(/^(Tỉnh|Thành phố) /, '')].filter((x, i, a) => x && x !== n && a.indexOf(x) === i);
      out.push([s, { n, sub: place.slice(place.length > 3 ? 1 : 0).slice(0, 3).join(' · '), lat: f.geometry.coordinates[1], lng: f.geometry.coordinates[0], area: /^(place|boundary|landuse|leisure)$/.test(p.osm_key) ? 900 : 0, bus: p.osm_value === 'bus_stop' }]);
    }
    const list2 = []; out.sort((a, b) => b[0] - a[0]).forEach(([, o]) => { if (!list2.some(x => near(x, o, .015))) list2.push(o); }); const real = list2.filter(o => !o.bus); return real.length > 1 ? real : list2;
  }
  const near = (a, b, d) => plain(a.n) === plain(b.n) && Math.hypot(a.lat - b.lat, a.lng - b.lng) < d;
  /* hai máy chủ, đều là dữ liệu OpenStreetMap. Photon trả lời lúc đang gõ. Nominatim cấm dùng lúc đang gõ, nên chỉ gọi khi người xem bấm tìm lại lúc Photon bận. Mỗi máy chủ cách nhau ít nhất 1 giây một lượt */
  const PH = 'https://photon.komoot.io/', NO = 'https://nominatim.openstreetmap.org/', asked = new Map(), last = {};
  const turn = async (who, stop) => { const w = Math.max(0, (last[who] || 0) + 1050 - Date.now()); if (w) await new Promise(r => setTimeout(r, w)); if (stop && stop.aborted) return false; last[who] = Date.now(); return true; };
  const get = (u, stop) => fetch(u, { signal: stop }).then(r => r.ok ? r.json() : null).catch(() => null);
  const asPhoton = o => { const a = o.address || {}, road = a.road || ''; return { geometry: { coordinates: [+o.lon, +o.lat] }, properties: { name: o.name, osm_key: o.category, osm_value: o.type, housenumber: a.house_number, street: road, locality: a.residential || a.neighbourhood || a.quarter || a.hamlet, district: a.suburb || a.city_district || a.town || a.village, city: a.city, state: a.state, countrycode: (a.country_code || '').toUpperCase() } }; };
  const ask = async (text, at, stop, backup) => {   // trả null khi máy chủ bận hoặc mất mạng
    const k = (backup ? 'n|' : 'p|') + text + (at ? '|' + at.lat.toFixed(1) + ',' + at.lng.toFixed(1) : ''); if (asked.has(k)) return asked.get(k); if (!await turn(backup ? NO : PH, stop)) return null; const q = encodeURIComponent(text);
    const r = backup ? await get(`${NO}search?q=${q}&format=jsonv2&addressdetails=1&limit=12&countrycodes=vn&accept-language=vi`, stop).then(j => j && j.map(asPhoton))
      : await get(`${PH}api/?q=${q}&limit=15&bbox=102.1,8.3,109.6,23.4${at ? `&lat=${at.lat.toFixed(1)}&lon=${at.lng.toFixed(1)}&zoom=10&location_bias_scale=0.3` : ''}`, stop).then(j => j && (j.features || [])); if (r) asked.set(k, r); return r;
  };
  async function address(raw, at, stop, backup) {   // [kết quả, 'near' nếu chỉ thấy khu vực, 'busy' nếu không hỏi được]
    const home = /chung c[ưu]|t[oò][àa] nh[àa]|c[ăa]n h[ộo]|t[ậa]p th[ểe]|\bcc\b/i.test(raw.normalize('NFC')); let parts = raw.split(/[,;]+/).map(tidy).filter(Boolean); if (!parts.length) return [[], '']; const typed = parts.length > 1, no = parts[0].match(/^(?:số\s+)?\d+[\da-z/.-]*\s+(?=\D{2})/i); if (no) parts[0] = parts[0].slice(no[0].length);   // bản đồ Việt Nam hiếm có số nhà, tìm theo tên đường
    let fs = await ask(typed ? [parts[0], ...parts.slice(1).slice(-2)].join(' ') : parts[0], at, stop, backup); if (stop.aborted) return [[], '']; if (!fs) return [[], 'busy'];
    let r = match(fs, parts[0], parts.slice(1).join(' '), home); if (r.length) return [r, ''];
    if (!typed) { parts = peel(parts[0]); if (parts.length < 2) return [[], '']; fs = await ask([parts[0], ...parts.slice(1).slice(-2)].join(' '), at, stop, backup); if (stop.aborted) return [[], '']; if (!fs) return [[], 'busy']; r = match(fs, parts[0], parts.slice(1).join(' '), home); if (r.length) return [r, '']; }
    fs = await ask(parts.slice(1).join(' '), at, stop, backup); if (stop.aborted) return [[], '']; return fs ? [match(fs, parts[1], parts.slice(2).join(' ')), 'near'] : [[], 'busy'];
  }
  /* tên nơi đang đứng: khu dân cư gần nhất, không có thì con đường gần nhất */
  g.nameAt = async (lat, lng) => {
    const at = `lat=${lat.toFixed(3)}&lon=${lng.toFixed(3)}`; await turn(PH); let j = await get(`${PH}reverse?${at}&limit=6&radius=1&layer=locality&layer=street&layer=district`); if (!j) { const o = await get(`${NO}reverse?${at}&format=jsonv2&zoom=17&accept-language=vi`); if (o && o.name) j = { features: [asPhoton(o)] }; }
    const fs = (j ? j.features : []).filter(f => f.properties.name); if (!fs.length) return null;
    const far = f => Math.hypot(f.geometry.coordinates[1] - lat, (f.geometry.coordinates[0] - lng) * Math.cos(lat / 57.3)) * 111, f = fs.find(f => f.properties.type === 'locality' && far(f) < .4) || fs[0], p = f.properties; return { n: p.name, sub: [p.locality, p.district, p.city || p.county, (p.state || '').replace(/^(Tỉnh|Thành phố) /, '')].filter((x, i, a) => x && x !== p.name && a.indexOf(x) === i).slice(0, 2).join(' · ') };
  };
  /* dán toạ độ từ Google Maps, ví dụ 22.507, 103.588 */
  const coord = s => { const m = s.trim().match(/^\(?\s*(\d{1,2}(?:\.\d+)?)\s*°?\s*[,;\s]\s*(\d{2,3}(?:\.\d+)?)\s*°?\s*\)?$/); if (!m) return null; const lat = +m[1], lng = +m[2]; return lat >= 5 && lat <= 25 && lng >= 100 && lng <= 118 ? { n: `${lat.toFixed(4)}, ${lng.toFixed(4)}`, sub: T('Toạ độ bạn nhập', 'Coordinates you entered'), lat, lng } : null; };
  let timer = 0, ctl = null;
  g.findPlace = async function (raw, show, at, backup) {   // show(kết quả, 'more' đang tìm thêm | 'near' | 'busy' | ''); at: nơi đang chọn, để ưu tiên kết quả gần đó; backup: hỏi máy chủ dự phòng
    clearTimeout(timer); if (ctl) ctl.abort(); const c = coord(raw); if (c) return show([c], ''); const q = plain(raw); if (q.length < 2) return show(null, ''); await ready();
    const cut = raw.split(/[,;]+/).map(tidy).filter(Boolean), a = cut.length > 1 ? local(plain(cut[0]), plain(cut.slice(1).join(' ')), cut[0]) : local(q, '', raw), more = q.length > 2; show(a, more ? 'more' : ''); if (!more) return;
    timer = setTimeout(async () => {
      ctl = new AbortController(); const s = ctl.signal, [b, how] = await address(raw.trim(), at, s, backup); if (s.aborted) return;
      const all = a.filter(o => o.top).slice(0, 4); [...b, ...a].forEach(o => { if (all.length < 10 && !all.some(x => x === o || near(x, o, .04))) all.push(o); });
      const same = o => o.spot ? 2 : tone(o.n) === tone(raw) ? 1 : 0, far = o => at ? Math.hypot(o.lat - at.lat, o.lng - at.lng) : 0; all.sort((x, y) => same(y) - same(x) || (same(x) ? far(x) - far(y) : 0));   // trùng tên thì núi, đèo, đảo đứng trước, rồi tới nơi gần hơn
      show(all, how === 'near' && !b.length ? '' : how);
    }, backup ? 0 : 500);
  };
  g.warmPlaces = ready;
  /* độ tối bầu trời (mag/arcsec², càng lớn càng tối) từ Light Pollution Atlas 2025 của David Lorenz: mỗi ô 5 độ là một tệp nén, ghi chênh lệch giữa các điểm cách nhau 1/120 độ */
  const tiles = {}, darkTile = (lat, lng) => [Math.floor((lng + 180) % 360 / 5) + 1, Math.floor((lat + 65) / 5) + 1], darkUrl = k => `https://djlorenz.github.io/astronomy/binary_tiles/2025/binary_tile_${k}.dat.gz`;
  g.darkFile = o => darkUrl(darkTile(o.lat, o.lng).join('_'));
  g.darkAt = async (lat, lng) => {
    const x = (lng + 180) % 360, y = lat + 65, [tx, ty] = darkTile(lat, lng), k = tx + '_' + ty; if (typeof DecompressionStream === 'undefined') return null;
    try {
      const a = await (tiles[k] || (tiles[k] = layTep(darkUrl(k)).then(r => { if (!r.ok) throw 0; return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }).then(b => new Int8Array(b))));
      const ix = Math.max(1, Math.round(120 * (x - 5 * (tx - 1) + 1 / 240))), iy = Math.max(1, Math.round(120 * (y - 5 * (ty - 1) + 1 / 240))); let v = 128 * a[0] + a[1]; for (let i = 1; i < iy; i++) v += a[600 * i + 1]; for (let i = 1; i < ix; i++) v += a[600 * (iy - 1) + 1 + i];
      return 22 - 2.5 * Math.log10(1 + 5 / 195 * (Math.exp(.0195 * v) - 1));
    } catch (e) { delete tiles[k]; return null; }
  };
})(window);
