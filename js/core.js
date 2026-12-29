/* ORBIT ONE — 기본 도구, 저장, 화면 전환 */
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const nf = n => Math.round(Number(n) || 0).toLocaleString('ko-KR'), won = n => nf(n) + '원';
const DAY = 864e5, WD = '일월화수목금토';
const key = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const dt = k => new Date(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8, 10));
const addD = (k, n) => { const d = dt(k); d.setDate(d.getDate() + n); return key(d); };
const TD = () => key(new Date());
const gap = (a, b) => Math.round((dt(b) - dt(a)) / DAY);
const hm = t => { const d = new Date(t); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
const md = k => +k.slice(5, 7) + '월 ' + +k.slice(8, 10) + '일';
const mdw = k => md(k) + ' ' + WD[dt(k).getDay()];
const dayName = k => ({ '-1': '어제', 0: '오늘', 1: '내일', 2: '모레' }[gap(TD(), k)] || mdw(k));
const mins = s => +s.slice(0, 2) * 60 + +s.slice(3, 5), m2hm = m => pad(Math.floor(((m % 1440) + 1440) % 1440 / 60)) + ':' + pad(((m % 60) + 60) % 60);
const ko = s => { const h = +s.slice(0, 2), m = +s.slice(3, 5); return (h < 12 ? '오전 ' : '오후 ') + (h % 12 || 12) + '시' + (m ? ' ' + m + '분' : ''); };
const dur = m => { m = Math.round(m); const h = Math.floor(m / 60); return h ? h + '시간' + (m % 60 ? ' ' + m % 60 + '분' : '') : m + '분'; };
const clock = s => { s = Math.max(0, Math.ceil(s)); const h = Math.floor(s / 3600); return (h ? h + ':' + pad(Math.floor(s % 3600 / 60)) : pad(Math.floor(s / 60))) + ':' + pad(s % 60); };
const uid = () => Date.now() + Math.floor(Math.random() * 1000);
const sum = (a, f) => a.reduce((n, x) => n + (+f(x) || 0), 0);
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const ic = p => '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>';
const I = {
  today: '<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="2.200" class="f"/><circle cx="18.200" cy="6.200" r="2.100" class="f"/>',
  habit: '<path d="M4 12.500l5 5L20 6.500"/>', plan: '<rect x="4" y="5.500" width="16" height="14.500" rx="3"/><path d="M4 10h16M8.500 3.500v4M15.500 3.500v4"/>',
  money: '<path d="M4 8.500A2.500 2.500 0 0 1 6.500 6H18v3.500M4 8.500V17a2.500 2.500 0 0 0 2.500 2.500H20v-10H6.500"/><circle cx="16" cy="14.500" r="1.200" class="f"/>',
  time: '<circle cx="12" cy="13" r="7.500"/><path d="M12 9v4.200l2.600 1.800M9.500 3h5"/>', search: '<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>',
  gear: '<path d="M4 7h9M17.500 7H20M4 17h2.500M11 17h9"/><circle cx="15.200" cy="7" r="2.300"/><circle cx="8.800" cy="17" r="2.300"/>',
  chart: '<path d="M5 19.500V12M12 19.500V5M19 19.500V9"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  back: '<path d="M14.500 5L8 12l6.500 7"/>', next: '<path d="M9.500 5L16 12l-6.500 7"/>', bin: '<path d="M4.500 7h15M10 11v6M14 11v6M6.500 7l1 12.500h9l1-12.500M9 7V4h6v3"/>', pen: '<path d="M4.500 19.500l4-1L19 8a2.100 2.100 0 0 0-3-3L5.500 15.500z"/>',
  more: '<circle cx="5.500" cy="12" r="1.500" class="f"/><circle cx="12" cy="12" r="1.500" class="f"/><circle cx="18.500" cy="12" r="1.500" class="f"/>', play: '<path d="M8 5.500v13l10.500-6.500z" class="f"/>', pause: '<path d="M8.500 5.500v13M15.500 5.500v13" stroke-width="3"/>',
  reset: '<path d="M5 12a7 7 0 1 0 2.200-5.100M5 4.500v4h4"/>', share: '<path d="M12 14.500V4M8 7.500L12 4l4 3.500M5.500 12.500V19a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-6.500"/>', copy: '<rect x="8.500" y="8.500" width="11" height="11" rx="2.500"/><path d="M15.500 5.500a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2"/>',
  pin: '<path d="M9 4h6l-1 6 3 3.500H7L10 10zM12 13.500V20"/>', moon: '<path d="M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z"/>', sound: '<path d="M5 10v4h3l4 3.500v-11L8 10zM15.500 9.500a3.500 3.500 0 0 1 0 5M18 7a7 7 0 0 1 0 10"/>', bolt: '<path d="M12.500 3.500L6 13.500h5l-.5 7 6.500-10h-5z"/>'
};

/* ── 저장 ── 다섯 앱이 쓰던 열쇠를 그대로 쓴다. 새로 생긴 것 가운데 옛 앱이 지울 수 있는 것은 plus에 둔다 */
const STORE = { orbit: 'orbit.v1', pocket: 'pocketday.v1', budget: 'budget-v1', split: 'splitpay.v2', sleep: 'sleepwave.v1', plus: 'orbit.plus.v1' };
const ONE = 'orbitone.v1';
const ls = { get(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }, set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } } };
const parse = (t, d) => { try { const v = JSON.parse(t); return v && typeof v === 'object' ? v : d; } catch (e) { return d; } };
const arr = v => Array.isArray(v) ? v : [], obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
let O, K, B, D, Z, X;
const FIX = {
  orbit(o) {
    o.habits = arr(o.habits).filter(h => h && h.id && h.name); o.log = arr(o.log); o.sessions = arr(o.sessions); o.settings = Object.assign({ focus: 25, break: 5 }, obj(o.settings));
    if (!o.userHabitMigrationDone) { const auto = { h1: '물 2L 마시기', h2: '코딩 1시간', h3: '운동' }; o.habits = o.habits.filter(h => !(auto[h.id] === h.name && !Object.keys(obj(h.log)).length)); o.userHabitMigrationDone = true; }
    o.habits.forEach(h => { h.log = obj(h.log); if (h.type !== 'count') h.type = 'check'; h.goal = Math.max(0, Math.round(+h.goal || 0)); h.step = Math.max(1, Math.round(+h.step || 1)); h.unit = String(h.unit || '').slice(0, 6); h.color = h.color || '#7cf5c4'; h.emoji = h.emoji || '✓'; h.days = arr(h.days); });
    o.v = 2; return o;
  },
  pocket(o) { o.memos = arr(o.memos).filter(m => m && m.id); o.todos = obj(o.todos); Object.keys(o.todos).forEach(k => { if (!arr(o.todos[k]).length) delete o.todos[k]; }); o.events = arr(o.events).filter(e => e && e.id && e.d); return o; },
  budget(o) { o.fixed = arr(o.fixed); o.paid = obj(o.paid); o.spend = arr(o.spend).filter(x => x && x.date); o.income = arr(o.income).filter(x => x && x.date); o.budget = +o.budget || 0; o.notifyDays = o.notifyDays == null ? 3 : Math.max(0, +o.notifyDays || 0); o.cats = arr(o.cats); o.catBudget = obj(o.catBudget); return o; },
  split(o) { o.people = arr(o.people).filter(p => p && p.id && p.name); o.items = arr(o.items).filter(i => i && i.id); o.seq = o.seq || 1; return o; },
  sleep(o) { return Object.assign({ mode: 'now', wake: '07:00', offset: 0, nap: 20, napEnd: 0 }, o); },
  plus(o) { o.nights = arr(o.nights).filter(n => n && n.d && n.b && n.w); o.trips = arr(o.trips); o.trip = o.trip || ''; o.goalSleep = o.goalSleep || 450; o.pomo = obj(o.pomo); o.timer = obj(o.timer); o.sw = Object.assign({ t: 0, s0: 0, run: false, laps: [] }, obj(o.sw)); o.pins = arr(o.pins); return o; }
};
const VAR = { orbit: v => O = v, pocket: v => K = v, budget: v => B = v, split: v => D = v, sleep: v => Z = v, plus: v => X = v };
function loadAll() {
  const one = obj(parse(ls.get(ONE), {}).data);   /* 옛 앱이 한데 모아 두던 사본. 원본이 없을 때만 쓴다 */
  Object.keys(STORE).forEach(n => VAR[n](FIX[n](obj(parse(ls.get(STORE[n]) || (typeof one[n] === 'string' ? one[n] : ''), {})))));
}
const val = n => ({ orbit: O, pocket: K, budget: B, split: D, sleep: Z, plus: X }[n]);
let mirrorT = 0, full = false;
function save(...names) {
  names.forEach(n => { if (!ls.set(STORE[n], JSON.stringify(val(n))) && !full) { full = true; toast('저장 공간이 가득 찼어요. 백업한 뒤 오래된 기록을 지워 주세요'); } });
  ls.set('orbitone.changed', String(Date.now())); clearTimeout(mirrorT); mirrorT = setTimeout(mirror, 700);
}
function mirror() { const data = {}; Object.keys(STORE).forEach(n => { const v = ls.get(STORE[n]); if (v) data[n] = v; }); ls.set(ONE, JSON.stringify({ v: 1, migrated: true, updatedAt: Date.now(), data })); }
document.addEventListener('visibilitychange', () => { if (document.hidden) mirror(); else { tickDay(); render(); } });
window.addEventListener('storage', e => { if (Object.values(STORE).includes(e.key) && !layer()) { loadAll(); render(); } });

