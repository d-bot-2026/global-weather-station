import { NAMES, WX, WD, AM, PM, hr, label, near, text, elder, view, umbrella } from './logic.js';
const API = 'https://tcxcerpwopgzjhqisuak.supabase.co/functions/v1/global-weather';
const VAPID = 'BMugR-Z9CRJJcDuXAzkTmLy9sUhw_PyC2i2umX3ywZ7pR2wHz1jKPFQx6wbL1fjtRTZMemdAwu5HKajDkfFocS4'; // 公鑰
const $ = (i) => document.getElementById(i), H = 36e5;
const mem = { get(k) { try { return JSON.parse(localStorage.getItem('gw-' + k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem('gw-' + k, JSON.stringify(v)); } catch { /* 存不了就算了 */ } } };
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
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
const order = ['kh', 'tp', 'jp', 'it'].map((k) => [Math.random(), k]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
let data = mem.get('data'), pos = null, first = null, open = null, busy = false, last = 0;
const night = (h) => h >= 18 || h < 6;

function draw() {
  if (!data?.places) return;
  const P = { ...data.places }; first = null;
  if (pos && data.here?.match && P[data.here.match]) first = data.here.match;
  else if (pos && data.here?.place) { P.me = data.here.place; first = 'me'; }
  const ks = [...new Set([first, 'tc', ...order].filter((k) => k && P[k]))], now = Date.now();
  if (!open) open = {};
  const html = ks.map((k, i) => {
    const p = P[k], v = view(p, now), { pl, S } = v;
    const head = (w, t) => `<button class="top" data-k="${k}" aria-expanded="${!!o}">${ic(w, night(pl.h))}<span><h2>${NAMES[k]}</h2><small>${p.sub ? esc(p.sub) + '，' : ''}當地週${WD[new Date(pl.L).getUTCDay()]} ${String(pl.h).padStart(2, '0')}:${String(new Date(pl.L).getUTCMinutes()).padStart(2, '0')}${k === first && k !== 'me' ? '，你在這裡' : ''}</small></span><span class="t">${t == null ? '' : Math.round(t) + '<sup>°</sup>'}</span></button>`;
    const o = open[k] ?? (i === 0 || k === 'tc' || v.alerts.some((a) => a.lv >= 2));
    open[k] = o;
    if (!S.length) return `<section class="pl" style="background:#3b5578">${head('C', null)}<p class="brief">預報太舊了，連上網路後再看。</p></section>`;
    const cur = p.h.filter((x) => x[0] <= pl.L && x[1] !== null).at(-1) || p.h[0], w = v.ty ? 'T' : cur[4], s = S[0];
    const old = now - data.now > 3 * H, t = !old && p.now ? p.now.t : cur[1];
    const next = p.h.filter((x) => x[0] > pl.L - H && x[1] !== null && hr(x[0]) % 3 === 0).slice(0, 8);
    return `<section class="pl" style="background:linear-gradient(170deg,${sky(w, pl.h)})">${head(w, t)}
<div class="brief"><span class="um ${v.um[0]}">${UMB}${v.um[1]}</span><span>${near(s.d, pl.today)} ${s.lo} 到 ${s.hi} 度，${WX[s.w]}</span></div>
${v.alerts.map((a) => `<div class="al ${a.lv >= 2 ? '' : 'soft'}"><h3>${esc(a.h)}</h3><p>${esc(a.p)}</p>${a.src ? `<p class="src">${a.to ? `到當地 ${when(a.to + p.tz * H)}，` : ''}來源：${esc(a.src)}</p>` : ''}</div>`).join('')}
${p.official === false ? '<p class="upd">當地官方警報暫時讀不到，請直接看當地氣象單位。</p>' : ''}
${o ? S.map((x) => `<div class="day"><h3><span>${label(x.d, pl.today)}</span><b>${x.lo}° / ${x.hi}°</b></h3><p>${WX[x.w]}，降雨機率最高 ${x.rain}%${umbrella(x, false)[0] && S.length > 1 ? '，' + umbrella(x, !!v.ty)[1] : ''}。${text(p, x, pl.off)}</p></div>`).join('')
      + (k === 'tc' ? `<div class="old"><h3>給長輩的提醒</h3><ul>${elder(p, S, pl.L).map((x) => `<li>${x}</li>`).join('')}</ul></div>` : '')
      + `<div class="hr scroll" tabindex="0" aria-label="接下來每 3 小時">${next.map((x) => `<div>${hr(x[0])} 點${ic(x[4], night(hr(x[0])))}<b>${Math.round(x[1])}°</b>${x[3] ?? 0}%</div>`).join('')}</div>`
      + `<p class="upd">${pl.title}。${p.stale ? '預報來源延遲中，數字可能偏舊。' : ''}下次換內容：當地${pl.h < AM ? `早上 ${AM} 點` : pl.h < PM ? `晚上 ${PM - 12} 點` : '半夜 12 點'}</p>` : ''}
<button class="more" data-k="${k}">${o ? '收起' : '看詳細'}</button></section>`;
  }).join('');
  const f = document.activeElement?.dataset?.k, sc = [...document.querySelectorAll('.hr')].map((x) => x.scrollLeft);
  $('list').innerHTML = html;
  if (f) document.querySelector(`.top[data-k="${f}"]`)?.focus({ preventScroll: true });
  document.querySelectorAll('.hr').forEach((x, i) => { x.scrollLeft = sc[i] || 0; });
}
const when = (ms) => { const d = new Date(ms); return `${d.getUTCMonth() + 1}/${d.getUTCDate()} ${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`; };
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
    say(pos && d.here?.error ? '你所在地的天氣暫時讀不到，先看五個家的。' : '');
  } catch {
    if (data) say(`現在連不上，先顯示 ${new Date(data.now).toLocaleString('zh-TW', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false })} 的資料。`);
    else $('list').innerHTML = '<p class="wait">現在連不上，請檢查網路後重新打開。</p>';
  }
  busy = false; draw();
}

// ---- 定位：只送到小數兩位，後端不保存 ----
function locate(ask) {
  if (!navigator.geolocation) { if (ask) say('這支手機的瀏覽器不支援定位。'); return Promise.resolve(); }
  return new Promise((ok) => navigator.geolocation.getCurrentPosition((g) => {
    pos = { lat: +g.coords.latitude.toFixed(2), lon: +g.coords.longitude.toFixed(2) }; mem.set('gps', 1); gpsBtn(); open = null; ok();
  }, (e) => { if (e.code === 1) mem.set('gps', 0); if (ask) say(e.code === 1 ? '沒有定位權限。要用的話，到手機設定裡允許這個網站使用位置。' : '現在抓不到位置，等一下再試。'); ok(); }, { timeout: 8000, maximumAge: 6e5 }));
}
const gpsBtn = () => { $('gps').setAttribute('aria-pressed', !!pos); $('gps').textContent = pos ? '已把這裡排第一' : '把我這裡排第一'; };
$('gps').onclick = async () => {
  if (pos) { pos = null; open = null; mem.set('gps', 0); gpsBtn(); draw(); return; }
  $('gps').textContent = '找位置中…'; await locate(true); gpsBtn(); if (pos) { while (busy) await new Promise((r) => setTimeout(r, 100)); load(); }
};

// ---- 大字、分享、LINE ----
const big = (v) => { document.documentElement.classList.toggle('big', v); $('big').setAttribute('aria-pressed', v); };
big(!!mem.get('big')); $('big').onclick = () => { const v = !mem.get('big'); mem.set('big', v); big(v); };
const base = location.origin + location.pathname, shareUrl = base + '?openExternalBrowser=1'; // LINE 看到這個參數會改用手機瀏覽器開
$('share').onclick = async () => {
  const text = '全家天氣台：五個家的天氣放在同一頁。打開後拉到最下面，照步驟放到手機桌面。';
  try { if (navigator.share) await navigator.share({ title: '全家天氣台', text, url: shareUrl }); else { await navigator.clipboard.writeText(`${text}\n${shareUrl}`); say('網址複製好了，貼給家人就可以。'); } } catch { /* 取消分享 */ }
};
if (/ Line\//.test(navigator.userAgent)) { $('line').hidden = false; $('ext').href = shareUrl; }

// ---- 安裝說明 ----
const ST = {
  ios: [['用 Safari 打開這個網頁。在 LINE 裡收到的話，先選「用預設瀏覽器開啟」。', '按分享鍵（方框加向上箭頭）。沒看到就先按「⋯」。', '往下滑，選「加入主畫面」。', '按右上角「加入」，桌面就會出現全家天氣台。', '要收通知的話，從桌面圖示打開，再按「開啟通知」。'], ['加入主畫面', 'Add to Home Screen', 'ホーム画面に追加', 'Aggiungi alla schermata Home']],
  and: [['用 Chrome 打開這個網頁。在 LINE 裡收到的話，先選「用預設瀏覽器開啟」。', '按右上角「⋮」。', '選「加到主畫面」或「安裝應用程式」。', '按「安裝」，桌面就會出現全家天氣台。'], ['加到主畫面', 'Add to Home screen', 'ホーム画面に追加', 'Aggiungi a schermata Home']],
};
const inst = (k) => { for (const x of ['ios', 'and']) $(x).setAttribute('aria-pressed', x === k); $('steps').innerHTML = ST[k][0].map((x) => `<li>${x}</li>`).join(''); $('words').innerHTML = ['中文', 'English', '日本語', 'Italiano'].map((x, i) => `<dt>${x}</dt><dd>${ST[k][1][i]}</dd>`).join(''); };
$('ios').onclick = () => inst('ios'); $('and').onclick = () => inst('and'); inst(/Android/.test(navigator.userAgent) ? 'and' : 'ios');
const isApp = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
$('inst').hidden = isApp;
let ask; addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); ask = e; $('direct').hidden = false; });
$('direct').onclick = async () => { await ask?.prompt(); $('direct').hidden = true; };
addEventListener('appinstalled', () => { $('inst').hidden = true; });

