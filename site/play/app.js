import init, { Globe, genres } from './globe.js';

const $ = (s) => document.querySelector(s), B = '../', LANGS = ['vi', 'es', 'pt-BR', 'fr', 'de', 'ja', 'ko', 'zh-Hans'];
const nav = navigator.language || 'en', lang = LANGS.find((l) => l === nav || (nav.startsWith('zh') ? l === 'zh-Hans' : l.slice(0, 2) === nav.slice(0, 2)));
let T = {};
const own = { // texts only the website has
  phone: ['Take it to iPhone', { vi: 'Chuyển sang iPhone', es: 'Llévatelo al iPhone', 'pt-BR': 'Levar para o iPhone', fr: 'Continuer sur iPhone', de: 'Aufs iPhone holen', ja: 'iPhoneで続きを聴く', ko: 'iPhone에서 이어 듣기', 'zh-Hans': '在 iPhone 上继续' }],
  phoneShort: ['iPhone', {}],
  qrTitle: ['Keep listening on your iPhone', { vi: 'Nghe tiếp trên iPhone', es: 'Sigue escuchando en tu iPhone', 'pt-BR': 'Continue ouvindo no iPhone', fr: "Continuez l'écoute sur votre iPhone", de: 'Auf dem iPhone weiterhören', ja: 'iPhoneで続きを聴こう', ko: 'iPhone에서 이어 들어보세요', 'zh-Hans': '在 iPhone 上继续收听' }],
  qrText: ['Point your iPhone camera here. Your station and favorites come along, no account needed.', { vi: 'Đưa camera iPhone vào đây. Đài đang nghe và mục yêu thích sẽ sang theo, không cần tài khoản.', es: 'Apunta aquí con la cámara del iPhone. Tu emisora y tus favoritos van contigo, sin cuenta.', 'pt-BR': 'Aponte a câmera do iPhone para cá. Sua estação e seus favoritos vão junto, sem conta.', fr: "Pointez l'appareil photo de votre iPhone ici. Votre station et vos favoris suivent, sans compte.", de: 'Richte die iPhone-Kamera hierher. Sender und Favoriten kommen mit, ganz ohne Konto.', ja: 'iPhoneのカメラで読み取ると、再生中の局とお気に入りをそのまま引き継げます。アカウントは不要です。', ko: 'iPhone 카메라로 비춰 보세요. 듣던 방송과 즐겨찾기가 계정 없이 그대로 옮겨져요.', 'zh-Hans': '用 iPhone 相机扫一扫，正在听的电台和收藏会一起带走，无需账号。' }],
  get: ['Get Globe Radio', { vi: 'Tải Globe Radio', es: 'Consigue Globe Radio', 'pt-BR': 'Baixar o Globe Radio', fr: 'Obtenir Globe Radio', de: 'Globe Radio laden', ja: 'Globe Radioを入手', ko: 'Globe Radio 받기', 'zh-Hans': '获取 Globe Radio' }],
  sorry: ["This browser can't draw the globe. Please try a newer one, or the iPhone app.", { vi: 'Trình duyệt này không vẽ được địa cầu. Hãy thử trình duyệt mới hơn, hoặc app iPhone.' }],
};
const t = (k, ...a) => a.reduce((s, v) => s.replace(/%(\d\$)?(@|lld)/, v), T[k] ?? k), w = (k) => own[k][1][lang] ?? own[k][0];
const G = { globe: 'O 12 12 9 M 3 12 L 21 12', search: 'O 10.5 10.5 6.5 M 15.5 15.5 L 21 21', heart: 'M 12 20 C 4 14.5 3 11 3 8.5 C 3 5.5 5.2 4 7.5 4 C 9.5 4 11.2 5.2 12 7 C 12.8 5.2 14.5 4 16.5 4 C 18.8 4 21 5.5 21 8.5 C 21 11 20 14.5 12 20 Z', dice: 'M 7 3.5 L 17 3.5 C 19 3.5 20.5 5 20.5 7 L 20.5 17 C 20.5 19 19 20.5 17 20.5 L 7 20.5 C 5 20.5 3.5 19 3.5 17 L 3.5 7 C 3.5 5 5 3.5 7 3.5 Z O 8.5 8.5 0.6 O 15.5 15.5 0.6 O 12 12 0.6', list: 'M 8.5 6 L 21 6 M 8.5 12 L 21 12 M 8.5 18 L 21 18 O 4 6 0.6 O 4 12 0.6 O 4 18 0.6', close: 'M 6 6 L 18 18 M 18 6 L 6 18', back: 'M 14.5 5 L 7.5 12 L 14.5 19', share: 'M 12 15 L 12 3.5 M 7.5 7.5 L 12 3.5 L 16.5 7.5 M 5 12 L 5 18.5 C 5 19.8 5.8 20.5 7 20.5 L 17 20.5 C 18.2 20.5 19 19.8 19 18.5 L 19 12', wave: 'M 3 12 L 5.5 12 M 8 7 L 8 17 M 12 4 L 12 20 M 16 8 L 16 16 M 18.5 12 L 21 12', play: 'M 8 4.8 L 19 12 L 8 19.2 Z', pause: 'M 8.5 5 L 8.5 19 M 15.5 5 L 15.5 19' };
const svg = (g) => `<svg viewBox="0 0 24 24" aria-hidden="true"${g === 'pause' ? ' style="stroke-width:4"' : ''}><path d="${G[g].replace(/O ([\d.]+) ([\d.]+) ([\d.]+)/g, (_, x, y, r) => `M ${x - r} ${y} a ${r} ${r} 0 1 0 ${2 * r} 0 a ${r} ${r} 0 1 0 ${-2 * r} 0`)}"/></svg>`;
const icons = (r = document) => r.querySelectorAll('i[data-g]').forEach((i) => { i.innerHTML = svg(i.dataset.g); });
const flag = (c) => (/^[A-Z]{2}$/.test(c) ? String.fromCodePoint(...[...c].map((x) => 127397 + x.charCodeAt(0))) : '🌐');
const regions = new Intl.DisplayNames([nav, 'en'], { type: 'region' }), country = (c) => { try { return regions.of(c); } catch { return c; } };
const clock = (z) => { try { return new Date().toLocaleTimeString(nav, { hour: 'numeric', minute: '2-digit', timeZone: z }); } catch { return ''; } };
const where = (s) => (s.place && s.place !== country(s.country) ? `${s.place}, ${country(s.country)}` : country(s.country));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(`gr.${k}`)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(`gr.${k}`, JSON.stringify(v)); } catch {} } };
const names = { pop: 'Pop', rock: 'Rock', news: 'News & Talk', classical: 'Classical', jazz: 'Jazz & Blues', electronic: 'Dance', hiphop: 'Hip-Hop', country: 'Country & Folk', oldies: 'Oldies', latin: 'Latin', world: 'World', metal: 'Metal', indie: 'Indie', ambient: 'Chill', reggae: 'Reggae', soul: 'Soul & Funk', faith: 'Faith', sports: 'Sports', kids: 'Kids', culture: 'Local & Culture' };
const THEMES = [['Ember', '#ffbd66', '#75a8ff', '#0e1322', '#050813'], ['Aurora', '#9ef7b8', '#61d1ed', '#091a20', '#030b0f'], ['Rosé', '#ffa8b3', '#c294ff', '#1d0f22', '#0d0511'], ['Moonlight', '#edf2ff', '#b8c7e0', '#16171b', '#090a0d'], ['Darkroom', '#ff755c', '#eb523d', '#1d0808', '#0d0202']];
const VIS = [[1, 'Halo'], [2, 'Northern Lights'], [3, 'Orbit'], [4, 'Ripples'], [5, 'Constellation'], [6, 'Warp']];
// UK listeners get UK stations only, the same rule as in the app.
const region = /^Europe\/(London|Belfast)$/.test(Intl.DateTimeFormat().resolvedOptions().timeZone) ? 'GB' : '';

