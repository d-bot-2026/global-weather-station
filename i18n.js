// 四種語言的字句。網頁和推播共用；規則在 logic.js，這裡只管怎麼說。
const two = (n) => String(n).padStart(2, '0');
const cap = (s) => s[0].toUpperCase() + s.slice(1);
export const LANGS = { zh: '中文', en: 'English', it: 'Italiano', ja: '日本語' };
export const pickLang = (l) => { for (const x of l || []) { const k = String(x).slice(0, 2).toLowerCase(); if (LANGS[k]) return k; } return 'en'; };

const zh = {
  tag: 'zh-Hant-TW', sp: '', and: '、', wd: '日一二三四五六',
  names: { tc: '台中家', kh: '高雄281', tp: '台北99', jp: '東京181', it: '米蘭381', nl: '格羅寧根', me: '你的位置' },
  wx: { S: '晴', P: '多雲', C: '陰', F: '有霧', R: '有雨', N: '下雪', L: '雷雨', T: '颱風' },
  title: { offEve: '假日預告', eve: '明日預告', off: '假日展望', day: '今日天氣' },
  date: (k, w, m, d) => (['今天 ', '明天 ', '後天 '][k] || '') + `週${zh.wd[w]} ${m}/${d}`, near: (k, w) => ['今天', '明天'][k] || `週${zh.wd[w]}`,
  range: (a, b) => `${a} 到 ${b} 度`, comma: '，',
  why: { wind: '風很大', snow: '會下雪', rain: '很可能下雨', maybe: '可能下雨', vcold: (n) => `最低 ${n} 度很冷`, cool: (n) => `最低 ${n} 度偏冷`, vhot: (n) => `最高 ${n} 度很熱`, warm: (n) => `最高 ${n} 度偏熱` },
  out: [() => '適合出門，戶外活動沒問題。', (w) => `可以出門，留意${w}。`, (w) => `不適合在戶外待太久，${w}。`],
  go: (a, b, t) => `要出門選 ${a} 到 ${b} 點，約 ${t} 度。`, cold: '整天都冷，穿厚外套。', coat: '早晚冷，穿外套出門。', hot: '白天熱，多喝水、防曬。',
  feel: (n) => `有風，體感只有 ${n} 度。`, muggy: (n) => `悶熱，體感到 ${n} 度。`, ice: '路面可能結冰，開車和走路放慢。',
  eve: (n) => `傍晚 4 到 9 點降雨機率 ${n}%，回家路上留意。`, swing: (n) => `日夜差 ${n} 度，穿好穿脫的衣服。`, tyIn: '颱風影響期間以留在室內為主，出門前先看最新警報。',
  um: { bad: '別撐傘，穿雨衣', snow: '帶傘，穿防滑鞋', yes: '要帶傘', fold: '帶把折疊傘', no: '不用帶傘' },
  hint: { ice: ['結冰提醒', '會降到 0 度或以下，清晨路面和橋面可能結冰。走路小步踩穩，開車放慢。'], snow: ['積雪提醒', '預估積雪 5 公分以上，沒必要就別開車，出門前看交通公告。'], rain: ['大雨提醒', '一天可能下超過 50 毫米，避開低窪地、溪邊和山區。'], wind: ['強風提醒', '風會很大，陽台的東西先收好，騎車和過橋要小心。'], cold: ['低溫提醒', '會降到 10 度以下，清晨最冷。騎車戴手套，暖器用完記得關。'], heat: ['高溫提醒', '會熱到 36 度以上，中午前後別在戶外久待。'] },
  el: { meds: '常吃的藥先備好 3 天份，有回診就先打電話改期。', torch: '手電筒放床邊，停電時別摸黑走動。', bed: (n) => `體感最低 ${n} 度。起床先在床邊坐一下，穿好外套再下床。`, hat: '出門戴帽子、圍巾，運動改到中午前後。', bath: '洗澡趁傍晚前，用瓦斯熱水器或暖爐時窗戶留縫通風。', heat: '中午前後待在室內，該開冷氣就開，定時喝水。', slip: '地面濕滑，出門穿防滑鞋。', colder: (w, n) => `週${zh.wd[w]}變冷，最高只有 ${n} 度，厚衣服先拿出來。`, warmer: (w, a, b) => `週${zh.wd[w]}回暖到 ${a} 度，但清早還是 ${b} 度，外套別急著收。`, calm: '天氣平穩，照平常作息就好，出門記得帶水。', push: '長輩：' },
  hello: ['通知開好了', (w) => `之後會收到 ${w} 的天氣，時間照當地時鐘。`],
  ui: {
    fix: '氣溫已依附近測站近三週的實測修正，仍可能差 2 度左右。',
    est: '估計值', meas: '現在氣溫是附近測站的實測。', model: '現在氣溫是電腦模式的估計值，可能差幾度。', last: (d, n) => `附近測站最近一次實測：${d}，${n} 度。`,
    app: '全家天氣台', sub: 'Global Weather', big: '大字', gps: '我這裡排第一', gpsOn: '這裡已排第一', gpsWait: '找位置中…', share: '分享給家人', lang: '語言', wait: '讀取天氣中…',
    local: (w, h, m) => `當地週${zh.wd[w]} ${two(h)}:${two(m)}`, here: '，你在這裡', old: '預報太舊了，連上網路後再看。', until: (t) => `到當地 ${t}，`, src: '來源：', noOff: '當地官方警報暫時讀不到，請直接看當地氣象單位。',
    pop: (n) => `降雨機率最高 ${n}%`, elder: '給長輩的提醒', hour: (h) => `${h} 點`, next3: '接下來每 3 小時', late: '預報來源延遲中，數字可能偏舊。', nextAm: '下次換內容：當地早上 7 點', nextPm: '下次換內容：當地晚上 7 點', nextMid: '下次換內容：當地半夜 12 點', more: '看詳細', less: '收起',
    offline: (t) => `現在連不上，先顯示 ${t} 的資料。`, dead: '現在連不上，請檢查網路後重新打開。', hereFail: '你所在地的天氣暫時讀不到，先看家人那邊的。', noGeo: '這支手機的瀏覽器不支援定位。', geoDeny: '沒有定位權限。要用的話，到手機設定裡允許這個網站使用位置。', geoFail: '現在抓不到位置，等一下再試。',
    shareText: '全家天氣台：各地家人的天氣放在同一頁。打開後拉到最下面，照步驟放到手機桌面。', copied: '網址複製好了，貼給家人就可以。', line: '你在 LINE 裡面，這裡不能裝成 App。', lineGo: '改用手機瀏覽器打開',
    pushH: '天氣通知', pushP: '早上 7 點說今天，晚上 7 點說明天，都照當地時間。連假只在前一晚和第一天早上說。', who: '要收哪裡的天氣', whenH: '什麼時候通知', am: '早上 7 點', pm: '晚上 7 點', al: '有警報或颱風時', on: '開啟通知', off: '關掉通知',
    iosFirst: '先照下面的步驟放到桌面，再從桌面圖示打開，就能開通知。', noPush: '這個瀏覽器不支援通知，請改用 Chrome。', one: '至少選一個地方。', pDeny: '沒有通知權限。要用的話，到手機設定裡允許全家天氣台發通知。', pOk: '通知開好了，馬上會收到一則測試。', pFail: '通知沒有開成功，等一下再試。', pOff: '通知關掉了。', pOffFail: '沒有關成功，等一下再試。', pSave: '通知設定改好了。', pSaveFail: '設定沒有存成功，等一下再試。',
    instH: '放到手機桌面，像 App 一樣打開', direct: '直接安裝', words: '手機是其他語言的話，找這個名稱：',
    ios: ['用 Safari 打開這個網頁。在 LINE 裡收到的話，先選「用預設瀏覽器開啟」。', '按分享鍵（方框加向上箭頭）。沒看到就先按「⋯」。', '往下滑，選「加入主畫面」。', '按右上角「加入」，桌面就會出現全家天氣台。', '要收通知的話，從桌面圖示打開，再按「開啟通知」。'],
    and: ['用 Chrome 打開這個網頁。在 LINE 裡收到的話，先選「用預設瀏覽器開啟」。', '按右上角「⋮」。', '選「加到主畫面」或「安裝應用程式」。', '按「安裝」，桌面就會出現全家天氣台。'],
    f1: '台灣預報與警特報：中央氣象署。其他地方的預報：', f2: '（CC BY 4.0，經整理）。日本實測、警報與颱風路徑：日本氣象廳，經整理翻譯。義大利實測：ARPA Lombardia，警報：MeteoAlarm。荷蘭警報：MeteoAlarm／KNMI，實測：', full: '看全文', f3: '遇到災害，一律以當地官方發布為準。',
  },
};