// ---- 通知 ----
const pref = { places: ['tc'], am: true, pm: true, alert: true, on: false, ...mem.get('push') };
$('pwho').insertAdjacentHTML('beforeend', ['tc', 'kh', 'tp', 'jp', 'it'].map((k) => `<label class="sw">${NAMES[k]}<input type="checkbox" id="p-${k}" ${pref.places.includes(k) ? 'checked' : ''}></label>`).join(''));
for (const k of ['am', 'pm', 'alert']) $(k).checked = pref[k];
const can = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const pui = () => { $('pon').hidden = pref.on; $('poff').hidden = !pref.on; };
if (!can) { $('pform').hidden = true; $('pinfo').textContent = /iPhone|iPad|Macintosh/.test(navigator.userAgent) ? '先照下面的步驟放到桌面，再從桌面圖示打開，就能開通知。' : '這個瀏覽器不支援通知，請改用 Chrome。'; }
const key = () => { const b = atob(VAPID.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - VAPID.length % 4) % 4)); return Uint8Array.from(b, (c) => c.charCodeAt(0)); };
async function savePush(hello) {
  pref.places = ['tc', 'kh', 'tp', 'jp', 'it'].filter((k) => $('p-' + k).checked);
  for (const k of ['am', 'pm', 'alert']) pref[k] = $(k).checked;
  if (!pref.places.length) { say('至少選一個地方。'); return false; }
  const reg = await navigator.serviceWorker.ready;
  const sub = await reg.pushManager.getSubscription() || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key() });
  await call({ action: 'subscribe', sub: sub.toJSON(), places: pref.places, am: pref.am, pm: pref.pm, alert: pref.alert, hello });
  pref.on = true; mem.set('push', pref); return true;
}
$('pon').onclick = async () => {
  $('pon').disabled = true;
  try {
    if (await Notification.requestPermission() !== 'granted') say('沒有通知權限。要用的話，到手機設定裡允許全家天氣台發通知。');
    else if (await savePush(true)) say('通知開好了，馬上會收到一則測試。');
  } catch { say('通知沒有開成功，等一下再試。'); }
  $('pon').disabled = false; pui(); if (!$('msg').hidden) $('msg').scrollIntoView({ block: 'center' });
};
$('poff').onclick = async () => {
  try {
    const sub = await (await navigator.serviceWorker.ready).pushManager.getSubscription();
    if (sub) { await sub.unsubscribe(); await call({ action: 'unsubscribe', endpoint: sub.endpoint }).catch(() => {}); }
    pref.on = false; mem.set('push', pref); say('通知關掉了。');
  } catch { say('沒有關成功，等一下再試。'); }
  pui(); $('msg').scrollIntoView({ block: 'center' });
};
$('push').onchange = () => { if (pref.on) savePush().then((ok) => ok && say('通知設定改好了。')).catch(() => say('設定沒有存成功，等一下再試。')); };

// ---- 啟動 ----
draw(); pui();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(async (r) => {
  if (!can) return; const s = await r.pushManager.getSubscription(); const on = !!s && Notification.permission === 'granted';
  if (pref.on !== on) { pref.on = on; mem.set('push', pref); pui(); }
}).catch(() => {});
(async () => { load(true).then(async () => { if (mem.get('gps')) { await locate(false); if (pos) load(); } }); })();
setInterval(draw, 6e4);
document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - last > 6e5) load(true); });