/* ── 알림 줄 ── */
let toastT = 0;
function toast(m, undo) {
  const t = $('#toast'); t.innerHTML = '<span>' + esc(m) + '</span>' + (undo ? '<button type="button">되돌리기</button>' : ''); t.classList.add('on'); clearTimeout(toastT);
  if (undo) t.lastChild.onclick = () => { t.classList.remove('on'); undo(); };
  toastT = setTimeout(() => t.classList.remove('on'), undo ? 5000 : 2200);
}
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) { } };
/* 지우기는 묻지 않고 바로 하되 되돌릴 수 있게 */
function withUndo(names, fn, msg) { const snap = names.map(n => [n, JSON.stringify(val(n))]); fn(); save(...names); render(); toast(msg, () => { snap.forEach(([n, v]) => VAR[n](FIX[n](JSON.parse(v)))); save(...names); render(); }); }

/* ── 화면 ── */
const TABS = [['today', '오늘'], ['habit', '습관'], ['plan', '일정'], ['money', '돈'], ['time', '시간']];
const SUBS = { habit: [['board', '오늘'], ['stats', '통계']], plan: [['cal', '달력'], ['memo', '메모'], ['dday', '디데이']], money: [['book', '가계부'], ['fixed', '고정지출'], ['split', '더치페이']], time: [['focus', '집중'], ['timer', '타이머'], ['sw', '스톱워치'], ['sleep', '수면']] };
const OLD = { orbit: 'today', pocket: 'plan', budget: 'money', split: 'money/split', sleep: 'time/sleep' };
const V = {}, A = {}, R = { tab: 'today', sub: { habit: 'board', plan: 'cal', money: 'book', time: 'focus' }, page: null };
let ym = TD().slice(0, 7), pick = TD(), today = TD();
function tickDay() { if (today === TD()) return; if (pick === today) pick = TD(); if (ym === today.slice(0, 7)) ym = TD().slice(0, 7); today = TD(); }
function render() {
  const p = R.page, v = $('#view'), top = v.dataset.k === viewKey() ? v.scrollTop : 0; v.dataset.k = viewKey();
  document.body.dataset.tab = R.tab; document.body.classList.toggle('paged', !!p);
  $$('#nav [data-tab]').forEach(b => b.setAttribute('aria-current', b.dataset.tab === R.tab ? 'page' : 'false'));
  $('#top').innerHTML = p ? '<button class="ib" data-a="back" aria-label="뒤로">' + ic(I.back) + '</button><h1>' + esc(p.title()) + '</h1><span class="sp"></span>' + (p.tools ? p.tools() : '')
    : '<h1>' + (R.tab === 'today' ? mdw(TD()) + '요일' : TABS.find(t => t[0] === R.tab)[1]) + '</h1><span class="sp"></span><button class="ib" data-a="review" aria-label="이번 주 정리">' + ic(I.chart) + '</button><button class="ib" data-a="search" aria-label="찾기">' + ic(I.search) + '</button><button class="ib" data-a="settings" aria-label="설정">' + ic(I.gear) + '</button>';
  $('#subs').innerHTML = !p && SUBS[R.tab] ? SUBS[R.tab].map(([k, n]) => '<button role="tab" data-sub="' + k + '" aria-selected="' + (R.sub[R.tab] === k) + '">' + n + '</button>').join('') : '';
  $('#subs').hidden = p || !SUBS[R.tab];
  v.className = 'view v-' + (p ? 'page ' + p.cls : R.tab + (SUBS[R.tab] ? ' s-' + R.sub[R.tab] : ''));
  v.innerHTML = p ? p.html() : (V[R.tab + '_' + R.sub[R.tab]] || V[R.tab])();
  v.scrollTop = top; $$('.grassw').forEach(g => g.scrollLeft = 9999); if (p && p.after) p.after(); tick();
}
const viewKey = () => R.page ? 'p' + R.page.id : R.tab + (R.sub[R.tab] || '');
function go(tab, sub, quiet) {
  R.page = null; R.tab = tab; if (sub && R.sub[tab]) R.sub[tab] = sub; render(); if (!quiet) $('#view').scrollTop = 0;
  ls.set('orbitone.last', tab + (R.sub[tab] ? '/' + R.sub[tab] : ''));
}
function openPage(p) { R.page = p; render(); $('#view').scrollTop = 0; navSync(); }
function closePage() { const p = R.page; R.page = null; if (p && p.leave) p.leave(); render(); }

