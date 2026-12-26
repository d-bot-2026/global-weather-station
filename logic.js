// 全家天氣台：什麼時候講哪幾天、怎麼講。網頁和推播共用這一份，改規則只改這裡。
// 時間一律用「當地毫秒」：把當地時鐘當成 UTC 存成的數字，用 getUTC* 讀回當地時間。
// 只列落在週一到週五的國定假日。台灣到 2027 年底，日本、義大利到 2028 年底，每年底要補。
export const OFF={"tw":["2026-12-25","2027-01-01","2027-02-04","2027-02-05","2027-02-08","2027-02-09","2027-02-10","2027-03-01","2027-04-05","2027-04-06","2027-04-30","2027-06-09","2027-09-15","2027-09-28","2027-10-11","2027-10-25","2027-12-24","2027-12-31"],
"jp":["2027-01-01","2027-01-11","2027-02-11","2027-02-23","2027-03-22","2027-04-29","2027-05-03","2027-05-04","2027-05-05","2027-07-19","2027-08-11","2027-09-20","2027-09-23","2027-10-11","2027-11-03","2027-11-23","2028-01-10","2028-02-11","2028-02-23","2028-03-20","2028-05-03","2028-05-04","2028-05-05","2028-07-17","2028-08-11","2028-09-18","2028-09-22","2028-10-09","2028-11-03","2028-11-23"],
"it":["2026-12-08","2026-12-25","2027-01-01","2027-01-06","2027-03-29","2027-06-02","2027-10-04","2027-11-01","2027-12-08","2028-01-06","2028-04-17","2028-04-25","2028-05-01","2028-06-02","2028-08-15","2028-10-04","2028-11-01","2028-12-08","2028-12-25","2028-12-26"]};
const H = 36e5, D = 864e5;
export const WD = '日一二三四五六';
export const AM = 7, PM = 19; // 當地早上 7 點、晚上 7 點換內容
export const NAMES = { tc: '台中家', kh: '高雄281', tp: '台北99', jp: '東京181', it: '米蘭381', me: '你的位置' };
export const WX = { S: '晴', P: '多雲', C: '陰', F: '有霧', R: '有雨', N: '下雪', L: '雷雨', T: '颱風' };
// 冷熱標準依當地氣候：[偏冷, 很冷, 要外套]
const LIM = { tw: [14, 10, 16], jp: [5, 0, 10], it: [2, -3, 8], xx: [5, 0, 10] };

export const ymd = (ms) => new Date(ms).toISOString().slice(0, 10);
export const hr = (ms) => new Date(ms).getUTCHours();
export const dow = (d) => new Date(d).getUTCDay();
export const add = (d, k) => ymd(Date.parse(d) + k * D);
export const isOff = (c, d) => [0, 6].includes(dow(d)) || (OFF[c] || []).includes(d);

