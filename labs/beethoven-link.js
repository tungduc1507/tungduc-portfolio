/* Phát nhạc từ link người dùng dán vào: YouTube, Spotify, Apple Music, SoundCloud, hoặc link thẳng tới một tệp nhạc.
   Nhạc luôn chạy trong trình phát nhúng chính thức của từng nơi. Trang không lấy được âm thanh bên trong khung đó,
   nên Beethoven đệm theo bằng một khúc tự ngẫu hứng (improvise), dừng và chạy cùng lúc với bài nhạc.
   read(chữ)  -> { kind, id, type, url } | { err }
   open(link) -> Deck: dùng được như một thẻ <audio> (paused, currentTime, duration, play, pause và các sự kiện).
   Mã của YouTube, Spotify, SoundCloud chỉ được tải sau khi có link. */

const YT = /(^|\.)(youtube\.com|youtube-nocookie\.com)$/, AUDIO = /\.(mp3|m4a|aac|wav|ogg|oga|opus|flac)$/i;
export const NAMES = { youtube: 'YouTube', spotify: 'Spotify', apple: 'Apple Music', soundcloud: 'SoundCloud' };

export function read(text) {
  const s = (text || '').trim(), uri = s.match(/^spotify:(track|album|playlist|artist|episode|show):([A-Za-z0-9]{16,30})$/);
  if (uri) return { kind: 'spotify', type: uri[1], id: uri[2], url: `https://open.spotify.com/${uri[1]}/${uri[2]}` };
  const found = s.match(/https?:\/\/[^\s<>"']+/i) || s.match(/^(?:[\w-]+\.)+[a-z]{2,}\/[^\s<>"']+/i); if (!found) return { err: 'none' };
  let u; try { u = new URL(/^https?:/i.test(found[0]) ? found[0] : 'https://' + found[0]); } catch (e) { return { err: 'none' }; }
  const h = u.hostname.toLowerCase().replace(/^www\./, ''), p = u.pathname.split('/').filter(Boolean), url = u.href;
  if (h === 'youtu.be' || YT.test(h)) {
    const id = h === 'youtu.be' ? p[0] : /^(shorts|live|embed|v)$/.test(p[0]) ? p[1] : u.searchParams.get('v'), list = u.searchParams.get('list'), at = (u.searchParams.get('t') || u.searchParams.get('start') || '').match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/);
    const ok = /^[\w-]{11}$/.test(id || ''), many = /^[\w-]{12,}$/.test(list || '') && !/^RD/.test(list); if (!ok && !many) return { err: 'page', kind: 'youtube' };   // RD...: danh sách trộn riêng của từng người, không nhúng được
    return { kind: 'youtube', type: ok ? 'video' : 'playlist', id: ok ? id : null, list: many ? list : null, start: at ? (+at[1] || 0) * 3600 + (+at[2] || 0) * 60 + (+at[3] || 0) : 0, url };
  }
  if (h === 'open.spotify.com' || h === 'play.spotify.com') {
    const i = p.findIndex(x => /^(track|album|playlist|artist|episode|show)$/.test(x)); if (i < 0 || !/^[A-Za-z0-9]{16,30}$/.test(p[i + 1] || '')) return { err: 'page', kind: 'spotify' };
    return { kind: 'spotify', type: p[i], id: p[i + 1], url: `https://open.spotify.com/${p[i]}/${p[i + 1]}` };
  }
  if (h === 'spotify.link' || h === 'spotify.app.link' || h === 'on.soundcloud.com') return { err: 'short', kind: h.includes('spotify') ? 'spotify' : 'soundcloud' };
  if (/^((geo|embed)\.)?(music|itunes)\.apple\.com$/.test(h)) {
    const i = p.findIndex(x => /^(album|song|playlist|music-video|station)$/.test(x)), id = p[p.length - 1], song = p[i] === 'song' ? id : u.searchParams.get('i'); if (i < 0 || !/^(id)?\d+$|^(pl|ra)\.[\w.-]+$/.test(id)) return { err: 'page', kind: 'apple' };
    const q = u.searchParams.get('i'); return { kind: 'apple', type: song || p[i] === 'music-video' ? 'track' : 'list', id: (song || id).replace(/^id/, ''), land: /^[a-z]{2}$/.test(p[0]) ? p[0] : 'us', src: 'https://embed.music.apple.com/' + p.join('/') + (/^\d+$/.test(q || '') ? '?i=' + q : ''), url };
  }
  if (h === 'soundcloud.com' || h === 'm.soundcloud.com') { if (p.length < 2) return { err: 'page', kind: 'soundcloud' }; return { kind: 'soundcloud', type: p[1] === 'sets' ? 'list' : 'track', id: p.join('/'), url: 'https://soundcloud.com/' + p.join('/') }; }
  if (AUDIO.test(u.pathname) && u.protocol === 'https:') { let name = p[p.length - 1]; try { name = decodeURIComponent(name); } catch (e) { } return { kind: 'file', type: 'track', id: url, name: name.replace(AUDIO, '').replace(/[_-]+/g, ' '), url }; }
  return { err: 'site' };
}

/* ---- mã của từng nơi, mỗi thứ chỉ tải một lần ---- */
const once = {};
const script = (src, ready) => once[src] ||= new Promise((ok, no) => {
  const s = document.createElement('script'), t = setTimeout(() => fail(), 15000), fail = () => { clearTimeout(t); delete once[src]; s.remove(); no(new Error('load')); };
  ready(v => { clearTimeout(t); ok(v); }, s); s.async = true; s.src = src; s.onerror = fail; document.head.append(s);
});
const youtube = () => window.YT?.Player ? Promise.resolve(window.YT) : script('https://www.youtube.com/iframe_api', ok => { window.onYouTubeIframeAPIReady = () => ok(window.YT); });
const spotify = () => script('https://open.spotify.com/embed/iframe-api/v1', ok => { window.onSpotifyIframeApiReady = ok; });
const soundcloud = () => script('https://w.soundcloud.com/player/api.js', (ok, s) => { s.onload = () => ok(window.SC); });

/* ---- một trình phát nhúng, nhìn từ ngoài giống thẻ <audio> ---- */
class Deck extends EventTarget {
  constructor(link) { super(); this.link = link; this.paused = true; this.ended = false; this.duration = NaN; this.title = ''; this.dead = false; this.base = 0; this.t0 = 0; this.still = true; this.end = []; }
  emit(n, detail) { if (!this.dead) this.dispatchEvent(new CustomEvent(n, { detail })); }
  get currentTime() { const t = this.base + (this.still ? 0 : (performance.now() - this.t0) / 1000); return Number.isFinite(this.duration) ? Math.min(t, this.duration) : t; }
  set currentTime(t) { this.at(t, true); this.seek(t); this.emit('seeked'); }
  at(t, force) { const d = t - this.currentTime; this.base = force || Math.abs(d) > .7 ? t : this.currentTime + d * .2; this.t0 = performance.now(); }   // các nơi báo vị trí không đều: lệch ít thì chỉnh dần để tay không giật
  run(on, moving = on) {   // on: đang phát; moving: nhạc đang chạy thật (không phải đang chờ tải)
    if (this.still === moving) { this.base = this.currentTime; this.t0 = performance.now(); this.still = !moving; }
    if (this.paused === on) { this.paused = !on; if (on) this.ended = false; this.emit(on ? 'play' : 'pause'); }
  }
  finish() { if (this.ended) return; this.ended = true; this.run(false); this.emit('ended'); }
  length(d) { if (d > 0 && Math.abs(d - (this.duration || 0)) > .05) { this.duration = d; this.emit('durationchange'); } }
  name(t) { if (t && t !== this.title) { this.title = t; this.emit('title'); } }
  every(ms, fn) { const i = setInterval(fn, ms); this.end.push(() => clearInterval(i)); }
  close() { this.dead = true; this.paused = true; this.end.forEach(f => { try { f(); } catch (e) { } }); this.end = []; }
}

const frame = (src, title, allow) => { const f = document.createElement('iframe'); Object.assign(f, { src, title, allow: allow || 'autoplay; encrypted-media; fullscreen; clipboard-write' }); f.allowFullscreen = true; return f; };
const json = u => fetch(u).then(r => r.ok ? r.json() : null).catch(() => null);
/* Tên gốc do chủ video đặt. Không lấy tên từ trình phát: lúc bắt đầu chạy, YouTube thay nó bằng bản dịch theo ngôn ngữ của máy người xem. */
const original = id => Promise.race([json('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + id)), new Promise(ok => setTimeout(ok, 3000))]).then(j => j?.title || '');
const TONGUES = [['vi', /[ăđơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i], ['ja', /[\u3040-\u30ff]/], ['ko', /[\uac00-\ud7af]/]], tongue = t => TONGUES.find(x => x[1].test(t.normalize('NFC')))?.[0];   // để tên ghi trong khung YouTube cũng không bị dịch

/* box: ô chứa khung nhúng, theme: 'dark' | 'light'. Trả về Deck khi khung đã sẵn sàng nhận lệnh */
export async function open(link, box, theme) {
  const d = new Deck(link), hole = document.createElement('div'); box.replaceChildren(hole); d.end.push(() => box.replaceChildren());

  if (link.kind === 'youtube') {
    const [A, first] = await Promise.all([youtube(), link.id ? original(link.id) : '']), hl = tongue(first); let P, seen = first ? link.id : null; d.name(first); d.play = () => P.playVideo(); d.pause = () => P.pauseVideo(); d.seek = t => P.seekTo(t, true);
    const name = () => { const v = P.getVideoData?.(); if (!v?.video_id || v.video_id === seen) return; const id = seen = v.video_id; original(id).then(t => { if (id === seen) d.name(t || v.title); }); };   // danh sách phát: sang video nào thì hỏi tên gốc của video đó
    await new Promise((ok, no) => {
      const late = setTimeout(() => no(new Error('load')), 15000);
      P = new A.Player(hole, {
        width: '100%', height: '100%', host: 'https://www.youtube-nocookie.com', ...(link.id ? { videoId: link.id } : {}), playerVars: { playsinline: 1, rel: 0, ...(hl ? { hl } : {}), ...(link.list ? { listType: 'playlist', list: link.list } : {}), ...(link.start ? { start: link.start } : {}) },
        events: {
          onReady: () => { clearTimeout(late); ok(); },
          onStateChange: e => { const s = e.data; name(); d.length(P.getDuration()); d.at(P.getCurrentTime()); if (s === 1) d.run(true); else if (s === 3) d.run(!d.paused, false); else if (s === 0) d.finish(); else if (s === 2 || s === -1 && !link.list) d.run(false); },
          onError: e => { clearTimeout(late); const x = new Error([101, 150].includes(e.data) ? 'block' : 'gone'); no(x); d.emit('error', x.message); }
        }
      });
    });
    d.end.unshift(() => P.destroy()); name(); d.length(P.getDuration()); d.every(1000, () => { if (!d.paused) { d.at(P.getCurrentTime()); d.length(P.getDuration()); } });
  }

  if (link.kind === 'spotify') {
    const A = await spotify(); let C;
    await new Promise((ok, no) => {
      const late = setTimeout(() => no(new Error('load')), 15000); fetch('https://open.spotify.com/oembed?url=' + encodeURIComponent(link.url)).then(r => r.ok ? r.json() : Promise.reject(r.status)).then(j => d.name(j.title)).catch(() => setTimeout(() => { clearTimeout(late); no(new Error('gone')); }, 4000));   // link không có bài: khung chỉ hiện trang lỗi và không bao giờ báo sẵn sàng
      A.createController(hole, { uri: `spotify:${link.type}:${link.id}`, width: '100%', height: '100%', theme }, c => { C = c; c.addListener('ready', () => { clearTimeout(late); ok(); }); });
    });
    let begun = false; d.play = () => begun ? C.resume() : C.play(); d.pause = () => C.pause(); d.seek = t => C.seek(Math.round(t)); d.end.unshift(() => C.destroy());
    C.addListener('playback_update', ({ data: x }) => {
      if (!x.playingURI && !x.duration) return; d.length(x.duration / 1000); const t = x.position / 1000; if (!x.isPaused) begun = true;
      if (x.isPaused && begun && x.duration && (t > x.duration / 1000 - .4)) return d.finish(); d.at(t); d.run(!x.isPaused, !x.isPaused && !x.isBuffering);
    });
  }

  if (link.kind === 'soundcloud') {
    const f = frame('https://w.soundcloud.com/player/?' + new URLSearchParams({ url: link.url, visual: 'false', show_teaser: 'false', color: '#7a8699' }), 'SoundCloud'); hole.replaceWith(f); const A = await soundcloud(), W = A.Widget(f), E = A.Widget.Events;
    await new Promise((ok, no) => { const late = setTimeout(() => no(new Error('gone')), 12000); W.bind(E.READY, () => { clearTimeout(late); ok(); }); W.bind(E.ERROR, () => { clearTimeout(late); no(new Error('gone')); d.emit('error', 'gone'); }); });
    const about = () => { W.getCurrentSound(s => s && d.name(s.title)); W.getDuration(x => d.length(x / 1000)); }; about();
    d.play = () => W.play(); d.pause = () => W.pause(); d.seek = t => W.seekTo(t * 1000);
    W.bind(E.PLAY, () => { about(); d.run(true); }); W.bind(E.PAUSE, () => d.run(false)); W.bind(E.FINISH, () => d.finish()); W.bind(E.PLAY_PROGRESS, e => d.at(e.currentPosition / 1000)); W.bind(E.SEEK, e => { d.at(e.currentPosition / 1000, true); d.emit('seeked'); });
  }

  if (link.kind === 'apple') {   // Apple không báo gì ra ngoài: người dùng bấm phát trong khung của Apple, trang nhận ra lúc con trỏ vào khung
    const f = frame(link.src + (link.src.includes('?') ? '&' : '?') + 'theme=' + theme, 'Apple Music', 'autoplay *; encrypted-media *; fullscreen *; clipboard-write'); f.sandbox = 'allow-forms allow-popups allow-same-origin allow-scripts allow-storage-access-by-user-activation allow-top-navigation-by-user-activation'; d.manual = true;
    await new Promise((ok, no) => { const late = setTimeout(() => no(new Error('load')), 15000); f.onload = () => { clearTimeout(late); f.onload = null; ok(); }; hole.replaceWith(f); });
    let was = false; const into = () => { const on = document.activeElement === f; if (on && !was && !d.dead) d.run(true); was = on; };   // hỏi đều đặn, không chờ sự kiện blur: bấm thẳng vào khung từ cửa sổ khác thì trang không nhận được blur
    d.every(250, into);
    d.play = () => d.emit('ask'); d.pause = () => { d.run(false); d.base = 0; f.blur(); was = false; f.src = f.src; }; d.seek = () => { };   // không có lệnh tạm dừng: tải lại khung để nhạc cũng dừng
    if (/^\d+$/.test(link.id)) json(`https://itunes.apple.com/lookup?id=${link.id}&country=${link.land}`).then(j => { const r = j?.results?.[0], n = r?.trackName || r?.collectionName; if (n) d.name(n + ' · ' + r.artistName); if (r?.trackTimeMillis) d.stop = r.trackTimeMillis / 1000; });
    d.every(500, () => { if (d.stop && !d.paused && d.currentTime > d.stop) d.finish(); });
  }
  return d;
}

/* ---- khúc đệm: mỗi link ra một khúc riêng, cùng link thì lần nào cũng giống nhau ----
   Trả về [[giây, [[phím, mạnh 0..1], ...]], ...] dài LOOP giây, bài dài hơn thì vòng lại */
export const LOOP = 384;
export function improvise(seed) {
  let h = 2166136261; for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); const rnd = () => { h = Math.imul(h ^ h >>> 15, 2246822519) + 1831565813 | 0; return ((h ^ h >>> 13) >>> 0) / 4294967296; }, pick = a => a[Math.floor(rnd() * a.length)];
  const minor = rnd() < .6, root = 45 + Math.floor(rnd() * 8), SC = minor ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11], beat = 60 / (68 + rnd() * 26), bar = beat * 4, key = (deg, base) => base + 12 * Math.floor(deg / 7) + SC[(deg % 7 + 7) % 7];
  const ROADS = minor ? [[0, 5, 2, 6], [0, 3, 6, 2], [0, 5, 3, 4], [0, 6, 5, 4]] : [[0, 4, 5, 3], [0, 5, 3, 4], [0, 2, 3, 4], [0, 3, 1, 4]], ev = new Map(), put = (t, k, v) => { const q = Math.round(t * 1000) / 1000; ev.has(q) || ev.set(q, []); ev.get(q).push([k, Math.max(.12, Math.min(1, v))]); };
  const RHY = [[0, 1.5, 2, 3], [0, 1, 2, 2.5, 3], [0, 2, 3, 3.5], [0, .5, 1, 2, 3], [0, 1.5, 2, 2.5, 3, 3.5]], LEFT = [[0, 4, 7, 9, 7, 4, 7, 4], [0, 4, 7, 4, 9, 7, 4, 7], [0, 7, 9, 11, 9, 7, 9, 7]];
  let road = pick(ROADS), left = pick(LEFT), deg = 9, mood = 0; const bars = Math.floor(LOOP / bar) - 1;
  for (let b = 0; b < bars; b++) {
    if (b % 8 === 0) { road = pick(ROADS); left = pick(LEFT); mood = b < 8 ? 0 : pick([0, 0, 1, 2]); }   // tám nhịp một đoạn: 0 hát, 1 hợp âm đầy, 2 rải nhanh
    const t = b * bar + .35, ch = road[b % 4], arc = .34 + .22 * Math.sin(Math.PI * ((b % 8) + .5) / 8) + (mood === 1 ? .16 : 0), last = b % 8 === 7;
    left.forEach((s, i) => { if (last && i > 4) return; put(t + i * beat / 2, key(ch + s, root - 12), arc * (i ? .62 : 1)); }); if (mood === 1) put(t, key(ch, root - 24), arc);
    if (mood === 2 && !last) { for (let i = 0; i < 16; i++) put(t + i * beat / 4, key(ch + [0, 2, 4, 7, 9, 7, 4, 2][i % 8] + (i > 7 ? 2 : 0), root + 12), arc * (i % 4 ? .55 : .95)); deg = ch + 9; continue; }
    const rh = last ? [0] : pick(RHY); rh.forEach((r, i) => {
      if (Number.isInteger(r)) { const c = [0, 2, 4, 7, 9, 11, 14].map(x => ch % 7 + x).filter(x => Math.abs(x - deg) <= 4 && x > 4 && x < 16); deg = c.length ? pick(c) : ch + 7; } else deg += rnd() < .5 ? 1 : -1;
      deg = Math.max(5, Math.min(15, deg)); const v = arc * (i ? 1.05 : 1.3) + rnd() * .06; put(t + r * beat, key(deg, root + 12), v);
      if (mood === 1 && Number.isInteger(r)) { put(t + r * beat, key(deg - 2, root + 12), v * .8); put(t + r * beat, key(deg - 7, root + 12), v * .8); } else if (last) put(t, key(ch + 4, root + 12), v * .7);
    });
  }
  return [...ev].sort((a, b) => a[0] - b[0]);
}