let globe, now = null, state = 'idle', favs = store.get('favs', []), filter = { g: new Set(), l: 0 }, look = store.get('look', { theme: 0, vis: 1 });
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---- sound

let ctx, analyser, pcm, el, hls, attempt = 0, timer, clicks = {};
function wake() {
  ctx ??= new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
}
function tick(f = 1500, d = 0.02, v = 0.06) {
  if (!ctx || ctx.state !== 'running') return;
  const o = ctx.createOscillator(), g = ctx.createGain(), n = ctx.currentTime;
  o.frequency.value = f; g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(0.0001, n + d);
  o.connect(g).connect(ctx.destination); o.start(); o.stop(n + d);
}
let hissG;
function hiss(on) {
  if (!ctx) return;
  if (!hissG) {
    const b = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter();
    s.buffer = b; s.loop = true; f.type = 'bandpass'; f.frequency.value = 2200; f.Q.value = 0.5;
    hissG = ctx.createGain(); hissG.gain.value = 0;
    s.connect(f).connect(hissG).connect(ctx.destination); s.start();
  }
  hissG.gain.setTargetAtTime(on ? 0.035 : 0, ctx.currentTime, on ? 0.05 : 0.25);
}
function drop() {
  clearTimeout(timer);
  if (hls) { hls.destroy(); hls = null; }
  if (el) { el.onplaying = el.onerror = el.onwaiting = null; el.pause(); el.removeAttribute('src'); el.load(); el = null; }
  analyser = null;
}
/** First with sound we can also see; if the station forbids that, plain sound and a calm light show. */
async function open(s) {
  drop();
  const ways = [[s.url, true], [s.url, false], ...(s.backup ? [[s.backup, false]] : [])];
  if (attempt >= ways.length) { setState('failed'); hiss(false); return; }
  const [url, cors] = ways[attempt++], me = (el = new Audio()), next = () => { if (el === me && state === 'tuning') open(s); };
  if (cors) me.crossOrigin = 'anonymous';
  me.onplaying = () => {
    if (el !== me) return;
    clearTimeout(timer); hiss(false);
    if (state !== 'playing') { tick(520, 0.25, 0.05); setTimeout(() => tick(784, 0.35, 0.05), 80); }
    if (cors && !analyser) { try { analyser = ctx.createAnalyser(); analyser.fftSize = 2048; pcm = new Float32Array(2048); ctx.createMediaElementSource(me).connect(analyser).connect(ctx.destination); } catch { analyser = null; } }
    setState('playing');
  };
  me.onerror = () => (state === 'playing' && el === me ? retune() : next());
  timer = setTimeout(next, attempt === 1 ? 8000 : 7000);
  if ((s.hls || url.includes('.m3u8')) && !me.canPlayType('application/vnd.apple.mpegurl')) {
    if (!window.Hls) await new Promise((r) => { const x = document.createElement('script'); x.src = 'hls.min.js'; x.onload = x.onerror = r; document.head.append(x); });
    if (el !== me || !window.Hls) return next();
    hls = new Hls(); hls.on(Hls.Events.ERROR, (_, d) => d.fatal && next()); hls.loadSource(url); hls.attachMedia(me);
  } else me.src = url;
  me.play().catch((e) => { if (e.name === 'NotAllowedError') { drop(); hiss(false); setState('paused'); } else if (e.name !== 'AbortError') next(); });
}
let retries = 0;
function retune() { if (retries++ > 3) return setState('failed'); attempt = 0; setState('tuning'); setTimeout(() => state === 'tuning' && open(now), 800 * retries); }