const EW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], EM = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const en = {
  tag: 'en', sp: ' ', and: ', ', names: { tc: 'Taichung Home', kh: 'Kaohsiung 281', tp: 'Taipei 99', jp: 'Tokyo 181', it: 'Milan 381', nl: 'Groningen', me: 'Your location' },
  wx: { S: 'sunny', P: 'partly cloudy', C: 'cloudy', F: 'foggy', R: 'rain', N: 'snow', L: 'thunderstorms', T: 'typhoon' },
  title: { offEve: 'days off ahead', eve: 'tomorrow', off: 'days off', day: 'today' },
  date: (k, w, m, d) => (['Today, ', 'Tomorrow, '][k] || '') + `${EW[w]} ${d} ${EM[m - 1]}`, near: (k, w) => ['Today', 'Tomorrow'][k] || EW[w],
  range: (a, b) => `${a} to ${b}°C`, comma: ', ',
  why: { wind: 'very windy', snow: 'snow expected', rain: 'rain is likely', maybe: 'it may rain', vcold: (n) => `very cold, down to ${n}°`, cool: (n) => `chilly, down to ${n}°`, vhot: (n) => `very hot, up to ${n}°`, warm: (n) => `hot, up to ${n}°` },
  out: [() => 'Good day to be outdoors.', (w) => `Fine to go out, but note: ${w}.`, (w) => `Not a day to stay outdoors for long: ${w}.`],
  go: (a, b, t) => `Best time to go out: ${a}:00 to ${b}:00, about ${t}°.`, cold: 'Cold all day, wear a heavy coat.', coat: 'Cold morning and evening, take a coat.', hot: 'Hot in the daytime. Drink water and use sunscreen.',
  feel: (n) => `Windy, feels like ${n}°.`, muggy: (n) => `Muggy, feels like ${n}°.`, ice: 'Roads may be icy, so slow down.',
  eve: (n) => `${n}% chance of rain from 4 to 9 pm, so be ready on the way home.`, swing: (n) => `${n}° between day and night, so wear layers.`, tyIn: 'Stay indoors as much as you can during the typhoon, and check the latest warnings before going out.',
  um: { bad: 'Raincoat, not umbrella', snow: 'Umbrella and grippy shoes', yes: 'Take an umbrella', fold: 'Pack a small umbrella', no: 'No umbrella needed' },
  hint: { ice: ['Ice reminder', 'Down to 0° or below. Roads and bridges may be icy early in the morning. Take small steps and drive slowly.'], snow: ['Snow reminder', 'Over 5 cm of snow expected. Avoid driving if you can and check transport news.'], rain: ['Heavy rain reminder', 'Over 50 mm may fall in a day. Avoid low ground, streams and mountains.'], wind: ['Strong wind reminder', 'It will be very windy. Bring in things from the balcony and take care on bikes and bridges.'], cold: ['Cold reminder', 'Down to 10° or lower, coldest at dawn. Wear gloves on a scooter and turn heaters off after use.'], heat: ['Heat reminder', '36° or more. Avoid long periods outdoors around midday.'] },
  el: { meds: 'Keep 3 days of regular medicine at home, and call to move any clinic visit.', torch: 'Keep a torch by the bed. Do not walk in the dark if the power goes out.', bed: (n) => `Feels like ${n}° at the lowest. Sit on the edge of the bed first and put on a jacket before standing up.`, hat: 'Wear a hat and scarf, and exercise around midday.', bath: 'Bathe before evening. Keep a window slightly open when using a gas water heater or stove.', heat: 'Stay indoors around midday, use the air conditioning and drink water regularly.', slip: 'The ground is slippery, so wear shoes with grip.', colder: (w, n) => `Colder on ${EW[w]}, only ${n}° at best. Get warm clothes ready.`, warmer: (w, a, b) => `Up to ${a}° on ${EW[w]}, but still ${b}° early in the morning. Keep the coat handy.`, calm: 'Calm weather. Keep to your usual routine and take water when you go out.', push: 'Elders: ' },
  hello: ['Notifications are on', (w) => `You will get the weather for ${w}, at local time there.`],
  ui: {
    fix: 'Temperatures are adjusted using three weeks of readings from a nearby station, and may still be about 2° off.',
    est: 'estimate', meas: 'The current temperature is measured at a nearby station.', model: 'The current temperature is a model estimate and may be a few degrees off.', last: (d, n) => `Last measured nearby: ${n}° at ${d}.`,
    app: 'Global Weather', sub: '全家天氣台', big: 'A+', gps: 'My place first', gpsOn: 'My place is first', gpsWait: 'Finding you…', share: 'Share with family', lang: 'Language', wait: 'Loading the weather…',
    local: (w, h, m) => `Local time ${EW[w]} ${two(h)}:${two(m)}`, here: ', you are here', old: 'This forecast is too old. Connect to the internet and try again.', until: (t) => `Until ${t} local time. `, src: 'Source: ', noOff: 'Official local warnings cannot be read right now. Please check the local weather service.',
    pop: (n) => `up to ${n}% chance of rain`, elder: 'For older family members', hour: (h) => `${two(h)}:00`, next3: 'Next hours, every 3 hours', late: 'The forecast source is delayed, so numbers may be old.', nextAm: 'Next update: 7 am local time', nextPm: 'Next update: 7 pm local time', nextMid: 'Next update: midnight local time', more: 'Show details', less: 'Hide details',
    offline: (t) => `No connection. Showing data from ${t}.`, dead: 'No connection. Check the internet and open the page again.', hereFail: 'The weather at your location cannot be read right now. Here are the family homes.', noGeo: 'This browser does not support location.', geoDeny: 'Location is not allowed. You can allow it for this site in your phone settings.', geoFail: 'Your location cannot be found right now. Try again later.',
    shareText: 'Global Weather: the weather at every family home, on one page. Open it, scroll to the bottom and follow the steps to add it to your phone.', copied: 'Link copied. Paste it to your family.', line: 'You are inside LINE, where this cannot be installed.', lineGo: 'Open in your browser',
    pushH: 'Weather notifications', pushP: 'Today at 7 am, tomorrow at 7 pm, always in local time there. For days off, only the evening before and the first morning.', who: 'Which places', whenH: 'When to notify', am: '7 am', pm: '7 pm', al: 'Warnings and typhoons', on: 'Turn on notifications', off: 'Turn off notifications',
    iosFirst: 'First add this page to your Home Screen with the steps below. Then open it from its icon to turn on notifications.', noPush: 'This browser does not support notifications. Please use Chrome.', one: 'Choose at least one place.', pDeny: 'Notifications are not allowed. You can allow them in your phone settings.', pOk: 'Notifications are on. A test message will arrive shortly.', pFail: 'Notifications could not be turned on. Try again later.', pOff: 'Notifications are off.', pOffFail: 'Notifications could not be turned off. Try again later.', pSave: 'Notification settings saved.', pSaveFail: 'Settings could not be saved. Try again later.',
    instH: 'Add it to your phone like an app', direct: 'Install now', words: 'If your phone is in another language, look for:',
    ios: ['Open this page in Safari. If you got it in LINE, choose to open it in the default browser first.', 'Tap the Share button (a square with an up arrow). If you do not see it, tap “⋯” first.', 'Scroll down and choose “Add to Home Screen”.', 'Tap “Add” at the top right. The icon appears on your Home Screen.', 'For notifications, open the app from that icon and tap “Turn on notifications”.'],
    and: ['Open this page in Chrome. If you got it in LINE, choose to open it in the default browser first.', 'Tap “⋮” at the top right.', 'Choose “Add to Home screen” or “Install app”.', 'Tap “Install”. The icon appears on your home screen.'],
    f1: 'Taiwan forecasts and warnings: Central Weather Administration. Other forecasts: ', f2: ' (CC BY 4.0, adapted). Japan observations, warnings and typhoon tracks: Japan Meteorological Agency, edited and translated. Italy observations: ARPA Lombardia. Italy warnings: MeteoAlarm. Netherlands warnings: MeteoAlarm / KNMI, observations: ', full: 'Full text (Chinese)', f3: 'In an emergency, always follow the local authorities.',
  },
};

