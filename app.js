import { AM, PM, hr, label, near, text, elder, view, umbrella, aged } from './logic.js';
import { T, LANGS, pickLang } from './i18n.js';
const API = 'https://tcxcerpwopgzjhqisuak.supabase.co/functions/v1/global-weather';
const VAPID = 'BMugR-Z9CRJJcDuXAzkTmLy9sUhw_PyC2i2umX3ywZ7pR2wHz1jKPFQx6wbL1fjtRTZMemdAwu5HKajDkfFocS4'; // 公鑰
const $ = (i) => document.getElementById(i), H = 36e5;
const mem = { get(k) { try { return JSON.parse(localStorage.getItem('gw-' + k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem('gw-' + k, JSON.stringify(v)); } catch { /* 存不了就算了 */ } } };
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
let lang = LANGS[mem.get('lang')] ? mem.get('lang') : pickLang(navigator.languages), t = T[lang], u = t.ui;
const say = (t) => { $('msg').textContent = t || ''; $('msg').hidden = !t; };

// ---- 圖示 ----
const cl = (y, f = '#fff') => `<path d="M17 ${y}a9 9 0 0 1 1-18 13 13 0 0 1 25 3 8 8 0 0 1 0 15z" fill="${f}"/>`;
const sun = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffd23f"/>`, moon = '<path d="M37 12a18 18 0 1 0 11 29A21 21 0 0 1 37 12z" fill="#ffe9a8"/>';
const IC = {
  S: (n) => n ? moon : sun(30, 30, 14) + [0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M30 7v5" stroke="#ffd23f" stroke-width="4" stroke-linecap="round" transform="rotate(${a} 30 30)"/>`).join(''),
  P: (n) => (n ? `<g transform="translate(8 -4) scale(.75)">${moon}</g>` : sun(38, 22, 12)) + cl(48),
  C: () => `<g transform="translate(9 -8) scale(.85)">${cl(46, '#ffffff99')}</g>` + cl(48),
  F: () => cl(38) + '<path d="M10 45h40M16 52h30" stroke="#fff" stroke-width="4" stroke-linecap="round"/>',
  R: () => cl(38) + '<path d="M19 44l-3 9M31 44l-3 9M43 44l-3 9" stroke="#8fe0ff" stroke-width="4" stroke-linecap="round"/>',
  N: () => cl(38) + '<g fill="#fff"><circle cx="18" cy="46" r="3"/><circle cx="30" cy="52" r="3"/><circle cx="42" cy="46" r="3"/></g>',
  L: () => cl(38) + '<path d="M32 40l-8 10h7l-4 9 11-13h-7l4-6z" fill="#ffd23f"/>',
  T: () => '<g fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"><circle cx="30" cy="30" r="9"/><path d="M39 27C41 12 30 7 18 10M21 33c-2 15 9 20 21 17"/></g>',
};
const ic = (k, n) => `<svg viewBox="0 0 60 60" aria-hidden="true">${IC[k](n)}</svg>`;
const UMB = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 12a10 10 0 0 1 20 0z" fill="currentColor"/><path d="M12 12v7a2.5 2.5 0 0 1-5 0"/></svg>';
const sky = (w, h) => w === 'T' ? '#3d3b52,#6a4a5e' : h >= 18 || h < 6 ? ('RLN'.includes(w) ? '#10263f,#24506f' : '#141c4a,#3b3a7c') : 'RLN'.includes(w) ? '#14506e,#2c7285' : 'CF'.includes(w) ? '#3b5578,#566f86' : h >= 16 ? '#5a3478,#b54a45' : h < 10 ? '#1f63a8,#a8553a' : '#0f62b5,#2479b8';

// ---- 資料與排序 ----
const order = ['kh', 'tp', 'jp', 'it', 'nl'].map((k) => [Math.random(), k]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
let data = mem.get('data'), pos = null, first = null, open = null, busy = false, last = 0;
const night = (h) => h >= 18 || h < 6;

const low = (x) => t.sp ? x.toLowerCase() : x, sen = (x) => t.sp ? x[0].toUpperCase() + x.slice(1) + '. ' : x + '。';
function draw() {
  if (!data?.places) return;
  const P = { ...data.places }; first = null;
  if (pos && data.here?.match && P[data.here.match]) first = data.here.match;
  else if (pos && data.here?.place) { P.me = data.here.place; first = 'me'; }
  const ks = [...new Set([first, 'tc', ...order].filter((k) => k && P[k]))], now = Date.now();
  if (!open) open = {};
  const html = ks.map((k, i) => {
    const got = Math.min(P[k].at || data.now, data.now), p = aged(P[k], data.now, now), v = view(p, now, lang), { pl, S } = v;
    const at = new Date(pl.L), est = !p.meas;
    const head = (w, c) => `<button class="top" data-k="${k}" aria-expanded="${!!o}">${ic(w, night(pl.h))}<span><h2>${t.names[k]}</h2><small>${p.sub && lang === 'zh' ? esc(p.sub) + '，' : ''}${u.local(at.getUTCDay(), pl.h, at.getUTCMinutes())}${k === first && k !== 'me' ? u.here : ''}</small></span><span class="t">${c == null ? '' : Math.round(c) + '<sup>°</sup>'}${c != null && est ? `<small>${u.est}</small>` : ''}</span></button>`;
    const o = open[k] ?? (i === 0 || k === 'tc' || v.alerts.some((a) => a.lv >= 2));
    open[k] = o;
    const cur = p.h.find((x) => x[1] !== null && Math.abs(pl.L - x[0]) < 3 * H && x[0] > pl.L - H), w = v.ty ? 'T' : cur ? cur[4] : 'C', s = S[0];
    const deg = p.now ? p.now.t : cur ? cur[1] : null, stale = now - got > 4 * H;
    const next = p.h.filter((x) => x[0] > pl.L - H && x[1] !== null && hr(x[0]) % 3 === 0).slice(0, 8);
    return `<section class="pl" style="background:linear-gradient(170deg,${sky(w, pl.h)})">${head(w, deg)}
${v.miss ? `<p class="brief">${u.none(label(pl.days[0], pl.today, lang).trim())}</p>` : `<div class="brief"><span class="um ${v.um[0]}">${UMB}${v.um[1]}</span><span>${near(s.d, pl.today, lang)}${t.sp ? ': ' : ' '}${t.range(s.lo, s.hi)}${t.comma}${t.wx[s.w]}</span></div>`}${stale && S.length ? `<p class="upd">${u.from(new Date(got).toLocaleString(...DT()))}</p>` : ''}
${v.alerts.map((a) => `<div class="al ${['', 'soft', 'mid', ''][a.lv]}"><h3>${esc(a.h)}</h3><p>${esc(a.p)}</p>${a.src ? `<p class="src">${a.to ? u.until(when(a.to + p.tz * H)) : ''}${u.src}${esc(a.src)}${a.web ? ` <a href="${esc(a.web)}">${u.full}</a>` : ''}</p>` : ''}</div>`).join('')}
${p.official === false ? `<p class="upd">${u.noOff}</p>` : ''}
${o ? S.map((x) => `<div class="day"><h3><span>${label(x.d, pl.today, lang)}</span><b>${x.lo}° / ${x.hi}°</b></h3><p>${sen(t.wx[x.w] + t.comma + u.pop(x.rain) + (umbrella(x, false, lang)[0] && S.length > 1 ? t.comma + low(umbrella(x, !!v.ty, lang)[1]) : ''))}${text(p, x, pl.off, lang)}</p></div>`).join('')
      + (k === 'tc' && !v.miss ? `<div class="old"><h3>${u.elder}</h3><ul>${elder(p, S, pl.L, lang).map((x) => `<li>${x}</li>`).join('')}</ul></div>` : '')
      + `<div class="hr scroll" tabindex="0" aria-label="${u.next3}"${next.length ? '' : ' hidden'}>${next.map((x) => `<div>${u.hour(hr(x[0]))}${ic(x[4], night(hr(x[0])))}<b>${Math.round(x[1])}°</b>${x[3] ?? 0}%</div>`).join('')}</div>`
      + (deg == null ? '' : `<p class="upd">${p.fix && est ? u.fix : est ? u.model : u.meas}${est && p.last ? ' ' + u.last(when(p.last.at), Math.round(p.last.t * 10) / 10) : ''}</p>`)
      + `<p class="upd">${pl.h < AM ? u.nextAm : pl.h < PM ? u.nextPm : u.nextMid}</p>` : ''}
<button class="more" data-k="${k}">${o ? u.less : u.more}</button></section>`;
  }).join('');
  const f = document.activeElement?.dataset?.k, sc = [...document.querySelectorAll('.hr')].map((x) => x.scrollLeft);
  $('list').innerHTML = html;
  if (f) document.querySelector(`.top[data-k="${f}"]`)?.focus({ preventScroll: true });
  document.querySelectorAll('.hr').forEach((x, i) => { x.scrollLeft = sc[i] || 0; });
}
const DT = () => [t.tag === 'en' ? 'en-GB' : t.tag, { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }];
const when = (ms) => { const d = new Date(ms); return `${lang === 'zh' || lang === 'ja' ? `${d.getUTCMonth() + 1}/${d.getUTCDate()}` : `${d.getUTCDate()}/${d.getUTCMonth() + 1}`} ${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`; };
$('list').onclick = (e) => { const b = e.target.closest('[data-k]'); if (b) { open[b.dataset.k] = !open[b.dataset.k]; draw(); } };

async function call(body) {
  const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error(r.status); return r.json();
}
async function load(isOpen) {
  if (busy) return; busy = true;
  try {
    const d = await call({ action: 'data', open: isOpen || undefined, ...(pos || {}) });
    if (!Object.keys(d.places).length) throw new Error('empty');
    data = d; last = Date.now(); mem.set('data', { ...d, here: undefined });
    say(pos && d.here?.error ? u.hereFail : '');
  } catch {
    if (data) say(u.offline(new Date(data.now).toLocaleString(...DT())));
    else $('list').innerHTML = `<p class="wait">${u.dead}</p>`;
  }
  busy = false; draw();
}

// ---- 定位：只送到小數兩位，後端不保存 ----
function locate(ask) {
  if (!navigator.geolocation) { if (ask) say(u.noGeo); return Promise.resolve(); }
  return new Promise((ok) => navigator.geolocation.getCurrentPosition((g) => {
    pos = { lat: +g.coords.latitude.toFixed(2), lon: +g.coords.longitude.toFixed(2) }; mem.set('gps', 1); gpsBtn(); open = null; ok();
  }, (e) => { if (e.code === 1) mem.set('gps', 0); if (ask) say(e.code === 1 ? u.geoDeny : u.geoFail); ok(); }, { timeout: 8000, maximumAge: 6e5 }));
}
const gpsBtn = () => { $('gps').setAttribute('aria-pressed', !!pos); $('gps').textContent = pos ? u.gpsOn : u.gps; };
$('gps').onclick = async () => {
  if (pos) { pos = null; open = null; mem.set('gps', 0); gpsBtn(); draw(); return; }
  $('gps').textContent = u.gpsWait; await locate(true); gpsBtn(); if (pos) { while (busy) await new Promise((r) => setTimeout(r, 100)); load(); }
};

// ---- 大字、分享、LINE ----
const big = (v) => { document.documentElement.classList.toggle('big', v); $('big').setAttribute('aria-pressed', v); };
big(!!mem.get('big')); $('big').onclick = () => { const v = !mem.get('big'); mem.set('big', v); big(v); };
const base = location.origin + location.pathname, shareUrl = base + '?openExternalBrowser=1'; // LINE 看到這個參數會改用手機瀏覽器開
$('share').onclick = async () => {
  try { if (navigator.share) await navigator.share({ title: u.app, text: u.shareText, url: shareUrl }); else { await navigator.clipboard.writeText(`${u.shareText}\n${shareUrl}`); say(u.copied); } } catch { /* 取消分享 */ }
};
if (/ Line\//.test(navigator.userAgent)) { $('line').hidden = false; $('ext').href = shareUrl; }

// ---- 安裝說明 ----
const WORDS = { ios: ['加入主畫面', 'Add to Home Screen', 'ホーム画面に追加', 'Aggiungi alla schermata Home'], and: ['加到主畫面', 'Add to Home screen', 'ホーム画面に追加', 'Aggiungi a schermata Home'] };
let os = /Android/.test(navigator.userAgent) ? 'and' : 'ios';
const inst = (k) => { os = k; for (const x of ['ios', 'and']) $(x).setAttribute('aria-pressed', x === k); $('steps').innerHTML = u[k].map((x) => `<li>${x}</li>`).join(''); $('words').innerHTML = ['中文', 'English', '日本語', 'Italiano'].map((x, i) => `<dt>${x}</dt><dd>${WORDS[k][i]}</dd>`).join(''); };
$('ios').onclick = () => inst('ios'); $('and').onclick = () => inst('and');
const isApp = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
$('inst').hidden = isApp;
let ask; addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); ask = e; $('direct').hidden = false; });
$('direct').onclick = async () => { await ask?.prompt(); $('direct').hidden = true; };
addEventListener('appinstalled', () => { $('inst').hidden = true; });

// ---- 通知 ----
const pref = { places: ['tc'], am: true, pm: true, alert: true, on: false, ...mem.get('push') };
$('pwho').insertAdjacentHTML('beforeend', ['tc', 'kh', 'tp', 'jp', 'it', 'nl'].map((k) => `<label class="sw"><span data-n="${k}"></span><input type="checkbox" id="p-${k}" ${pref.places.includes(k) ? 'checked' : ''}></label>`).join(''));
for (const k of ['am', 'pm', 'alert']) $(k).checked = pref[k];
const can = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const pui = () => { $('pon').hidden = pref.on; $('poff').hidden = !pref.on; };
if (!can) $('pform').hidden = true;
const key = () => { const b = atob(VAPID.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - VAPID.length % 4) % 4)); return Uint8Array.from(b, (c) => c.charCodeAt(0)); };
async function savePush(hello) {
  pref.places = ['tc', 'kh', 'tp', 'jp', 'it', 'nl'].filter((k) => $('p-' + k).checked);
  for (const k of ['am', 'pm', 'alert']) pref[k] = $(k).checked;
  if (!pref.places.length) { say(u.one); return false; }
  const reg = await navigator.serviceWorker.ready;
  const sub = await reg.pushManager.getSubscription() || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key() });
  await call({ action: 'subscribe', sub: sub.toJSON(), places: pref.places, am: pref.am, pm: pref.pm, alert: pref.alert, lang, hello });
  pref.on = true; mem.set('push', pref); return true;
}
$('pon').onclick = async () => {
  $('pon').disabled = true;
  try {
    if (await Notification.requestPermission() !== 'granted') say(u.pDeny);
    else if (await savePush(true)) say(u.pOk);
  } catch { say(u.pFail); }
  $('pon').disabled = false; pui(); if (!$('msg').hidden) $('msg').scrollIntoView({ block: 'center' });
};
$('poff').onclick = async () => {
  try {
    const sub = await (await navigator.serviceWorker.ready).pushManager.getSubscription();
    if (sub) { await sub.unsubscribe(); await call({ action: 'unsubscribe', endpoint: sub.endpoint }).catch(() => {}); }
    pref.on = false; mem.set('push', pref); say(u.pOff);
  } catch { say(u.pOffFail); }
  pui(); $('msg').scrollIntoView({ block: 'center' });
};
$('push').onchange = () => { if (pref.on) savePush().then((ok) => ok && say(u.pSave)).catch(() => say(u.pSaveFail)); };

