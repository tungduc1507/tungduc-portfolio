/* Nghe một tệp nhạc bất kỳ rồi đoán nốt, để Beethoven đánh theo cả nhạc của người dùng.
   Mọi thứ chạy trong trình duyệt (Web Worker), tệp không gửi đi đâu. Kết quả: [[giây, [[phím, mạnh 0..1], ...]], ...] */
function work() {
  const fft = (re, im) => {
    const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let L = 2; L <= n; L <<= 1) { const h = L >> 1, st = n / L; for (let k = 0; k < h; k++) { const c = C[k * st * (4096 / n)], s = S[k * st * (4096 / n)]; for (let i = k; i < n; i += L) { const a = i + h, x = re[a] * c - im[a] * s, y = re[a] * s + im[a] * c; re[a] = re[i] - x; im[a] = im[i] - y; re[i] += x; im[i] += y; } } }
  };
  const C = new Float32Array(2048), S = new Float32Array(2048); for (let i = 0; i < 2048; i++) { C[i] = Math.cos(2 * Math.PI * i / 4096); S[i] = -Math.sin(2 * Math.PI * i / 4096); }
  const hann = n => Float32Array.from({ length: n }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / n));
  onmessage = e => {
    const { x, sr } = e.data, N = 512, hop = Math.round(sr / 90), fps = sr / hop, n = Math.floor(x.length / hop), w = hann(N), re = new Float32Array(N), im = new Float32Array(N), nb = 220; let pk = 1e-6; for (const v of x) pk = Math.max(pk, Math.abs(v));
    // khởi âm: chỗ phổ âm thanh tăng đột ngột
    const buf = [0, 1, 2].map(() => new Float32Array(nb)), fl = new Float32Array(n); for (let i = 0; i < n; i++) { im.fill(0); const a = i * hop - N / 2; for (let j = 0; j < N; j++) re[j] = (x[a + j] || 0) / pk * w[j]; fft(re, im); const c = buf[i % 3], o = buf[(i + 1) % 3]; let s = 0; for (let b = 1; b < nb; b++) { const m = Math.log1p(8 * Math.hypot(re[b], im[b])), d = m - (i > 2 ? o[b] : m); if (d > 0) s += d; c[b] = m; } fl[i] = s; }
    const W = Math.round(.6 * fps), sum = new Float64Array(n + 1); for (let i = 0; i < n; i++) sum[i + 1] = sum[i] + fl[i]; const ref = [...fl].sort((a, b) => a - b)[Math.floor(n * .92)] || 1, on = [];
    for (let i = 1; i < n - 1; i++) { const a = Math.max(0, i - W), b = Math.min(n, i + W); if (fl[i] < fl[i - 1] || fl[i] <= fl[i + 1] || fl[i] < 1.45 * (sum[b] - sum[a]) / (b - a) + .16 * ref) continue; const l = on[on.length - 1]; if (l && i - l[0] < .10 * fps) { if (fl[i] > l[1]) on[on.length - 1] = [i, fl[i]]; } else on.push([i, fl[i]]); }
    // cao độ: phổ ngay sau khởi âm trừ phổ ngay trước đó, rồi cộng các hoạ âm
    const M = 4096, L = Math.round(sr * .17), wl = hann(L), R = new Float32Array(M), I = new Float32Array(M), top = Math.floor(M * .45), spec = s => { R.fill(0); I.fill(0); for (let j = 0; j < L; j++) R[j] = (x[s + j] || 0) * wl[j]; fft(R, I); const o = new Float32Array(top); for (let b = 0; b < top; b++) o[b] = Math.hypot(R[b], I[b]); return o; }, out = [];
    for (const [i, f] of on) {
      const s = Math.round(i * hop), A = spec(s), B = spec(s - L), V = A.map((a, b) => Math.pow(Math.max(0, a - .9 * B[b]), .6)), got = []; const at = q => { const b = Math.round(q); return b + 1 < top ? Math.max(V[b - 1], V[b], V[b + 1]) : 0; }; let first = 0;
      for (let r = 0; r < 5; r++) { let bp = 0, bs = 0; for (let p = 31; p <= 91; p++) { const f0 = 440 * 2 ** ((p - 69) / 12) * M / sr; let v = 0, g = 1; for (let q = 1; q <= 6; q++) { v += at(f0 * q) * g; g *= .78; } v -= .5 * at(f0 * .5) * (p > 50 ? 1 : 0); v *= 1 - Math.abs(p - 60) * .004; if (v > bs) { bs = v; bp = p; } } if (!bp || r && bs < .42 * first) break; first = first || bs; got.push([bp, Math.min(1, bs / first)]); const f0 = 440 * 2 ** ((bp - 69) / 12) * M / sr; for (let q = 1; q <= 10; q++) { const b = Math.round(f0 * q); for (let d = -2; d <= 2; d++) if (b + d < top) V[b + d] *= .22; } }
      const v = Math.min(1, .25 + .55 * f / ref); if (got.length) out.push([s / sr, got.map(([p, k]) => [p, v * k]).sort((a, b) => a[0] - b[0])]);
    }
    postMessage(out);
  };
}
export async function listen(file) {
  const AC = window.OfflineAudioContext || window.webkitOfflineAudioContext, data = await file.arrayBuffer(); let a; for (const sr of [11025, 22050, 44100]) try { a = await new AC(1, 1, sr).decodeAudioData(data.slice(0)); break; } catch (e) { if (sr === 44100) throw e; }
  const n = Math.min(a.length, Math.round(a.sampleRate * 900)), k = Math.max(1, Math.round(a.sampleRate / 11025)), x = new Float32Array(Math.floor(n / k)); for (let c = 0; c < a.numberOfChannels; c++) { const d = a.getChannelData(c); for (let i = 0; i < x.length; i++) { let s = 0; for (let j = 0; j < k; j++) s += d[i * k + j]; x[i] += s / k / a.numberOfChannels; } }
  const url = URL.createObjectURL(new Blob(['(' + work + ')()'], { type: 'text/javascript' })), w = new Worker(url);
  try { return await new Promise((ok, no) => { w.onmessage = e => ok(e.data); w.onerror = no; w.postMessage({ x, sr: a.sampleRate / k }, [x.buffer]); }); } finally { w.terminate(); URL.revokeObjectURL(url); }
}