const IW = ['dom', 'lun', 'mar', 'mer', 'gio', 'ven', 'sab'], IL = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];
const it = {
  tag: 'it', sp: ' ', and: ', ', names: { tc: 'Casa di Taichung', kh: 'Kaohsiung 281', tp: 'Taipei 99', jp: 'Tokyo 181', it: 'Milano 381', nl: 'Groninga', me: 'La tua posizione' },
  wx: { S: 'sereno', P: 'poco nuvoloso', C: 'nuvoloso', F: 'nebbia', R: 'pioggia', N: 'neve', L: 'temporali', T: 'tifone' },
  title: { offEve: 'prossimi giorni liberi', eve: 'domani', off: 'giorni liberi', day: 'oggi' },
  date: (k, w, m, d) => (['Oggi, ', 'Domani, '][k] || '') + `${IW[w]} ${d}/${m}`, near: (k, w) => ['Oggi', 'Domani'][k] || cap(IL[w]),
  range: (a, b) => `da ${a} a ${b} °C`, comma: ', ',
  why: { wind: 'vento molto forte', snow: 'è prevista neve', rain: 'è probabile la pioggia', maybe: 'potrebbe piovere', vcold: (n) => `molto freddo, minima ${n}°`, cool: (n) => `fresco, minima ${n}°`, vhot: (n) => `molto caldo, massima ${n}°`, warm: (n) => `caldo, massima ${n}°` },
  out: [() => 'Buona giornata per stare all’aperto.', (w) => `Si può uscire, ma attenzione: ${w}.`, (w) => `Meglio non stare a lungo all’aperto: ${w}.`],
  go: (a, b, t) => `Momento migliore per uscire: dalle ${a} alle ${b}, circa ${t}°.`, cold: 'Freddo tutto il giorno, metti un cappotto pesante.', coat: 'Freddo al mattino e alla sera, porta una giacca.', hot: 'Caldo di giorno: bevi molta acqua e usa la crema solare.',
  feel: (n) => `C’è vento, temperatura percepita ${n}°.`, muggy: (n) => `Afa, temperatura percepita ${n}°.`, ice: 'Possibile ghiaccio sulle strade: vai piano, in auto e a piedi.',
  eve: (n) => `Dalle 16 alle 21 probabilità di pioggia ${n}%: attenzione al rientro.`, swing: (n) => `${n}° di differenza tra giorno e notte: vestiti a strati.`, tyIn: 'Durante il tifone resta in casa il più possibile e controlla le ultime allerte prima di uscire.',
  um: { bad: 'Impermeabile, non ombrello', snow: 'Ombrello e scarpe antiscivolo', yes: 'Prendi l’ombrello', fold: 'Porta un ombrellino', no: 'Ombrello non necessario' },
  hint: { ice: ['Attenzione al ghiaccio', 'Si scende a 0° o meno. Al mattino presto strade e ponti possono essere ghiacciati: piccoli passi e guida lenta.'], snow: ['Attenzione alla neve', 'Previsti oltre 5 cm di neve. Evita l’auto se puoi e controlla i trasporti.'], rain: ['Attenzione alla pioggia forte', 'Possibili oltre 50 mm in un giorno. Evita zone basse, torrenti e montagna.'], wind: ['Attenzione al vento forte', 'Vento molto forte. Togli gli oggetti dal balcone e fai attenzione in bici e sui ponti.'], cold: ['Attenzione al freddo', 'Si scende a 10° o meno, soprattutto all’alba. Guanti in scooter e stufe spente dopo l’uso.'], heat: ['Attenzione al caldo', '36° o più. Evita di stare a lungo all’aperto nelle ore centrali.'] },
  el: { meds: 'Tieni in casa le medicine abituali per 3 giorni e telefona per spostare le visite.', torch: 'Tieni una torcia vicino al letto. Se manca la luce, non camminare al buio.', bed: (n) => `Temperatura percepita minima ${n}°. Prima di alzarti siediti sul bordo del letto e metti una giacca.`, hat: 'Metti cappello e sciarpa e fai movimento nelle ore centrali.', bath: 'Fai il bagno prima di sera. Con scaldabagno a gas o stufa lascia una finestra socchiusa.', heat: 'Resta in casa nelle ore centrali, usa il condizionatore e bevi spesso.', slip: 'Terreno scivoloso: usa scarpe antiscivolo.', colder: (w, n) => `${cap(IL[w])} farà più freddo, massima ${n}°. Prepara i vestiti pesanti.`, warmer: (w, a, b) => `${cap(IL[w])} si sale a ${a}°, ma al mattino presto ancora ${b}°. Tieni la giacca a portata di mano.`, calm: 'Tempo tranquillo. Segui le tue abitudini e porta dell’acqua quando esci.', push: 'Anziani: ' },
  hello: ['Notifiche attivate', (w) => `Riceverai il meteo di ${w}, secondo l’ora locale.`],
  ui: {
    fix: 'Temperature corrette con tre settimane di misure di una stazione vicina; possibile errore di circa 2°.',
    est: 'stima', meas: 'La temperatura attuale è misurata da una stazione vicina.', model: 'La temperatura attuale è una stima del modello e può sbagliare di qualche grado.', last: (d, n) => `Ultima misura vicina: ${n}° (${d}).`,
    app: 'Global Weather', sub: '全家天氣台', big: 'A+', gps: 'Prima la mia zona', gpsOn: 'Mia zona per prima', gpsWait: 'Ricerca posizione…', share: 'Condividi in famiglia', lang: 'Lingua', wait: 'Caricamento del meteo…',
    local: (w, h, m) => `Ora locale ${IW[w]} ${two(h)}:${two(m)}`, here: ', sei qui', old: 'Previsioni troppo vecchie. Connettiti a Internet e riprova.', until: (t) => `Fino al ${t}, ora locale. `, src: 'Fonte: ', noOff: 'Le allerte ufficiali locali non sono leggibili al momento. Consulta il servizio meteo locale.',
    pop: (n) => `probabilità di pioggia fino al ${n}%`, elder: 'Per i familiari anziani', hour: (h) => `ore ${h}`, next3: 'Prossime ore, ogni 3 ore', late: 'La fonte è in ritardo, i dati possono essere vecchi.', nextAm: 'Prossimo aggiornamento: ore 7 locali', nextPm: 'Prossimo aggiornamento: ore 19 locali', nextMid: 'Prossimo aggiornamento: mezzanotte locale', more: 'Mostra dettagli', less: 'Nascondi dettagli',
    offline: (t) => `Nessuna connessione. Dati del ${t}.`, dead: 'Nessuna connessione. Controlla Internet e riapri la pagina.', hereFail: 'Il meteo della tua posizione non è disponibile ora. Ecco le case di famiglia.', noGeo: 'Questo browser non supporta la posizione.', geoDeny: 'Posizione non autorizzata. Puoi autorizzarla per questo sito nelle impostazioni del telefono.', geoFail: 'Posizione non trovata. Riprova più tardi.',
    shareText: 'Global Weather: il meteo di tutte le case di famiglia in una pagina. Aprila, scorri in fondo e segui i passaggi per aggiungerla al telefono.', copied: 'Link copiato. Incollalo e invialo alla famiglia.', line: 'Sei dentro LINE, da qui non si può installare.', lineGo: 'Apri nel browser',
    pushH: 'Notifiche meteo', pushP: 'Alle 7 il meteo di oggi, alle 19 quello di domani, sempre in ora locale. Per i giorni liberi, solo la sera prima e il primo mattino.', who: 'Quali luoghi', whenH: 'Quando avvisare', am: 'Ore 7', pm: 'Ore 19', al: 'Allerte e tifoni', on: 'Attiva le notifiche', off: 'Disattiva le notifiche',
    iosFirst: 'Prima aggiungi la pagina alla schermata Home con i passaggi qui sotto. Poi aprila dall’icona per attivare le notifiche.', noPush: 'Questo browser non supporta le notifiche. Usa Chrome.', one: 'Scegli almeno un luogo.', pDeny: 'Notifiche non autorizzate. Puoi autorizzarle nelle impostazioni del telefono.', pOk: 'Notifiche attivate. Tra poco arriverà un messaggio di prova.', pFail: 'Attivazione non riuscita. Riprova più tardi.', pOff: 'Notifiche disattivate.', pOffFail: 'Disattivazione non riuscita. Riprova più tardi.', pSave: 'Impostazioni salvate.', pSaveFail: 'Salvataggio non riuscito. Riprova più tardi.',
    instH: 'Aggiungila al telefono come un’app', direct: 'Installa ora', words: 'Se il telefono è in un’altra lingua, cerca:',
    ios: ['Apri questa pagina in Safari. Se l’hai ricevuta su LINE, scegli prima di aprirla nel browser predefinito.', 'Tocca Condividi (quadrato con freccia in alto). Se non lo vedi, tocca prima “⋯”.', 'Scorri in basso e scegli “Aggiungi alla schermata Home”.', 'Tocca “Aggiungi” in alto a destra. L’icona appare nella schermata Home.', 'Per le notifiche, apri l’app da quell’icona e tocca “Attiva le notifiche”.'],
    and: ['Apri questa pagina in Chrome. Se l’hai ricevuta su LINE, scegli prima di aprirla nel browser predefinito.', 'Tocca “⋮” in alto a destra.', 'Scegli “Aggiungi a schermata Home” o “Installa app”.', 'Tocca “Installa”. L’icona appare nella schermata Home.'],
    f1: 'Previsioni e allerte per Taiwan: Central Weather Administration. Altre previsioni: ', f2: ' (CC BY 4.0, dati rielaborati). Osservazioni e allerte Giappone, tifoni: Japan Meteorological Agency, testi rielaborati e tradotti. Osservazioni Italia: ARPA Lombardia. Allerte Italia: MeteoAlarm. Allerte Paesi Bassi: MeteoAlarm / KNMI, osservazioni: ', full: 'Testo completo (in cinese)', f3: 'In caso di emergenza segui sempre le autorità locali.',
  },
};

