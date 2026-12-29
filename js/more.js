/* 찾기, 이번 주 정리, 설정, 백업, 시작 */
A.search = () => { sheet('찾기', '<input class="in" id="srI" type="search" placeholder="일정, 할 일, 메모, 쓴 돈" autocomplete="off"><div id="srO"></div>'); const i = $('#srI'); i.oninput = () => { $('#srO').innerHTML = find(i.value.trim().toLowerCase()); }; setTimeout(() => i.focus(), 60); };
function find(q) {
  if (!q) return ''; const has = s => String(s || '').toLowerCase().includes(q), mk = s => { s = String(s || ''); const i = s.toLowerCase().indexOf(q); return i < 0 ? esc(s.slice(0, 60)) : (i > 20 ? '…' : '') + esc(s.slice(Math.max(0, i - 20), i)) + '<mark>' + esc(s.slice(i, i + q.length)) + '</mark>' + esc(s.slice(i + q.length, i + 50)); };
  const row = (a, v, t, s, am) => '<button class="row rk" data-a="' + a + '" data-v="' + esc(v) + '"><span class="rb"><b>' + t + '</b><small>' + s + '</small></span>' + (am ? '<span class="am">' + am + '</span>' : '') + '</button>', out = [];
  const add = (n, L) => { if (L.length) out.push('<h3>' + n + '<span>' + L.length + '</span></h3><div class="list">' + L.slice(0, 20).join('') + '</div>'); };
  add('일정', K.events.filter(e => has(e.t) || has(e.p)).map(e => row('sgo', 'day/' + (nextOcc(e) || e.d), mk(e.t), dayName(nextOcc(e) || e.d) + (e.r ? ' · ' + rptText(e) : ''))));
  add('할 일', Object.keys(K.todos).sort().reverse().flatMap(k => K.todos[k].filter(x => has(x.t)).map(x => row('sgo', 'day/' + k, mk(x.t), dayName(k) + (x.d ? ' · 완료' : '')))));
  add('메모', K.memos.filter(m => has(m.t) || has(m.b)).map(m => row('sgo', 'memo/' + m.id, mk(has(m.t) ? m.t : m.b.replace(/\n/g, ' ')), dayName(key(new Date(m.u))))));
  const sp = B.spend.filter(x => has(x.memo) || has(x.cat)).sort((a, b) => b.date.localeCompare(a.date)); add('쓴 돈 ' + won(sum(sp, x => x.amt)), sp.map(x => row('sgo', 'spend/' + x.id, mk(x.memo || x.cat), dayName(x.date) + ' · ' + esc(x.cat), won(x.amt))));
  add('습관', O.habits.filter(h => has(h.name)).map(h => row('sgo', 'habit/' + h.id, mk(h.name), streak(h) + '일째')));
  return out.join('') || '<p class="nil">찾는 것이 없어요</p>';
}
A.sgo = v => { const [k, id] = v.split('/'); closeSheet(); if (k === 'day') { pick = id; ym = id.slice(0, 7); go('plan', 'cal'); } if (k === 'memo') { go('plan', 'memo'); A.memo(id); } if (k === 'spend') { ym = B.spend.find(x => String(x.id) === id).date.slice(0, 7); mf = ''; go('money', 'book'); A.spend(id); } if (k === 'habit') { go('habit', 'board'); A.hopen(id); } };