function play(s, fly = true) {
  wake();
  if (now?.id === s.id && (state === 'playing' || state === 'tuning')) return;
  now = s; attempt = 0; retries = 0;
  setState('tuning'); hiss(true); globe.select(s.id, fly); open(s);
  history.replaceState(null, '', `?s=${s.id}`);
  store.set('last', s.id);
  fetch(`https://all.api.radio-browser.info/json/url/${s.id}`).catch(() => {});
}
function toggle() {
  wake();
  if (state === 'playing' || state === 'tuning') { drop(); hiss(false); setState('paused'); } else if (now) { attempt = 0; setState('tuning'); hiss(true); open(now); } else surprise();
}
function surprise() { const s = globe.shuffle(Math.random()); if (s) play(JSON.parse(s)); }

function setState(v) {
  state = v;
  globe.playing(v === 'playing', v === 'tuning');
  const p = $('#n-play');
  p.classList.toggle('tuning', v === 'tuning');
  const on = v === 'playing' || v === 'tuning';
  p.innerHTML = `<i class="${on ? '' : 'fill'}">${svg(on ? 'pause' : 'play')}</i>`;
  p.setAttribute('aria-label', t(on ? 'Pause' : 'Play'));
  draw();
  if (now && 'mediaSession' in navigator) {
    navigator.mediaSession.metadata = new MediaMetadata({ title: now.name, artist: `${flag(now.country)} ${where(now)}`, artwork: [{ src: `${B}img/icon.png`, sizes: '512x512', type: 'image/png' }] });
    navigator.mediaSession.playbackState = on ? 'playing' : 'paused';
  }
  document.title = now && on ? `${flag(now.country)} ${now.name} · Globe Radio` : 'Globe Radio';
}
function draw() {
  const h = $('#n-heart');
  h.hidden = !now;
  if (!now) { $('#n-flag').textContent = '🌍'; $('#n-name').textContent = t('Pick a light on the globe'); $('#n-sub').textContent = t('Or turn the dial below'); return; }
  $('#n-flag').textContent = flag(now.country); $('#n-name').textContent = now.name;
  $('#n-sub').textContent = state === 'tuning' ? t('Tuning in… %@', where(now)) : state === 'failed' ? t('Off the air right now') : `${where(now)} · ${clock(now.zone)}`;
  const f = favs.includes(now.id);
  h.classList.toggle('on', f); h.innerHTML = `<i class="${f ? 'fill' : ''}">${svg('heart')}</i>`; h.setAttribute('aria-label', t(f ? 'Remove from favorites' : 'Add to favorites'));
}
function heart(id) {
  favs = favs.includes(id) ? favs.filter((x) => x !== id) : [id, ...favs];
  store.set('favs', favs); globe.favourites(favs); draw(); tick(favs.includes(id) ? 988 : 440, 0.15);
}
let toastT;
function toast(s) { const e = $('#toast'); e.textContent = s; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 2600); }