const ja = {
  tag: 'ja', sp: '', and: '、', wd: '日月火水木金土', names: { tc: '台中の家', kh: '高雄281', tp: '台北99', jp: '東京181', it: 'ミラノ381', nl: 'フローニンゲン', me: '現在地' },
  wx: { S: '晴れ', P: '晴れ時々くもり', C: 'くもり', F: '霧', R: '雨', N: '雪', L: '雷雨', T: '台風' },
  title: { offEve: '休日の予報', eve: '明日の予報', off: '休日の天気', day: '今日の天気' },
  date: (k, w, m, d) => (['今日 ', '明日 ', '明後日 '][k] || '') + `${m}/${d}(${ja.wd[w]})`, near: (k, w) => ['今日', '明日'][k] || `${ja.wd[w]}曜日`,
  range: (a, b) => `${a}〜${b}度`, comma: '、',
  why: { wind: '風がとても強い', snow: '雪の予報', rain: '雨の可能性が高い', maybe: '雨が降るかもしれない', vcold: (n) => `最低${n}度でとても寒い`, cool: (n) => `最低${n}度で肌寒い`, vhot: (n) => `最高${n}度でとても暑い`, warm: (n) => `最高${n}度で暑い` },
  out: [() => 'お出かけ日和です。', (w) => `外出できますが、ご注意ください（${w}）。`, (w) => `長時間の外出は控えめに（${w}）。`],
  go: (a, b, t) => `出かけるなら${a}時〜${b}時、約${t}度です。`, cold: '一日中寒いので、厚手のコートを。', coat: '朝晩は冷えるので、上着を。', hot: '日中は暑いので、水分補給と日焼け対策を。',
  feel: (n) => `風があり、体感は${n}度です。`, muggy: (n) => `蒸し暑く、体感は${n}度です。`, ice: '路面凍結のおそれ。運転も歩行もゆっくりと。',
  eve: (n) => `16時〜21時の降水確率は${n}%。帰り道にご注意ください。`, swing: (n) => `昼夜の差が${n}度あるので、脱ぎ着しやすい服装で。`, tyIn: '台風の影響がある間はなるべく室内で過ごし、外出前に最新の警報を確認してください。',
  um: { bad: '傘よりレインコート', snow: '傘と滑りにくい靴を', yes: '傘が必要', fold: '折りたたみ傘を', no: '傘は不要' },
  hint: { ice: ['凍結に注意', '0度以下まで下がります。早朝は道路や橋が凍るおそれ。小さな歩幅で歩き、運転はゆっくりと。'], snow: ['積雪に注意', '5cm以上の積雪予想。車はなるべく控え、交通情報を確認してください。'], rain: ['大雨に注意', '1日50mmを超えるおそれ。低い土地、川、山には近づかないでください。'], wind: ['強風に注意', '風がとても強くなります。ベランダの物を片付け、自転車や橋の上では注意を。'], cold: ['低温に注意', '10度以下まで下がります。明け方が最も寒く、バイクは手袋を。暖房の消し忘れにも注意。'], heat: ['高温に注意', '36度以上になります。昼前後の長時間の外出は控えてください。'] },
  el: { meds: 'いつもの薬を3日分用意し、通院の予定は電話で変更を。', torch: '懐中電灯を枕元に。停電中は暗い中を歩かないでください。', bed: (n) => `体感は最低${n}度。起きたらまずベッドに座り、上着を着てから立ちましょう。`, hat: '外出時は帽子とマフラーを。運動は昼前後に。', bath: '入浴は夕方までに。ガス給湯器やストーブの使用中は窓を少し開けて換気を。', heat: '昼前後は室内で過ごし、冷房を使い、こまめに水分を。', slip: '足元が滑りやすいので、滑りにくい靴を。', colder: (w, n) => `${ja.wd[w]}曜日は寒くなり、最高でも${n}度。厚手の服の準備を。`, warmer: (w, a, b) => `${ja.wd[w]}曜日は${a}度まで上がりますが、早朝は${b}度。上着はまだ手元に。`, calm: '天気は安定しています。いつも通りに過ごし、外出時は水を持って。', push: 'ご高齢の方：' },
  hello: ['通知をオンにしました', (w) => `${w}の天気を、現地時間に合わせてお届けします。`],
  ui: {
    fix: '気温は近くの観測所の直近3週間の実測で補正しています。2度ほどずれることがあります。',
    est: '推定値', meas: '現在の気温は近くの観測所の実測値です。', model: '現在の気温はモデルによる推定値で、数度ずれることがあります。', last: (d, n) => `近くの観測所の最新の実測：${d}、${n}度。`,
    app: 'Global Weather', sub: '全家天氣台', big: 'A+', gps: '現在地を上に', gpsOn: '現在地が上です', gpsWait: '現在地を確認中…', share: '家族に共有', lang: '言語', wait: '天気を読み込み中…',
    local: (w, h, m) => `現地 ${ja.wd[w]}曜 ${two(h)}:${two(m)}`, here: '、現在地', old: '予報が古くなっています。ネットに接続してからご覧ください。', until: (t) => `現地 ${t} まで。`, src: '出典：', noOff: '現地の公式警報を読み込めません。現地の気象機関でご確認ください。',
    pop: (n) => `降水確率は最大${n}%`, elder: 'ご高齢の家族へ', hour: (h) => `${h}時`, next3: '3時間ごとの予報', late: '予報の更新が遅れています。', nextAm: '次の更新：現地 朝7時', nextPm: '次の更新：現地 夜7時', nextMid: '次の更新：現地 0時', more: '詳しく見る', less: '閉じる',
    offline: (t) => `接続できません。${t} のデータを表示しています。`, dead: '接続できません。ネットを確認して開き直してください。', hereFail: '現在地の天気を読み込めません。家族の家の天気をご覧ください。', noGeo: 'このブラウザは位置情報に対応していません。', geoDeny: '位置情報が許可されていません。スマホの設定で、このサイトに許可してください。', geoFail: '現在地がわかりません。あとでもう一度お試しください。',
    shareText: 'Global Weather：家族みんなの家の天気を1ページで。開いて一番下の手順で、スマホのホーム画面に追加できます。', copied: 'リンクをコピーしました。家族に送ってください。', line: 'LINEの中ではインストールできません。', lineGo: 'ブラウザで開く',
    pushH: '天気の通知', pushP: '朝7時に今日、夜7時に明日の天気を、現地時間でお知らせします。連休は前日の夜と初日の朝だけです。', who: '通知する場所', whenH: '通知するタイミング', am: '朝7時', pm: '夜7時', al: '警報・台風のとき', on: '通知をオンにする', off: '通知をオフにする',
    iosFirst: '下の手順でホーム画面に追加し、そのアイコンから開くと通知をオンにできます。', noPush: 'このブラウザは通知に対応していません。Chromeをお使いください。', one: '場所を1つ以上選んでください。', pDeny: '通知が許可されていません。スマホの設定で許可してください。', pOk: '通知をオンにしました。まもなくテスト通知が届きます。', pFail: '通知をオンにできませんでした。あとでもう一度お試しください。', pOff: '通知をオフにしました。', pOffFail: 'オフにできませんでした。あとでもう一度お試しください。', pSave: '通知の設定を保存しました。', pSaveFail: '保存できませんでした。あとでもう一度お試しください。',
    instH: 'スマホに追加して、アプリのように使う', direct: 'インストール', words: 'スマホがほかの言語の場合は、この名前を探してください：',
    ios: ['Safariでこのページを開きます。LINEで受け取った場合は、先に既定のブラウザで開いてください。', '共有ボタン（四角に上矢印）を押します。見えないときは先に「⋯」を。', '下にスクロールして「ホーム画面に追加」を選びます。', '右上の「追加」を押すと、ホーム画面にアイコンが出ます。', '通知を使うには、そのアイコンから開いて「通知をオンにする」を押します。'],
    and: ['Chromeでこのページを開きます。LINEで受け取った場合は、先に既定のブラウザで開いてください。', '右上の「⋮」を押します。', '「ホーム画面に追加」または「アプリをインストール」を選びます。', '「インストール」を押すと、ホーム画面にアイコンが出ます。'],
    f1: '台湾の予報と警報：中央気象署。その他の予報：', f2: '（CC BY 4.0、加工あり）。日本の観測・警報と台風進路：気象庁の情報を加工。イタリアの観測：ARPA Lombardia、警報：MeteoAlarm。オランダの警報：MeteoAlarm／KNMI、観測：', full: '全文（中国語）', f3: '災害時は必ず現地の公式発表に従ってください。',
  },
};
export const T = { zh, en, it, ja };