/* 이번 주 정리 */
let wkOff = 0;
function week(n, days) {   /* 이번 주를 지난주와 견줄 때는 같은 요일까지만 센다 */
  const mon = addD(TD(), -((dt(TD()).getDay() + 6) % 7) + n * 7), ds = range(days || 7, i => addD(mon, i)), past = ds.filter(d => d <= TD()), hs = past.map(dayRate), td = ds.flatMap(todosOn), nt = X.nights.filter(x => ds.includes(x.d)), by = {}; B.spend.filter(x => ds.includes(x.date)).forEach(x => by[x.cat] = (by[x.cat] || 0) + x.amt);
  const best = O.habits.filter(h => !h.off).map(h => ({ h, n: past.filter(d => isDone(h, d)).length })).sort((a, b) => b.n - a.n)[0];
  return { ds, habit: past.length && O.habits.length ? Math.round(sum(hs, x => x) / past.length * 100) : 0, rates: ds.map(d => d > TD() ? 0 : dayRate(d)), best: best && best.n ? best : null, todo: td.filter(x => x.d).length, todoAll: td.length, focus: sum(O.sessions.filter(s => ds.includes(s.d)), s => s.m), fd: ds.map(d => sum(O.sessions.filter(s => s.d === d), s => s.m)), spend: sum(Object.values(by), x => x), sd: ds.map(d => sum(B.spend.filter(x => x.date === d), x => x.amt)), cat: Object.keys(by).sort((a, b) => by[b] - by[a])[0], sleep: nt.length ? sum(nt, sleepMin) / nt.length : 0, ev: ds.reduce((n, d) => n + eventsOn(d).length, 0) };
}
A.review = () => { wkOff = 0; drawWeek(); }; A.wk = v => { wkOff = Math.min(0, wkOff + +v); drawWeek(); };
function drawWeek() {
  const w = week(wkOff), p = week(wkOff - 1, wkOff ? 7 : (dt(TD()).getDay() + 6) % 7 + 1), L = '월화수목금토일', di = (a, b, f, inv) => !b ? '' : '<small class="' + ((a - b) * (inv ? -1 : 1) >= 0 ? 'ok' : 'bad') + '">' + (a >= b ? '+' : '−') + f(Math.abs(a - b)) + '</small>', mb = (v, c) => '<div class="mini">' + v.map((x, i) => '<i style="height:' + Math.max(3, x / Math.max(1e-9, ...v) * 100) + '%;' + (c ? 'background:' + c : '') + '" title="' + L[i] + '"></i>').join('') + '</div>';
  sheet(wkOff ? md(w.ds[0]) + '부터 ' + md(w.ds[6]) : '이번 주', '<div class="wkg"><div>' + mb(w.rates) + '<span>습관</span><b>' + w.habit + '%</b>' + di(w.habit, p.habit, x => x + '%p') + '</div><div>' + mb(w.fd) + '<span>집중</span><b>' + dur(w.focus) + '</b>' + di(w.focus, p.focus, dur) + '</div><div>' + mb(w.sd) + '<span>쓴 돈</span><b>' + won(w.spend) + '</b>' + di(w.spend, p.spend, won, 1) + '</div><div><span>잠</span><b>' + (w.sleep ? dur(w.sleep) : '–') + '</b>' + di(w.sleep, w.sleep && p.sleep, dur) + '</div></div><div class="list">' + [['끝낸 할 일', w.todo + ' / ' + w.todoAll], w.best && ['가장 잘 지킨 습관', esc(w.best.h.emoji + ' ' + w.best.h.name) + ' ' + w.best.n + '번'], w.cat && ['가장 많이 쓴 곳', esc(w.cat)], ['일정', w.ev + '개']].filter(Boolean).map(r => '<div class="row"><span class="rb"><b>' + r[0] + '</b></span><span class="am">' + r[1] + '</span></div>').join('') + '</div><div class="btns"><button class="btn" data-a="wk" data-v="-1">지난주</button>' + (wkOff ? '<button class="btn" data-a="wk" data-v="1">다음 주</button>' : '') + '<button class="btn pri" data-a="wkimg">그림으로 받기</button></div>');
}
A.wkimg = async () => {
  const w = week(wkOff), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 1080; c.height = 1350; const F0 = (s, b) => g.font = (b || 700) + ' ' + s + 'px "SUIT Variable","Apple SD Gothic Neo","Malgun Gothic",sans-serif', T0 = (t, x, y, s, col, b, al) => { F0(s, b); g.fillStyle = col; g.textAlign = al || 'left'; g.fillText(t, x, y); };
  g.fillStyle = '#12151B'; g.fillRect(0, 0, 1080, 1350); g.lineWidth = 3; g.strokeStyle = '#2A303B'; [250, 340].forEach(r => { g.beginPath(); g.arc(540, 520, r, 0, 7); g.stroke(); });
  g.lineCap = 'round'; g.lineWidth = 26; w.rates.forEach((r, i) => { const a = -Math.PI / 2 + i / 7 * Math.PI * 2 + .06, b = a + Math.PI * 2 / 7 - .12; g.strokeStyle = '#2A303B'; g.beginPath(); g.arc(540, 520, 295, a, b); g.stroke(); if (r) { g.strokeStyle = '#FF7A3D'; g.beginPath(); g.arc(540, 520, 295, a, a + (b - a) * r); g.stroke(); } T0('월화수목금토일'[i], 540 + 375 * Math.cos((a + b) / 2), 532 + 375 * Math.sin((a + b) / 2), 30, '#98A2B3', 700, 'center'); });
  T0(md(w.ds[0]) + ' – ' + md(w.ds[6]), 80, 110, 40, '#F2F4F7', 800); T0('습관', 540, 480, 34, '#98A2B3', 600, 'center'); T0(w.habit + '%', 540, 590, 120, '#FFFFFF', 800, 'center');
  [['집중', dur(w.focus)], ['끝낸 할 일', w.todo + '개'], ['잠', w.sleep ? dur(w.sleep) : '–'], [w.best ? '제일 잘 지킨 습관' : '일정', w.best ? w.best.h.name : w.ev + '개']].forEach(([n, v], i) => { const x = 80 + (i % 2) * 480, y = 1040 + Math.floor(i / 2) * 150; T0(n, x, y, 30, '#98A2B3', 600); T0(v, x, y + 62, 52, '#F2F4F7', 800); });
  c.toBlob(b => giveFile('이번 주.png', b, '그림으로 받았어요'), 'image/png');
};