// ---- panel

let page = null, inCountry = null, askT;
function openPage(p) { page = p; inCountry = null; $('#panel').hidden = false; $('#q').value = ''; fill(); if (p === 'stations' && matchMedia('(min-width:821px)').matches) $('#q').focus(); layout(); }
function closePage() { page = null; $('#panel').hidden = true; layout(); }
const row = (s) => `<div class="row ${now?.id === s.id ? 'on' : ''}" role="button" tabindex="0" data-id="${s.id}"><span class="f">${flag(s.country)}</span><span class="tx"><b>${esc(s.name)}</b><small>${esc([where(s), s.genres[0] && t(names[s.genres[0]])].filter(Boolean).join(' · '))}</small></span><button class="ic ${favs.includes(s.id) ? 'on' : ''}" data-h="${s.id}" aria-label="${t('Add to favorites')}"><i class="${favs.includes(s.id) ? 'fill' : ''}">${svg('heart')}</i></button></div>`;
const none = (a, b) => `<div class="empty"><b>${t(a)}</b>${t(b)}</div>`;
function fill() {
  if (!page) return;
  const q = $('#q').value.trim(), L = $('#p-list');
  $('#p-find').hidden = page !== 'stations'; $('#p-back').hidden = !inCountry || !!q;
  $('#p-title').textContent = page === 'stations' ? (inCountry && !q ? `${flag(inCountry)} ${country(inCountry)}` : t('Stations')) : t(page === 'saved' ? 'Saved' : 'Look');
  if (page === 'look') {
    L.innerHTML = `<div class="sub">${t('Colors')}</div><div class="opts">${THEMES.map((x, i) => `<button data-th="${i}" class="${look.theme === i ? 'on' : ''}"><span class="sw" style="background:radial-gradient(circle at 35% 30%,${x[1]},${x[2]} 60%,${x[4]})"></span>${t(x[0])}</button>`).join('')}</div><div class="sub">${t('Light show')}</div><div class="opts">${VIS.map(([i, n]) => `<button data-vi="${i}" class="${look.vis === i ? 'on' : ''}">${t(n)}</button>`).join('')}</div>`;
  } else if (page === 'saved') {
    const l = favs.map((i) => globe.station(i)).filter(Boolean).map((x) => JSON.parse(x));
    L.innerHTML = l.map(row).join('') || none('No favorites yet', 'Tap the heart on any station. Keep as many as you like.');
  } else if (q || inCountry) {
    L.innerHTML = JSON.parse(q ? globe.search(q, 150) : globe.popular(inCountry, 250)).map(row).join('') || none('Nothing on this frequency', 'Try another spelling, or a city or country instead.');
  } else L.innerHTML = JSON.parse(globe.countries()).map(([c, n]) => `<button class="row" data-c="${c}"><span class="f">${flag(c)}</span><span class="tx"><b>${esc(country(c))}</b></span><em>${n.toLocaleString(nav)}</em></button>`).join('');
}
function applyLook() {
  const x = THEMES[look.theme] ?? THEMES[0], r = document.documentElement.style;
  ['glow', 'accent', 'panel', 'deep'].forEach((k, i) => r.setProperty(`--${k}`, x[i + 1]));
  globe.look(look.theme, look.vis, 1, calm, !calm); store.set('look', look);
}
function applyFilter() {
  globe.filter([...filter.g], filter.l, region, Date.now() / 1000);
  $('#count').textContent = globe.count().toLocaleString(nav);
  $('#chips').innerHTML = [[null, 0, t('All'), !filter.g.size && !filter.l], [null, 1, t('Sunrise now'), filter.l === 1], [null, 3, t('Midnight now'), filter.l === 3], [null, 2, t('Sunset now'), filter.l === 2], ...genres().map((g) => [g, 0, t(names[g] ?? g), filter.g.has(g)])].map(([g, l, n, on]) => `<button class="chip ${on ? 'on' : ''}" data-g1="${g ?? ''}" data-l="${l}">${n}</button>`).join('');
  fill();
}