// ---- 官方警報與颱風：後端給代碼，這裡換成各語言。中文直接用後端寫好的 ----
const CAT = {
  en: { typhoon: ["typhoon", "Stay indoors, away from the sea, rivers and mountains. Check local government notices for closures."], tyfar: ["typhoon elsewhere in Taiwan", "This place is not in the warning area yet. The track may change, so check every day."], rain: ['heavy rain', 'Avoid low ground and rivers. Leave basements at once if water comes in.'], flood: ['flooding', 'Stay away from rivers, lakes and low ground.'], gale: ['violent wind', 'Stay indoors, away from windows.'], blizzard: ['blizzard', 'Do not go out. Trains may stop.'], wind: ['strong wind', 'Bring in things from the balcony. Take care on bikes and bridges.'], snow: ['heavy snow', 'Trains may be late. Take small, firm steps.'], drift: ['wind and snow', 'Poor visibility. Avoid going out if you can.'], surge: ['storm surge', 'Stay away from the coast and river mouths.'], thunder: ['thunderstorms', 'Go indoors when you hear thunder.'], fog: ['fog', 'Drive slowly with fog lights. Trains and flights may be late.'], cold: ['low temperatures', 'Keep warm. Pipes and roads may freeze.'], ice: ['ice', 'Roads may be icy. Take small, firm steps and drive slowly.'], slide: ['landslides', 'Stay away from slopes and follow local evacuation orders.'], heat: ['high temperatures', 'Avoid long periods outdoors around midday and drink water.'], coast: ['coastal hazards', 'Stay away from the sea.'], fire: ['forest fire risk', 'Light no fires and stay away from woodland.'], ava: ['avalanches', 'Stay out of snowy mountain areas.'] },
  it: { typhoon: ["tifone", "Resta in casa, lontano da mare, fiumi e montagna. Per le chiusure segui gli avvisi locali."], tyfar: ["tifone in altre zone di Taiwan", "Qui l’allerta non è ancora attiva. La traiettoria può cambiare: controlla ogni giorno."], rain: ['pioggia forte', 'Evita zone basse e fiumi. Lascia subito gli scantinati se entra acqua.'], flood: ['alluvione', 'Stai lontano da fiumi, laghi e zone basse.'], gale: ['vento violento', 'Resta in casa, lontano dalle finestre.'], blizzard: ['bufera di neve', 'Non uscire. I treni potrebbero fermarsi.'], wind: ['vento forte', 'Togli gli oggetti dal balcone. Attenzione in bici e sui ponti.'], snow: ['neve abbondante', 'Possibili ritardi dei treni. Cammina a piccoli passi.'], drift: ['vento e neve', 'Scarsa visibilità. Evita di uscire se puoi.'], surge: ['mareggiata', 'Stai lontano dalla costa e dalle foci.'], thunder: ['temporali', 'Quando senti i tuoni, entra in un edificio.'], fog: ['nebbia', 'Guida piano con i fendinebbia. Possibili ritardi di treni e voli.'], cold: ['basse temperature', 'Copriti bene. Tubi e strade possono gelare.'], ice: ['neve o ghiaccio', 'Strade scivolose: guida piano e non partire senza pneumatici invernali.'], slide: ['frane', 'Stai lontano dai pendii e segui gli ordini di evacuazione.'], heat: ['alte temperature', 'Evita le ore centrali all’aperto e bevi molto.'], coast: ['rischio costiero', 'Stai lontano dal mare.'], fire: ['incendi boschivi', 'Non accendere fuochi e stai lontano dai boschi.'], ava: ['valanghe', 'Non andare in montagna con neve.'] },
  ja: { typhoon: ["台風", "室内で過ごし、海、川、山に近づかないでください。休校・休業は自治体の発表を確認してください。"], tyfar: ["台湾の他地域の台風", "ここはまだ警戒区域外です。進路は変わるので毎日確認してください。"], rain: ['大雨', '低い土地や川に近づかず、地下に浸水したらすぐ離れてください。'], flood: ['洪水', '川や湖、低い土地に近づかないでください。'], gale: ['暴風', '室内で、窓から離れて過ごしてください。'], blizzard: ['暴風雪', '外出しないでください。電車が止まるおそれがあります。'], wind: ['強風', 'ベランダの物を片付け、自転車や橋の上では注意を。'], snow: ['大雪', '電車が遅れるおそれ。小さな歩幅で歩いてください。'], drift: ['風雪', '見通しが悪くなります。不要な外出は控えてください。'], surge: ['高潮', '海岸や河口から離れてください。'], thunder: ['雷', '雷鳴が聞こえたらすぐ屋内へ。'], fog: ['濃霧', '運転は速度を落として。電車や飛行機が遅れるおそれ。'], cold: ['低温', '暖かくして、水道管や路面の凍結に注意を。'], ice: ['雪・氷', '路面が凍結します。運転も歩行もゆっくりと。'], slide: ['土砂災害', '斜面から離れ、避難指示に従ってください。'], heat: ['高温', '昼前後の外出を控え、水分補給を。'], coast: ['沿岸災害', '海に近づかないでください。'], fire: ['森林火災', '火を使わず、山林に近づかないでください。'], ava: ['雪崩', '雪山に入らないでください。'] },
};
const LV = { en: { 注意報: 'Advisory', 警報: 'Warning', 危険警報: 'Danger warning', 特別警報: 'Emergency warning' }, it: { 注意報: 'Avviso', 警報: 'Allerta', 危険警報: 'Allerta grave', 特別警報: 'Allerta di emergenza' } };
const COL = { en: ['', 'Yellow warning', 'Orange warning', 'Red warning'], it: ['', 'Allerta gialla', 'Allerta arancione', 'Allerta rossa'], ja: ['', '黄色警報', 'オレンジ警報', '赤色警報'] };
const TY = {
  en: { h: ['', 'Typhoon watch', 'Typhoon approaching', 'Typhoon hitting'], n: (t, d) => `Closest around ${t} local time, about ${d} km from here.`, p: ['', 'The track may change, so check the news once a day.', 'Bring in balcony items, prepare water and a torch, and be home before it gets rough.', 'Do not go out at the peak. Stay away from the sea, rivers and mountains. Check local government notices for closures.'] },
  it: { h: ['', 'Tifone in osservazione', 'Tifone in avvicinamento', 'Tifone in arrivo'], n: (t, d) => `Punto più vicino verso ${t}, ora locale, a circa ${d} km da qui.`, p: ['', 'La traiettoria può cambiare: controlla le notizie ogni giorno.', 'Togli gli oggetti dal balcone, prepara acqua e torcia e rientra prima del peggioramento.', 'Non uscire nel momento peggiore. Stai lontano da mare, fiumi e montagna. Per le chiusure segui gli avvisi locali.'] },
  ja: { h: ['', '台風情報', '台風接近', '台風襲来'], n: (t, d) => `現地 ${t} ごろに最も近づき、中心は約${d}km先の見込みです。`, p: ['', '進路は変わることがあります。1日1回は最新情報を。', 'ベランダを片付け、水と懐中電灯を用意し、荒れる前に帰宅を。', '最も荒れる時間は外出しないでください。海、川、山から離れ、休校・休業は自治体の発表を確認してください。'] },
};
const SRC = { jma: 'Japan Meteorological Agency', ma: 'MeteoAlarm / ', tc: 'Japan Meteorological Agency', cwa: 'Central Weather Administration' };
export function alertText(a, lang) {
  if (a.hint) { const [h, p] = T[lang].hint[a.hint]; return { h, p }; }
  if (lang === 'zh' || !a.s) return a;
  const src = lang === 'ja' && a.s !== 'ma' ? (a.s === 'cwa' ? '台湾中央気象署' : '気象庁') : SRC[a.s] + (a.s === 'ma' ? a.by || 'Aeronautica Militare' : '');
  if (a.s === 'tc') { const y = TY[lang], d = new Date(a.near), D = d.getUTCDate(), M = d.getUTCMonth() + 1; return { src, h: y.h[a.lv] + (a.name ? ` (${a.name})` : ''), p: y.n(`${lang === 'ja' ? `${M}/${D}` : lang === 'it' ? `${D}/${M}` : `${D} ${EM[M - 1]}`} ${two(d.getUTCHours())}:00`, a.km) + T[lang].sp + y.p[a.lv] }; }
  const c = CAT[lang][a.cat]; if (!c) return { ...a, src };
  if (a.s === 'cwa' && !a.g) return { src, h: lang === 'ja' ? `${c[0]} 警報` : `${LV[lang].警報}: ${c[0]}`, p: c[1] };
  if (a.s === 'ma' || a.s === 'cwa') return { src, h: lang === 'ja' ? `${c[0]} ${COL.ja[a.lv]}` : `${COL[lang][a.lv]}: ${c[0]}`, p: c[1] };
  return { src, h: lang === 'ja' ? a.ja : `${LV[lang][a.g] || LV[lang].警報}: ${c[0]}`, p: c[1] };
}
