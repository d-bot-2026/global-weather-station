// 全家天氣台：什麼時候講哪幾天、怎麼講。網頁和推播共用這一份，改規則只改這裡。
// 時間一律用「當地毫秒」：把當地時鐘當成 UTC 存成的數字，用 getUTC* 讀回當地時間。
import { T, alertText } from './i18n.js';
// 只列落在週一到週五的國定假日。台灣到 2027 年底，日本、義大利、荷蘭到 2028 年底，每年底要補。
export const OFF={"tw":["2026-12-25","2027-01-01","2027-02-04","2027-02-05","2027-02-08","2027-02-09","2027-02-10","2027-03-01","2027-04-05","2027-04-06","2027-04-30","2027-06-09","2027-09-15","2027-09-28","2027-10-11","2027-10-25","2027-12-24","2027-12-31"],
"jp":["2027-01-01","2027-01-11","2027-02-11","2027-02-23","2027-03-22","2027-04-29","2027-05-03","2027-05-04","2027-05-05","2027-07-19","2027-08-11","2027-09-20","2027-09-23","2027-10-11","2027-11-03","2027-11-23","2028-01-10","2028-02-11","2028-02-23","2028-03-20","2028-05-03","2028-05-04","2028-05-05","2028-07-17","2028-08-11","2028-09-18","2028-09-22","2028-10-09","2028-11-03","2028-11-23"],
"it":["2026-12-08","2026-12-25","2027-01-01","2027-01-06","2027-03-29","2027-06-02","2027-10-04","2027-11-01","2027-12-08","2028-01-06","2028-04-17","2028-04-25","2028-05-01","2028-06-02","2028-08-15","2028-10-04","2028-11-01","2028-12-08","2028-12-25","2028-12-26"],
"nl":["2026-12-25","2027-01-01","2027-03-29","2027-04-27","2027-05-06","2027-05-17","2028-04-17","2028-04-27","2028-05-25","2028-06-05","2028-12-25","2028-12-26"]};
const H = 36e5, D = 864e5;
export const AM = 7, PM = 19; // 當地早上 7 點、晚上 7 點換內容
// 冷熱標準依當地氣候：[偏冷, 很冷, 要外套]
const LIM = { tw: [14, 10, 16], jp: [5, 0, 10], it: [2, -3, 8], nl: [3, -2, 9], xx: [5, 0, 10] };

export const ymd = (ms) => new Date(ms).toISOString().slice(0, 10);
export const hr = (ms) => new Date(ms).getUTCHours();
export const dow = (d) => new Date(d).getUTCDay();
export const add = (d, k) => ymd(Date.parse(d) + k * D);
export const isOff = (c, d) => [0, 6].includes(dow(d)) || (OFF[c] || []).includes(d);