// ---- iPhone hand-over

async function phone() {
  const u = new URL('./', location.href); u.search = '';
  if (now) u.searchParams.set('s', now.id);
  if (favs.length) u.searchParams.set('f', favs.slice(0, 40).join(','));
  if (/iPhone|iPad/.test(navigator.userAgent)) { location.href = `globeradio://open?${u.searchParams}`; setTimeout(() => $('#qr').showModal(), 900); }
  if (!window.qrcode) await new Promise((r) => { const x = document.createElement('script'); x.src = 'qr.js'; x.onload = r; document.head.append(x); });
  const q = window.qrcode(0, 'L'); q.addData(u.href); q.make();
  $('#qr-code').innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
  if (!/iPhone|iPad/.test(navigator.userAgent)) $('#qr').showModal();
}

// ---- picture

const cv = $('#globe'), dial = $('#dial'), lab = $('#labels'), tags = new Map();
let W = 0, H = 0, DPR = 1;
function layout() {
  DPR = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
  cv.width = W * DPR; cv.height = H * DPR;
  dial.width = dial.clientWidth * DPR; dial.height = dial.clientHeight * DPR;
  if (!globe) return;
  globe.resize(cv.width, cv.height, DPR);
  if (W > 820) globe.layout(0.12, 0.72); else globe.layout(0.19, 0.9);
}
let last = 0, fast = 1 / 60, wasActive = false;
function loop(at) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.1, (at - last) / 1000 || 1 / 60); last = at;
  if (analyser && state === 'playing') { analyser.getFloatTimeDomainData(pcm); globe.feed(pcm.subarray(0, Math.min(2048, Math.ceil(dt * ctx.sampleRate))), ctx.sampleRate); } else if (state === 'playing') pretend(at / 1000, dt);
  const f = JSON.parse(globe.frame(dt));
  if (f.ticks) tick(1400 + Math.random() * 250);
  if (f.active && !wasActive) { wake(); hiss(true); } else if (!f.active && wasActive && state !== 'tuning') hiss(false);
  wasActive = f.active;
  if (f.tuned) { const s = globe.station(f.tuned); if (s) play(JSON.parse(s), false); }
  const seen = new Set();
  for (const [k, key, text, x, y, a, wt] of f.labels) {
    const id = `${k}-${key}`; seen.add(id);
    let e = tags.get(id);
    if (!e) { e = document.createElement('span'); e.className = `k${k}`; e.textContent = k ? text : country(text); if (k < 2) e.style.fontSize = `${12 + 3.5 * wt}px`; lab.append(e); tags.set(id, e); }
    e.style.transform = `translate(${x * W}px,${y * H + (k === 2 ? 14 : k === 1 ? -13 : 0)}px) translate(-50%,-50%)`; e.style.opacity = a;
  }
  for (const [id, e] of tags) if (!seen.has(id)) { e.remove(); tags.delete(id); }
  drawDial(f);
}
/** A gentle made-up beat for stations whose sound the browser may play but not show us. */
let phase = 0; const fake = new Float32Array(735);
function pretend(s, dt) {
  for (let i = 0; i < fake.length; i++) { phase += 1 / 44100; const b = phase % 0.6; fake[i] = 0.35 * Math.sin(330 * phase) * Math.exp(-b * 6) + 0.07 * Math.sin(2600 * phase * (1 + 0.1 * Math.sin(s))) + 0.05 * Math.sin(7000 * phase); }
  globe.feed(fake, 44100);
}
function drawDial({ dial: marks, active }) {
  const c = dial.getContext('2d'), w = dial.width / DPR, h = dial.height / DPR, m = w / 2, GAP = 92, css = getComputedStyle(document.documentElement), glow = THEMES[look.theme][1];
  c.setTransform(DPR, 0, 0, DPR, 0, 0); c.clearRect(0, 0, w, h);
  c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(0, 0, w, h);
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'transparent'); g.addColorStop(0.5, glow + (active ? '30' : '1a')); g.addColorStop(1, 'transparent'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  const p = marks.length ? marks[0][2] - Math.floor(marks[0][2]) : 0;
  c.fillStyle = glow;
  for (let i = -Math.ceil(m / GAP + 1) * 6; i < Math.ceil(m / GAP + 1) * 6; i++) { const x = m + (i / 6 + p) * GAP, b = i % 6 === 0; c.globalAlpha = (b ? 0.75 : 0.3) * Math.max(0, Math.min(1, x / 46, (w - x) / 46)); c.fillRect(x - 0.75, h / 2 - (b ? 11 : 5), 1.5, b ? 22 : 10); }
  c.globalAlpha = 1; c.shadowColor = '#ff4d38'; c.shadowBlur = active ? 14 : 8; c.fillStyle = '#ff4d38'; c.fillRect(m - 1.5, 3, 3, h - 6); c.shadowBlur = 0;
  c.fillStyle = '#f5f2ed'; c.textBaseline = 'middle';
  for (const [n, cc, o, up] of marks) { const x = m + o * GAP; if (x > w || x < -190) continue; const near = Math.max(0, 1 - Math.abs(o)); c.font = `${Math.round(540 + 160 * near)} ${12.5 + 1.5 * near}px Bricolage, sans-serif`; let s = `${flag(cc)} ${n}`; while (s.length > 5 && c.measureText(s).width > GAP * 2 - 16) s = `${s.slice(0, -2).trimEnd()}…`.replace('……', '…'); c.globalAlpha = (0.55 + 0.45 * near) * Math.max(0, Math.min(1, (w - x) / 60)); c.fillText(s, x + 7, up ? 18 : h - 17); }
  c.globalAlpha = 1;
}