/* 설정과 백업 */
const mq0 = matchMedia('(prefers-color-scheme: dark)'), themeNow = () => ls.get('orbitone.theme') || 'system';
function applyTheme() { const t = themeNow(), dark = t === 'dark' || t === 'system' && mq0.matches; document.documentElement.dataset.theme = dark ? 'dark' : 'light'; $('meta[name=theme-color]').content = dark ? '#12151B' : '#F3F4F6'; }
if (mq0.addEventListener) mq0.addEventListener('change', applyTheme);
const size = () => { let n = 0; Object.values(STORE).forEach(k => n += ls.get(k).length); return n; };
A.settings = () => { const at = +ls.get('orbitone.backup') || 0, days = at ? Math.floor((Date.now() - at) / DAY) : -1, nt = 'Notification' in window ? Notification.permission : '';
  sheet('설정', '<h3>화면</h3>' + seg('theme', [['system', '기기 설정'], ['light', '밝게'], ['dark', '어둡게']], themeNow()) + (nt ? '<h3>알림</h3>' + (nt === 'granted' ? '<p class="hint l">켜져 있어요. 앱을 다른 화면 뒤에 둔 동안 집중과 타이머가 끝나면 알려요.</p>' : nt === 'denied' ? '<p class="hint l">기기 설정에서 꺼져 있어요</p>' : '<button class="btn wide" data-a="noti">알림 켜기</button>') : '') +
    '<h3>백업<span>' + (days < 0 ? '아직 안 했어요' : days ? days + '일 전' : '오늘 했어요') + '</span></h3><div class="btns"><button class="btn" data-a="restore">불러오기</button><button class="btn pri" data-a="backup">백업 파일 받기</button></div><p class="hint l">기록은 이 기기에만 있어요. 휴대폰을 바꾸기 전에 꼭 받아 두세요.</p><button class="lk in1" data-a="paste">글로 된 백업 붙여넣기</button><input type="file" id="bkF" accept=".json,application/json,text/plain" hidden><h3>기록</h3><button class="btn bad wide" data-a="wipe">모두 지우기</button><p class="hint">ORBIT ONE 2.0 · ' + Math.max(1, Math.round(size() / 1024)) + 'KB</p>'); };
PICK.theme = v => { ls.set('orbitone.theme', v); applyTheme(); };
A.noti = () => Notification.requestPermission().then(() => A.settings());
A.backup = () => { mirror(); const data = {}; Object.keys(STORE).forEach(n => data[n] = JSON.stringify(val(n))); giveFile('orbit-one-backup-' + TD().replace(/-/g, '') + '.json', new Blob([JSON.stringify({ format: 'orbit-one-backup', schemaVersion: 1, exportedAt: new Date().toISOString(), app: 'ORBIT ONE', data }, null, 2)], { type: 'application/json' }), '백업 파일을 받았어요').then(() => { ls.set('orbitone.backup', String(Date.now())); if ($('#sheet').classList.contains('on')) A.settings(); }); };
A.restore = () => $('#bkF').click();
document.addEventListener('change', e => { if (e.target.id !== 'bkF' || !e.target.files[0]) return; const r = new FileReader(); r.onload = () => readBackup(r.result); r.readAsText(e.target.files[0]); });
A.paste = () => sheet('백업 붙여넣기', '<form data-f="paste"><textarea class="in ta" id="bkT" placeholder="{ … }"></textarea><button class="btn pri wide">불러오기</button></form>'); F.paste = () => readBackup($('#bkT').value);
/* 통합 백업, 그리고 예전에 앱마다 따로 받던 백업까지 */
function readBackup(txt) {
  const o = parse(txt, null), put = {}; if (!o) return toast('읽을 수 없는 백업이에요');
  if (o.format === 'orbit-one-backup' && o.data) Object.keys(STORE).forEach(n => { const v = typeof o.data[n] === 'string' ? parse(o.data[n], null) : null; if (v) put[n] = v; });
  else if (Array.isArray(o.habits)) put.orbit = o; else if (Array.isArray(o.memos) && o.todos) put.pocket = o; else if (Array.isArray(o.fixed) && Array.isArray(o.spend)) put.budget = o; else if (Array.isArray(o.people) && Array.isArray(o.items)) put.split = o;
  const ns = Object.keys(put); if (!ns.length) return toast('ORBIT ONE 백업이 아니에요');
  const c = [put.orbit && '습관 ' + arr(put.orbit.habits).length, put.pocket && '메모 ' + arr(put.pocket.memos).length, put.budget && '지출 ' + arr(put.budget.spend).length, put.pocket && arr(put.pocket.events).length && '일정 ' + put.pocket.events.length, put.split && '더치페이 ' + arr(put.split.items).length].filter(Boolean).join(' · ');
  sheet('불러올까요?', '<p class="big2">' + c + '</p><p class="hint l">지금 있는 ' + (ns.length > 2 ? '기록' : { orbit: '습관', pocket: '일정과 메모', budget: '가계부', split: '더치페이' }[ns[0]] + ' 기록') + '이 백업 내용으로 바뀌어요.</p><div class="btns"><button class="btn" data-close>그만두기</button><button class="btn pri" data-a="doRestore">바꾸기</button></div>');
  A.doRestore = () => { closeSheet(); withUndo(ns, () => ns.forEach(n => VAR[n](FIX[n](put[n]))), '불러왔어요'); };
}
A.wipe = () => sheet('모두 지울까요?', '<p class="hint l">습관, 일정, 메모, 가계부, 수면 기록이 다 지워져요. 백업 파일이 없으면 되돌릴 수 없어요.</p><div class="btns"><button class="btn" data-a="backup">먼저 백업</button><button class="btn bad" data-a="wipe2">모두 지우기</button></div>');
A.wipe2 = () => { closeSheet(); withUndo(Object.keys(STORE), () => Object.keys(STORE).forEach(n => VAR[n](FIX[n]({ userHabitMigrationDone: true }))), '모두 지웠어요'); };