/* ── 아래에서 올라오는 창 ── */
let sheetEnd = null;
function sheet(title, html, end) { sheetEnd = end || null; $('#shT').textContent = title; $('#shB').innerHTML = html; $('#sheet').classList.add('on'); $('#shP').scrollTop = 0; document.body.classList.add('lock'); setTimeout(() => navSync(), 0); }
function closeSheet() { const s = $('#sheet'); if (!s.classList.contains('on')) return; if (s.contains(document.activeElement)) document.activeElement.blur(); s.classList.remove('on'); document.body.classList.remove('lock'); const f = sheetEnd; sheetEnd = null; if (f) f(); }
const layer = () => $('#sheet').classList.contains('on') || (R.page && R.page.busy);

/* 휴대폰 뒤로 가기: 열린 창 → 안쪽 화면 → 오늘 → 앱 밖. 다른 화면 안에 끼워 열렸을 때는 바깥에 맡긴다 */
function backNav(depth, closeTop) {
  if (window.top !== window) return () => { };
  const lv = s => (s && s.bn) | 0; let n = lv(history.state), wait = 0;
  function sync() { if (wait) return; const d = depth(); if (d > n) { while (n < d) history.pushState({ bn: ++n }, ''); } else if (d < n) { const k = n - d; n = d; wait = setTimeout(() => { wait = 0; sync(); }, 700); history.go(-k); } }
  window.addEventListener('popstate', e => { n = lv(e.state); if (wait) { clearTimeout(wait); wait = 0; sync(); return; } let g = 0; while (depth() > n && g++ < 8) closeTop(); sync(); });
  const later = () => { setTimeout(sync, 0); setTimeout(sync, 90); };
  ['click', 'keyup', 'change', 'submit'].forEach(t => document.addEventListener(t, later, true)); later(); return sync;
}
let navSync = () => { };