// ---- fingers, mouse and keys

const ptr = new Map(); let moved = 0, gap = 0, lastT = 0;
cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); moved = ptr.size > 1 ? 99 : 0; gap = 0; lastT = e.timeStamp; globe.touch(true); });
cv.addEventListener('pointermove', (e) => {
  const p = ptr.get(e.pointerId); if (!p) return;
  const dx = e.clientX - p[0], dy = e.clientY - p[1], dt = Math.max(0.004, (e.timeStamp - lastT) / 1000); lastT = e.timeStamp;
  p[0] = e.clientX; p[1] = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
  if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) globe.pinch(d / gap, dt); gap = d; globe.drag(dx / 2, dy / 2, dt); } else globe.drag(dx, dy, dt);
});
const up = (e) => {
  if (!ptr.delete(e.pointerId)) return;
  gap = 0; if (!ptr.size) globe.touch(false);
  if (moved < 8 && e.type === 'pointerup') { wake(); const s = globe.pick(e.clientX / W, e.clientY / H); if (s) play(JSON.parse(s)); if (W <= 820 && page) closePage(); }
};
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
cv.addEventListener('dblclick', (e) => globe.zoom_to(e.clientX / W, e.clientY / H, 1400));
cv.addEventListener('wheel', (e) => { e.preventDefault(); globe.touch(true); globe.pinch(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0022)), 1 / 60); globe.touch(false); }, { passive: false });
let dx0 = null, dt0 = 0, dm = 0;
dial.addEventListener('pointerdown', (e) => { wake(); dial.setPointerCapture(e.pointerId); dx0 = e.clientX; dt0 = e.timeStamp; dm = 0; globe.dial_hold(true); });
dial.addEventListener('pointermove', (e) => { if (dx0 === null) return; const d = e.clientX - dx0; dm += Math.abs(d); globe.dial_turn(-d / 92, Math.max(0.004, (e.timeStamp - dt0) / 1000)); dx0 = e.clientX; dt0 = e.timeStamp; });
const dend = (e) => { if (dx0 === null) return; dx0 = null; globe.dial_hold(false); if (dm < 6) { const r = dial.getBoundingClientRect(), by = Math.floor((e.clientX - r.left - r.width / 2) / 92 + 0.15); if (by) globe.dial_step(by); } };
dial.addEventListener('pointerup', dend); dial.addEventListener('pointercancel', dend);
addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT') { if (e.key === 'Escape') closePage(); return; }
  if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); toggle(); } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { wake(); globe.dial_step(e.key === 'ArrowRight' ? 1 : -1); } else if (e.key === 's') surprise(); else if (e.key === '/') { e.preventDefault(); openPage('stations'); } else if (e.key === 'Escape') closePage(); else if (e.key === 'Enter' && e.target.dataset.id) e.target.click();
});
$('#chips').onclick = (e) => { const b = e.target.closest('.chip'); if (!b) return; tick(700); const g = b.dataset.g1, l = +b.dataset.l; if (g) { filter.g.has(g) ? filter.g.delete(g) : filter.g.add(g); } else if (l) filter.l = filter.l === l ? 0 : l; else filter = { g: new Set(), l: 0 }; applyFilter(); if (l && filter.l) { const s = globe.shuffle(Math.random()); if (s) { const x = JSON.parse(s); globe.fly(Math.max(-35, Math.min(45, x.lat)), x.lon, 13000); } } };
$('#p-list').onclick = (e) => {
  const h = e.target.closest('[data-h]'); if (h) { heart(h.dataset.h); return fill(); }
  const r = e.target.closest('[data-id]'); if (r) { const s = globe.station(r.dataset.id); if (s) play(JSON.parse(s)); if (W <= 820) closePage(); else fill(); return; }
  const c = e.target.closest('[data-c]'); if (c) { inCountry = c.dataset.c; fill(); $('#p-list').scrollTop = 0; return; }
  const th = e.target.closest('[data-th]'), v = e.target.closest('[data-vi]');
  if (th) look.theme = +th.dataset.th; if (v) look.vis = +v.dataset.vi; if (th || v) { applyLook(); tick(880, 0.1); fill(); }
};
$('#q').oninput = () => { clearTimeout(askT); askT = setTimeout(fill, 70); };
$('#p-close').onclick = closePage; $('#p-back').onclick = () => { inCountry = null; fill(); }; $('.grab').onclick = closePage;
$('#search').onclick = () => (page === 'stations' ? closePage() : openPage('stations')); $('#phone').onclick = phone; $('#qr-x').onclick = () => $('#qr').close();
$('#n-play').onclick = toggle; $('#n-dice').onclick = () => { wake(); surprise(); }; $('#n-heart').onclick = () => { heart(now.id); fill(); };
$('#n-info').onclick = () => { if (now) globe.select(now.id, true); else openPage('stations'); };
$('#deck nav').onclick = (e) => { const p = e.target.closest('button')?.dataset.p; if (p === 'surprise') { wake(); surprise(); } else if (p === 'phone') phone(); else if (p) (page === p ? closePage() : openPage(p)); };
addEventListener('resize', layout);
if ('mediaSession' in navigator) for (const [k, f] of [['play', toggle], ['pause', toggle], ['nexttrack', () => globe.dial_step(1)], ['previoustrack', () => globe.dial_step(-1)]]) try { navigator.mediaSession.setActionHandler(k, f); } catch {}