/* 시작 */
function start() {
  applyTheme(); loadAll(); if (!P().total) pSet('focus'); if (!P().run && P().mode !== 'break' && P().left === P().total) pSet('focus');
  $('#nav').innerHTML = '<div class="logo"><i></i>ORBIT ONE</div>' + TABS.map(([k, n]) => '<button data-tab="' + k + '">' + ic(I[k]) + '<span>' + n + '</span></button>').join('');
  $('#fab').innerHTML = ic(I.plus);
  let to = decodeURIComponent((location.hash || '').replace(/^#\/?/, '')) || ls.get('orbitone.last') || 'today'; to = OLD[to] || to; const [t, s] = to.split('/'), q = new URLSearchParams(location.search);
  go(TABS.some(x => x[0] === t) ? t : 'today', s, true); if (location.hash || location.search) history.replaceState(history.state, '', location.pathname);
  navSync = backNav(() => ($('#sheet').classList.contains('on') ? 1 : 0) + (R.page ? 1 : 0) + (R.tab !== 'today' ? 1 : 0), () => { if ($('#sheet').classList.contains('on')) closeSheet(); else if (R.page) closePage(); else go('today'); });
  if (['add', 'text', 'title'].some(k => q.get(k) !== null)) { A.quick(); const v = q.get('add') || q.get('text') || q.get('title') || ''; if (v) { $('#qIn').value = v; qPaint(); } }
  window.addEventListener('hashchange', () => { let h = decodeURIComponent(location.hash.replace(/^#\/?/, '')); if (!h) return; h = OLD[h] || h; const [a, b] = h.split('/'); if (TABS.some(x => x[0] === a)) go(a, b); });
  dueFixed().filter(o => o.left <= 0).forEach(o => { try { if ('Notification' in window && Notification.permission === 'granted' && ls.get('orbitone.noti') !== TD()) new Notification('고정지출', { body: o.x.name + ' ' + leftTx(o.left) + ' · ' + won(o.x.amt), icon: './icon-192.png' }); } catch (e) { } }); ls.set('orbitone.noti', TD());
  mirror(); if (navigator.storage && navigator.storage.persist && O.habits.length + B.spend.length + K.memos.length > 5) navigator.storage.persist().catch(() => { });
}
document.addEventListener('keydown', e => {
  const ty = /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || ''); if (e.key === 'Escape') { if ($('#sheet').classList.contains('on')) closeSheet(); else if (R.page) closePage(); return; }
  if (ty || e.metaKey || e.ctrlKey || e.altKey || $('#sheet').classList.contains('on')) return; if (e.key === 'n') { e.preventDefault(); A.quick(); } if (e.key === '/') { e.preventDefault(); A.search(); } const i = '12345'.indexOf(e.key); if (i >= 0) go(TABS[i][0]);
});
['gesturestart', 'dblclick'].forEach(t => document.addEventListener(t, e => { if (!e.target.closest('input,textarea')) e.preventDefault(); }, { passive: false }));
start();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(() => { });