export function plan(p, now) {
  const L = now + p.tz * H, today = ymd(L), h = hr(L), eve = h >= PM;
  const s = eve ? add(today, 1) : today, off = isOff(p.c, s), days = [s];
  if (off) while (days.length < 3 && isOff(p.c, add(days.at(-1), 1))) days.push(add(days.at(-1), 1));
  return { L, today, h, eve, off, days };
}
// 推播：上班日早上講今天、前一晚講明天；連假只在前一晚和第一天早上講，中間不吵
export function pushSlot(p, now) {
  const pl = plan(p, now), slot = pl.h === AM ? 'am' : pl.h === PM ? 'pm' : null;
  if (!slot || (pl.off && isOff(p.c, add(pl.days[0], -1)))) return null;
  return { slot, date: pl.today };
}
export function sum(p, d, L) {
  const all = p.h.filter((x) => ymd(x[0]) === d);
  const a = all.filter((x) => x[1] !== null);
  // 沒有資料，或只涵蓋到那天的一部分，就當作沒有，不拿半天的數字充數
  if (a.length < 3 || hr(a.at(-1)[0]) < 17) return null;
  const f = a.filter((x) => x[0] + H > L), fut = f.length ? f : a;
  const w = fut.filter((x) => hr(x[0]) >= 6 && hr(x[0]) < 22), use = w.length ? w : fut;
  const ts = a.map((x) => x[1]);
  if (p.now && d === ymd(L)) for (const k of ['t', 'lo', 'hi']) if (p.now[k] != null) ts.push(p.now[k]);
  const max = (b, i) => Math.max(...b.map((x) => x[i] ?? 0));
  const ok = use.filter((x) => (x[3] ?? 0) < 30 && hr(x[0]) < 21 && x[2] !== null);
  const best = [...ok].sort((x, y) => y[2] - x[2])[0];
  let from = best && hr(best[0]), to = from + 1;
  if (best) for (const x of ok) { const k = hr(x[0]); if (k === to && best[2] - x[2] <= 2) to++; }
  if (best) for (const x of [...ok].reverse()) if (hr(x[0]) === from - 1 && best[2] - x[2] <= 2) from--;
  const c = {}; for (const x of use) c[x[4]] = (c[x[4]] || 0) + (x[4] === 'S' || x[4] === 'P' || x[4] === 'C' ? 1 : 1.5);
  const rain = Math.round(max(use, 3)), top = Object.entries(c).sort((x, y) => y[1] - x[1])[0][0];
  const eve = fut.filter((x) => hr(x[0]) >= 16 && hr(x[0]) < 21);
  return {
    d, lo: Math.round(Math.min(...ts)), hi: Math.round(Math.max(...ts)),
    feel: Math.round(Math.min(...fut.map((x) => x[2] ?? x[1]))),
    hot: Math.round(Math.max(...fut.map((x) => x[2] ?? x[1]))),
    rain, eve: eve.length ? Math.round(max(eve, 3)) : -1,
    gust: max(fut, 5), mm: all.reduce((s, x) => s + (x[6] || 0), 0), cm: all.reduce((s, x) => s + (x[7] || 0), 0),
    w: rain >= 50 && 'SPCF'.includes(top) ? 'R' : top, snow: use.some((x) => x[4] === 'N'),
    go: best && to - from >= 2 ? [from, to, Math.round(best[1])] : null,
  };
}
const parts = (d, today) => [(Date.parse(d) - Date.parse(today)) / D, dow(d), +d.slice(5, 7), +d.slice(8)];
export const label = (d, today, lang) => T[lang].date(...parts(d, today));
export const near = (d, today, lang) => T[lang].near(...parts(d, today));
export function umbrella(s, bad, lang) {
  const u = T[lang].um;
  if (bad) return ['high', u.bad];
  if (s.snow) return ['high', u.snow];
  return s.rain >= 50 ? ['high', u.yes] : s.rain >= 30 ? ['mid', u.fold] : ['', u.no];
}
// 台灣資料是平均風，其他地方是陣風（m/s）。1 = 風大，2 = 很強
const windy = (p, s) => p.c === 'tw' ? (s.gust >= 11 ? 2 : 0) : s.gust >= 21 ? 2 : s.gust >= 17 ? 1 : 0;
export function text(p, s, off, lang) {
  const t = T[lang], y = t.why;
  if ((p.alerts || []).some((x) => x.ty && x.lv >= 2)) return t.tyIn;
  const [cool, cold, coat] = LIM[p.c] || LIM.xx, q = [], why = []; let lv = 0;
  if (off) {
    if (s.rain >= 50) { lv = 2; why.push(s.snow ? y.snow : y.rain); } else if (s.rain >= 30) { lv = 1; why.push(y.maybe); }
    if (s.lo <= cold) { lv = 2; why.push(y.vcold(s.lo)); } else if (s.lo <= cool) { lv = Math.max(lv, 1); why.push(y.cool(s.lo)); }
    if (s.hi >= 33) { lv = 2; why.push(y.vhot(s.hi)); } else if (s.hi >= 30) { lv = Math.max(lv, 1); why.push(y.warm(s.hi)); }
    const g = windy(p, s); if (g) { lv = Math.max(lv, g); why.push(y.wind); }
    q.push(t.out[lv](why.join(t.and)));
    if (lv && s.go) q.push(t.go(...s.go));
  } else {
    if (s.lo <= coat) q.push(s.hi <= coat ? t.cold : t.coat);
    if (s.hi >= 30) q.push(t.hot);
  }
  if (s.feel <= s.lo - 3) q.push(t.feel(s.feel));
  if (s.hot >= 36) q.push(t.muggy(s.hot));
  if (s.snow) q.push(t.ice);
  if (s.eve >= 30) q.push(t.eve(s.eve));
  if (s.hi - s.lo >= 8) q.push(t.swing(s.hi - s.lo));
  return q.join(t.sp);
}
// 由預報數字推出的提醒，不是官方特報
export function hints(p, S) {
  const q = [], lo = Math.min(...S.map((s) => s.lo));
  if (S.some((s) => s.cm >= 5)) q.push({ lv: 2, hint: 'snow' });
  if (S.some((s) => s.mm >= 50)) q.push({ lv: 2, hint: 'rain' });
  const g = Math.max(...S.map((s) => windy(p, s))); if (g) q.push({ lv: g, hint: 'wind' });
  if (p.c === 'tw' && lo <= 10) q.push({ lv: 1, hint: 'cold' });
  if (p.c !== 'tw' && lo <= 0) q.push({ lv: 1, hint: 'ice' });
  if (S.some((s) => s.hi >= 36)) q.push({ lv: 2, hint: 'heat' });
  return q;
}
export function elder(p, S, L, lang) {
  const q = [], e = T[lang].el, bad = (p.alerts || []).some((a) => a.ty);
  if (bad) q.push(e.meds, e.torch);
  if (S.some((s) => s.lo <= 12)) {
    q.push(e.bed(Math.min(...S.map((s) => s.feel))));
    if (!bad) q.push(e.hat, e.bath);
  }
  if (S.some((s) => s.hi >= 32 || s.hot >= 36)) q.push(e.heat);
  if (S.some((s) => s.rain >= 50)) q.push(e.slip);
  const last = S.at(-1), nx = sum(p, add(last.d, 1), L);
  if (nx && last.hi - nx.hi >= 5) q.push(e.colder(dow(nx.d), nx.hi));
  else if (nx && nx.hi - last.hi >= 4 && nx.lo <= 14) q.push(e.warmer(dow(nx.d), nx.hi, nx.lo));
  if (!q.length) q.push(e.calm);
  return q.slice(0, 4);
}
// 沿用舊資料時：舊的現在氣溫不算現在，過期警報拿掉；沒寫期限的警報超過 3 小時也拿掉，並改成「讀不到」
export function aged(p, got, now) {
  const age = now - got, q = { ...p, alerts: (p.alerts || []).filter((a) => a.to ? a.to > now : age < 3 * H) };
  if (age > 1.5 * H) { q.now = null; q.meas = false; }
  if (age > 3 * H && q.official !== null) q.official = false;
  return q;
}
// miss = 該講的第一天沒有資料。這時要明說，不可以拿後面的日子頂替
export function view(p, now, lang) {
  p = { ...p, alerts: (p.alerts || []).filter((a) => !a.to || a.to > now) };
  const pl = plan(p, now), all = pl.days.map((d) => sum(p, d, pl.L)), S = all.filter(Boolean), miss = !all[0];
  const put = (l) => l.sort((a, b) => b.lv - a.lv).map((a) => ({ ...a, ...alertText(a, lang) }));
  if (!S.length) return { pl, S, miss, alerts: put([...(p.alerts || [])]) };
  const ty = (p.alerts || []).find((a) => a.ty && a.lv >= 2);
  const has = new Set((p.alerts || []).map((a) => a.cat)); if (has.has('gale')) has.add('wind');
  // 官方已有同類警報時，不再重複自己推算的提醒
  return { pl, S, miss, ty, um: umbrella(S[0], !!ty, lang), alerts: put([...(p.alerts || []), ...hints(p, S).filter((x) => !has.has(x.hint))]) };
}
// 推播送出後改不了，也可能隔天才被看到，所以只寫日期和星期，不寫今天、明天
export const abs = (d, lang) => T[lang].date(9, dow(d), +d.slice(5, 7), +d.slice(8));
const clock = (ms) => new Date(ms).toISOString().slice(11, 16);
export function pushText(id, p, now, lang = 'zh') {
  const t = T[lang], v = view(p, now, lang); if (v.miss) return null;
  const c = t.sp ? ': ' : ' ', one = v.S.length === 1;
  const lines = v.S.map((s) => {
    const u = umbrella(s, !!v.ty, lang)[1];
    return `${one ? '' : abs(s.d, lang) + c}${t.range(s.lo, s.hi)}${t.comma}${t.wx[s.w]}${t.comma}${t.sp ? u.toLowerCase() + '.' : u + '。'}`;
  });
  if (one) lines[0] += t.sp + text(p, v.S[0], v.pl.off, lang);
  if (v.alerts[0]) lines.unshift(t.sp ? `[${v.alerts[0].h}]` : `【${v.alerts[0].h}】`);
  if (id === 'tc') lines.push(t.el.push + elder(p, v.S, v.pl.L, lang)[0]);
  const body = lines.map((x) => x.trim()).join('\n'), max = t.sp ? 360 : 220;
  return { title: `${t.names[id]}${c}${abs(v.S[0].d, lang)}${one ? '' : ' – ' + abs(v.S.at(-1).d, lang)}`, body: body.length > max ? body.slice(0, max - 1) + '…' : body };
}
export function alertPush(id, p, a, now, lang = 'zh') {
  const t = T[lang], x = alertText(a, lang), L = now + p.tz * H, to = a.to && a.to + p.tz * H;
  return { title: `${t.names[id]}${t.sp ? ': ' : ' '}${x.h}`, body: `${abs(ymd(L), lang)}${to ? ` → ${abs(ymd(to), lang)} ${clock(to)}` : ` ${clock(L)}`}\n${x.p}` };
}