// ---- start

try {
  const get = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(u); return r.arrayBuffer(); }).then((b) => new Uint8Array(b)), D = `${B}data/`;
  const tr = lang ? fetch(`${B}i18n/${lang}.json`).then((r) => r.json()).then((j) => { T = j; }).catch(() => {}) : null;
  layout();
  const [st, wo, li, la, re] = await Promise.all([get(`${D}stations-web.bin`), get(`${D}world.bin`), get(`${D}lights-2k.jpg`), get(`${D}land-2k.jpg`), get(`${D}relief-2k.jpg`), init(), tr]);
  const gpu = !!(navigator.gpu && (await navigator.gpu.requestAdapter().catch(() => null))) && !location.search.includes('gl=1');
  globe = await Globe.start(cv, st, wo, li, la, re, DPR, Date.now() / 1000, gpu);
  document.documentElement.lang = lang ?? 'en';
  document.querySelectorAll('[data-t]').forEach((e) => { e.textContent = t(e.dataset.t); }); document.querySelectorAll('[data-w]').forEach((e) => { e.textContent = w(e.dataset.w); });
  $('#q').placeholder = t('Station, city, country or style'); dial.setAttribute('aria-label', t('Tuning dial')); $('#n-dice').setAttribute('aria-label', t('Surprise me')); icons();
  for (const s of ['#top', '#chips', '#deck']) $(s).hidden = false;
  const codes = JSON.parse(globe.countries()).map((x) => x[0]);
  globe.names([...codes, 'GB', 'US', 'US', 'NL'], [...codes.map(country), 'UK', 'USA', 'America', 'Holland']);
  const ask = new URLSearchParams(location.search), f = ask.get('f');
  if (f) { favs = [...new Set([...f.split(','), ...favs])]; store.set('favs', favs); }
  layout(); applyLook(); applyFilter(); globe.favourites(favs); draw(); $('#n-play').innerHTML = `<i class="fill">${svg('play')}</i>`;
  const s = globe.station(ask.get('s') ?? '') ?? null;
  if (s) { now = JSON.parse(s); globe.select(now.id, true); state = 'paused'; draw(); } else globe.home();
  window.globe = globe; // for the tests in tools/
  requestAnimationFrame(loop);
  $('#intro').classList.add('off'); document.body.dataset.ready = gpu ? 'webgpu' : 'webgl';
} catch (e) {
  console.error(e); $('.ring').remove(); $('#intro-t').textContent = w('sorry');
}