/* ── 누름 ── data-a="이름" 하나로 모은다 */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-a],[data-tab],[data-sub],[data-close]'); if (!t || t.disabled) return; const d = t.dataset;
  if (d.close !== undefined) return closeSheet();
  if (d.tab) { if (R.tab === d.tab && !R.page) $('#view').scrollTo({ top: 0, behavior: 'smooth' }); else go(d.tab); return; }
  if (d.sub) return go(R.tab, d.sub);
  if (A[d.a]) A[d.a](d.v, t, e);
});
document.addEventListener('submit', e => { e.preventDefault(); const f = e.target.dataset.f; if (F[f]) F[f](e.target); });
const F = {};
A.back = () => closePage(); A.go = v => go(...v.split('/')); A.closego = v => { closeSheet(); go(...v.split('/')); };
/* 고르는 단추 묶음: 창 안에서 하나 또는 여럿 */
const seg = (name, list, cur, cls) => '<div class="pick ' + (cls || '') + '" data-pick="' + name + '">' + list.map(([v, n, st]) => '<button type="button" data-a="pick" data-v="' + esc(v) + '" aria-pressed="' + (Array.isArray(cur) ? cur.map(String).includes(String(v)) : String(cur) === String(v)) + '"' + (st ? ' style="' + st + '"' : '') + '>' + n + '</button>').join('') + '</div>';
A.pick = (v, t) => { const g = t.parentNode, many = g.dataset.many !== undefined || g.classList.contains('many'); if (many) t.setAttribute('aria-pressed', t.getAttribute('aria-pressed') !== 'true'); else $$('button', g).forEach(b => b.setAttribute('aria-pressed', b === t)); const h = PICK[g.dataset.pick]; if (h) h(v, g); };
const PICK = {};
const picked = n => { const g = $('[data-pick="' + n + '"]'), v = $$('[aria-pressed="true"]', g).map(b => b.dataset.v); return g.classList.contains('many') ? v : v[0]; };
const inp = id => { const e = document.getElementById(id); return e ? e.value.trim() : ''; };
const amt = id => Math.max(0, Math.min(1e10, parseInt(inp(id).replace(/[^0-9]/g, ''), 10) || 0));
document.addEventListener('input', e => { const t = e.target; if (t.classList.contains('won')) { const n = t.value.replace(/[^0-9]/g, '').slice(0, 10), end = t.value.length - (t.selectionEnd || 0); t.value = n ? (+n).toLocaleString('ko-KR') : ''; const p = Math.max(0, t.value.length - end); try { t.setSelectionRange(p, p); } catch (x) { } } });

/* ── 파일 ── */
function download(name, text, type) { const u = URL.createObjectURL(text instanceof Blob ? text : new Blob([text], { type })), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 20000); }
async function giveFile(name, blob, note) {
  const f = new File([blob], name, { type: blob.type });
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  download(name, blob); toast(note || '파일로 받았어요');
}
async function copy(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch (e) { }
  const t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;left:-999px;top:0'; document.body.append(t); t.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { } t.remove(); return ok;
}
async function shareText(text) { if (matchMedia('(pointer:coarse)').matches && navigator.share) { try { await navigator.share({ text }); return; } catch (e) { if (e.name === 'AbortError') return; } } toast(await copy(text) ? '복사했어요' : '복사하지 못했어요'); }

/* ── 소리 ── */
let ac = null;
function audio() { try { const C = window.AudioContext || window.webkitAudioContext; if (C && !ac) ac = new C(); if (ac && ac.state === 'suspended') ac.resume(); } catch (e) { } return ac; }
function chime() { if (audio()) [[880, 0], [1174, .18], [1760, .36], [880, .9], [1174, 1.08], [1760, 1.26]].forEach(([f, at]) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.25, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .6); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + .65); }); buzz([200, 100, 200, 100, 300]); }