// ---- 語言 ----
$('lang').innerHTML = Object.entries(LANGS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
function speak() {
  t = T[lang]; u = t.ui; $('lang').value = lang; $('lang').setAttribute('aria-label', u.lang);
  document.documentElement.lang = t.tag; document.title = u.app;
  document.querySelectorAll('[data-i]').forEach((e) => { e.textContent = u[e.dataset.i]; });
  document.querySelectorAll('[data-n]').forEach((e) => { e.textContent = t.names[e.dataset.n]; });
  if (!can) $('pinfo').textContent = /iPhone|iPad|Macintosh/.test(navigator.userAgent) ? u.iosFirst : u.noPush;
  gpsBtn(); inst(os); draw();
}
$('lang').onchange = () => { lang = $('lang').value; mem.set('lang', lang); say(''); speak(); if (pref.on) savePush().catch(() => say(u.pSaveFail)); };

// ---- 啟動 ----
speak(); pui();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(async (r) => {
  if (!can) return; const s = await r.pushManager.getSubscription(); const on = !!s && Notification.permission === 'granted';
  if (pref.on !== on) { pref.on = on; mem.set('push', pref); pui(); }
}).catch(() => {});
(async () => { load(true).then(async () => { if (mem.get('gps')) { await locate(false); if (pos) load(); } }); })();
// 日期每分鐘重算；從背景切回來立刻重算，再看要不要抓新資料
setInterval(() => { draw(); if (!document.hidden && Date.now() - last > 18e5) load(); }, 6e4);
const back = () => { if (document.hidden) return; draw(); if (Date.now() - last > 6e5) load(true); };
document.addEventListener('visibilitychange', back);
addEventListener('pageshow', (e) => { if (e.persisted) back(); });