export function plan(p, now) {
  const L = now + p.tz * H, today = ymd(L), h = hr(L), eve = h >= PM;
  const s = eve ? add(today, 1) : today, off = isOff(p.c, s), days = [s];
  if (off) while (days.length < 3 && isOff(p.c, add(days.at(-1), 1))) days.push(add(days.at(-1), 1));
  return { L, today, h, eve, off, days, title: (off ? '假日' : eve ? '明日' : '今日') + (eve ? '預告' : off ? '展望' : '天氣') };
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
  if (a.length < 3) return null;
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
export const label = (d, today) => {
  const k = (Date.parse(d) - Date.parse(today)) / D;
  return (['今天 ', '明天 ', '後天 '][k] || '') + `週${WD[dow(d)]} ${+d.slice(5, 7)}/${+d.slice(8)}`;
};
export const near = (d, today) => ({ 0: '今天', 1: '明天' }[(Date.parse(d) - Date.parse(today)) / D] || `週${WD[dow(d)]}`);
export function umbrella(s, bad) {
  if (bad) return ['high', '別撐傘，穿雨衣'];
  if (s.snow) return ['high', '帶傘，穿防滑鞋'];
  return s.rain >= 50 ? ['high', '要帶傘'] : s.rain >= 30 ? ['mid', '帶把折疊傘'] : ['', '不用帶傘'];
}
export function text(p, s, off) {
  if ((p.alerts || []).some((x) => x.ty && x.lv >= 2)) return '颱風影響期間以留在室內為主，出門前先看最新警報。';
  const [cool, cold, coat] = LIM[p.c] || LIM.xx, q = [], why = []; let lv = 0;
  if (off) {
    if (s.rain >= 50) { lv = 2; why.push(s.snow ? '會下雪' : '很可能下雨'); } else if (s.rain >= 30) { lv = 1; why.push('可能下雨'); }
    if (s.lo <= cold) { lv = 2; why.push(`最低 ${s.lo} 度很冷`); } else if (s.lo <= cool) { lv = Math.max(lv, 1); why.push(`最低 ${s.lo} 度偏冷`); }
    if (s.hi >= 33) { lv = 2; why.push(`最高 ${s.hi} 度很熱`); } else if (s.hi >= 30) { lv = Math.max(lv, 1); why.push(`最高 ${s.hi} 度偏熱`); }
    q.push(['適合出門，戶外活動沒問題。', `可以出門，留意${why.join('、')}。`, `不適合在戶外待太久，${why.join('、')}。`][lv]);
    if (lv && s.go) q.push(`要出門選 ${s.go[0]} 到 ${s.go[1]} 點，約 ${s.go[2]} 度。`);
  } else {
    if (s.lo <= coat) q.push(s.hi <= coat ? '整天都冷，穿厚外套。' : '早晚冷，穿外套出門。');
    if (s.hi >= 30) q.push('白天熱，多喝水、防曬。');
  }
  if (s.feel <= s.lo - 3) q.push(`有風，體感只有 ${s.feel} 度。`);
  if (s.hot >= 36) q.push(`悶熱，體感到 ${s.hot} 度。`);
  if (s.snow) q.push('路面可能結冰，開車和走路放慢。');
  if (s.eve >= 30) q.push(`傍晚 4 到 9 點降雨機率 ${s.eve}%，回家路上留意。`);
  if (s.hi - s.lo >= 8) q.push(`日夜差 ${s.hi - s.lo} 度，穿好穿脫的衣服。`);
  return q.join('');
}
// 由預報數字推出的提醒，不是官方特報
export function hints(p, S) {
  const q = [], lo = Math.min(...S.map((s) => s.lo));
  if (S.some((s) => s.cm >= 5)) q.push({ lv: 2, h: '積雪提醒', p: '預估積雪 5 公分以上，沒必要就別開車，出門前看交通公告。' });
  if (S.some((s) => s.mm >= 50)) q.push({ lv: 2, h: '大雨提醒', p: '一天可能下超過 50 毫米，避開低窪地、溪邊和山區。' });
  if (S.some((s) => s.gust >= (p.c === 'tw' ? 11 : 17))) q.push({ lv: 2, h: '強風提醒', p: '風會很大，陽台的東西先收好，騎車和過橋要小心。' });
  if (p.c === 'tw' && lo <= 10) q.push({ lv: 1, h: '低溫提醒', p: '會降到 10 度以下，清晨最冷。騎車戴手套，暖器用完記得關。' });
  if (S.some((s) => s.hi >= 36)) q.push({ lv: 2, h: '高溫提醒', p: '會熱到 36 度以上，中午前後別在戶外久待。' });
  return q;
}
export function elder(p, S, L) {
  const q = [], bad = (p.alerts || []).some((a) => a.ty);
  if (bad) q.push('常吃的藥先備好 3 天份，有回診就先打電話改期。', '手電筒放床邊，停電時別摸黑走動。');
  if (S.some((s) => s.lo <= 12)) {
    q.push(`體感最低 ${Math.min(...S.map((s) => s.feel))} 度。起床先在床邊坐一下，穿好外套再下床。`);
    if (!bad) q.push('出門戴帽子、圍巾，運動改到中午前後。', '洗澡趁傍晚前，用瓦斯熱水器或暖爐時窗戶留縫通風。');
  }
  if (S.some((s) => s.hi >= 32 || s.hot >= 36)) q.push('中午前後待在室內，該開冷氣就開，定時喝水。');
  if (S.some((s) => s.rain >= 50)) q.push('地面濕滑，出門穿防滑鞋。');
  const last = S.at(-1), nx = sum(p, add(last.d, 1), L);
  if (nx && last.hi - nx.hi >= 5) q.push(`週${WD[dow(nx.d)]}變冷，最高只有 ${nx.hi} 度，厚衣服先拿出來。`);
  else if (nx && nx.hi - last.hi >= 4 && nx.lo <= 14) q.push(`週${WD[dow(nx.d)]}回暖到 ${nx.hi} 度，但清早還是 ${nx.lo} 度，外套別急著收。`);
  if (!q.length) q.push('天氣平穩，照平常作息就好，出門記得帶水。');
  return q.slice(0, 4);
}
export function view(p, now) {
  const pl = plan(p, now), S = pl.days.map((d) => sum(p, d, pl.L)).filter(Boolean);
  if (!S.length) return { pl, S, alerts: p.alerts || [] };
  const ty = (p.alerts || []).find((a) => a.ty && a.lv >= 2);
  return { pl, S, ty, um: umbrella(S[0], !!ty), alerts: [...(p.alerts || []), ...hints(p, S)].sort((a, b) => b.lv - a.lv) };
}
export function pushText(id, p, now) {
  const v = view(p, now); if (!v.S.length) return null;
  const lines = v.S.map((s) => `${near(s.d, v.pl.today)} ${s.lo} 到 ${s.hi} 度，${WX[s.w]}，${umbrella(s, !!v.ty)[1]}。`);
  if (v.S.length === 1) lines[0] += text(p, v.S[0], v.pl.off);
  if (v.alerts[0]) lines.unshift(`【${v.alerts[0].h}】`);
  if (id === 'tc') lines.push('長輩：' + elder(p, v.S, v.pl.L)[0]);
  const body = lines.join('\n');
  return { title: `${NAMES[id]} ${v.pl.title}`, body: body.length > 220 ? body.slice(0, 218) + '…' : body };
}
