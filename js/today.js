/* 오늘: 하루 궤도와 할 일 모음 */
const EVC = ['#4D7CFE', '#12A594', '#E5484D', '#B08500', '#8E4EC6', '#D6409F'];
const HC = ['#7cf5c4', '#6c8cff', '#ff7ab8', '#ffc857', '#b58cff', '#5ad1ff', '#ff9f5a', '#8de06a'];
/* 그날 있는 일정. 반복은 계산해서 뽑는다 */
function occurs(e, k) {
  if (k < e.d || e.u && k > e.u || arr(e.ex).includes(k)) return false; if (!e.r) return k === e.d || !!e.d2 && k <= e.d2;
  if (e.r === 'day') return true; const a = dt(e.d), b = dt(k);
  if (e.r === 'week') return arr(e.wd).length ? e.wd.includes(b.getDay()) : a.getDay() === b.getDay();
  const last = new Date(b.getFullYear(), b.getMonth() + 1, 0).getDate(), same = b.getDate() === Math.min(a.getDate(), last);
  return e.r === 'month' ? same : same && a.getMonth() === b.getMonth();
}
const eventsOn = k => K.events.filter(e => occurs(e, k)).sort((a, b) => (a.s || '').localeCompare(b.s || ''));
const todosOn = k => arr(K.todos[k]);
const lateTodos = () => Object.keys(K.todos).filter(k => k < TD() && gap(k, TD()) <= 14).sort().flatMap(k => K.todos[k].filter(x => !x.d).map(x => ({ k, x })));
const nextOcc = e => { if (!e.r) return e.d >= TD() || e.dd ? e.d : null; for (let i = 0; i < 400; i++) { const k = addD(e.d > TD() ? e.d : TD(), i); if (occurs(e, k)) return k; } return null; };
function dueFixed(m) { const t = TD(); m = m || t.slice(0, 7); if (m !== t.slice(0, 7)) return []; const last = new Date(+m.slice(0, 4), +m.slice(5), 0).getDate(); return B.fixed.filter(x => !arr(B.paid[m]).includes(x.id)).map(x => ({ x, left: Math.min(x.day, last) - +t.slice(8) })).filter(o => o.left <= B.notifyDays).sort((a, b) => a.left - b.left); }
const leftTx = n => n < 0 ? -n + '일 지남' : n === 0 ? '오늘' : n + '일 뒤';

/* 하루 궤도: 위가 낮 12시, 아래가 밤 12시 */
const pol = (m, r) => { const a = (m / 1440 * 360 + 90) * Math.PI / 180; return [160 + r * Math.cos(a), 160 + r * Math.sin(a)]; };
const arc = (a, b, r) => { if (b - a < 6) b = a + 6; if (b - a >= 1440) b = a + 1439; const p = pol(a, r), q = pol(b, r); return 'M' + p.map(n => n.toFixed(1)) + 'A' + r + ' ' + r + ' 0 ' + (b - a > 720 ? 1 : 0) + ' 1 ' + q.map(n => n.toFixed(1)); };
function dial() {
  const k = TD(), now = new Date(), nm = now.getHours() * 60 + now.getMinutes(), g = [];
  g.push('<circle cx="160" cy="160" r="132" class="track"/><circle cx="160" cy="160" r="112" class="track thin"/>');
  range(24, i => { const a = pol(i * 60, 144), b = pol(i * 60, i % 6 ? 147 : 150); g.push('<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '" class="tk"/>'); });
  [[0, '0'], [360, '6'], [720, '12'], [1080, '18']].forEach(([m, t]) => { const p = pol(m, 120); g.push('<text x="' + p[0] + '" y="' + (p[1] + 4) + '" class="hh">' + t + '</text>'); });
  g.push('<path d="' + arc(0, Math.max(6, nm), 132) + '" class="gone"/>');
  nightSpans(k).forEach(([a, b]) => g.push('<path d="' + arc(a, b, 132) + '" class="slp"/>'));
  eventsOn(k).filter(e => e.s).forEach(e => { const a = mins(e.s), b = e.e ? mins(e.e) : a + 40; g.push('<path d="' + arc(a, b, 132) + '" class="ev" style="stroke:' + e.c + '" data-a="event" data-v="' + e.id + '"><title>' + esc(e.t) + '</title></path>'); });
  O.sessions.filter(s => s.d === k && s.t).forEach(s => { const e = new Date(s.t), b = e.getHours() * 60 + e.getMinutes(); g.push('<path d="' + arc(Math.max(0, b - s.m), b, 112) + '" class="fc"/>'); });
  const hs = dueHabits(k), n = hs.length, r = 88; hs.slice(0, 12).forEach((h, i) => {
    const a = (i / Math.min(12, n) * 360 - 90) * Math.PI / 180, x = 160 + r * Math.cos(a), y = 160 + r * Math.sin(a), p = Math.min(1, h.type === 'count' ? (+h.log[k] || 0) / Math.max(1, h.goal || (+h.log[k] || 1)) : isDone(h, k) ? 1 : 0), q = 2 * Math.PI * 14;
    g.push('<g class="moon' + (isDone(h, k) ? ' on' : '') + '" data-a="hit" data-v="' + h.id + '" role="button" aria-label="' + esc(h.name) + '" style="--c:' + h.color + '"><circle cx="' + x + '" cy="' + y + '" r="18" class="hit"/><circle cx="' + x + '" cy="' + y + '" r="14" class="mb"/><circle cx="' + x + '" cy="' + y + '" r="14" class="mp" stroke-dasharray="' + q * p + ' ' + q + '" transform="rotate(-90 ' + x + ' ' + y + ')"/><text x="' + x + '" y="' + (y + 5) + '">' + esc(h.emoji) + '</text></g>');
  });
  const c = pol(nm, 132); g.push('<circle cx="' + c[0] + '" cy="' + c[1] + '" r="8" class="nowd"/>');
  const td = todosOn(k), done = hs.filter(h => isDone(h, k)).length + td.filter(x => x.d).length, all = n + td.length;
  g.push('<text x="160" y="166" class="ct" id="dialT">' + hm(now) + '</text><text x="160" y="190" class="cs">' + (all ? done + ' / ' + all + (done === all ? ' 다 했어요' : '') : '') + '</text>');
  return '<svg class="dial" viewBox="0 0 320 320" role="img" aria-label="오늘 하루">' + g.join('') + '</svg>';
}
/* 얼마나 쓸 수 있나: 남은 예산을 남은 날로 나눈다 */
function safe() { const t = TD(), m = t.slice(0, 7); if (!B.budget) return null; const L = B.spend.filter(x => x.date.startsWith(m) && x.date <= t), tod = sum(L.filter(x => x.date === t), x => x.amt), before = sum(L, x => x.amt) - tod, last = new Date(+m.slice(0, 4), +m.slice(5), 0).getDate(), rem = B.budget - sum(B.fixed, x => x.amt) - before; return { per: Math.floor(rem / (last - +t.slice(8) + 1)), tod, left: rem - tod }; }

const todoRow = (k, x, tag) => '<div class="row' + (x.d ? ' done' : '') + '"><button class="ck' + (x.d ? ' on' : '') + '" data-a="tcheck" data-v="' + k + '/' + x.id + '" aria-label="' + (x.d ? '완료 해제' : '완료') + '">' + ic(I.habit) + '</button><button class="rb" data-a="todo" data-v="' + k + '/' + x.id + '"><b>' + esc(x.t) + '</b>' + (tag ? '<small>' + tag + '</small>' : '') + '</button></div>';
const evRow = (e, k) => '<div class="row"><span class="tm" style="--c:' + (e.c || EVC[0]) + '">' + (e.s ? e.s : '종일') + '</span><button class="rb" data-a="event" data-v="' + e.id + '/' + (k || '') + '"><b>' + esc(e.t) + '</b>' + (e.e || e.r || e.p ? '<small>' + [e.e && e.s + '부터 ' + e.e, rptText(e), e.p && esc(e.p)].filter(Boolean).join(' · ') + '</small>' : '') + '</button></div>';
V.today = () => {
  const k = TD(), ev = eventsOn(k), td = todosOn(k), late = lateTodos(), due = dueFixed(), hs = dueHabits(k), sf = safe(), spent = sum(B.spend.filter(x => x.date === k), x => x.amt), fm = sum(O.sessions.filter(s => s.d === k), s => s.m), nt = X.nights.find(n => n.d === k), dd = K.events.filter(e => e.dd && gap(k, nextOcc(e)) >= 0).sort((a, b) => nextOcc(a).localeCompare(nextOcc(b))).slice(0, 2), tm = ev.length || td.length ? '' : eventsOn(addD(k, 1)).slice(0, 2).map(e => evRow(e, addD(k, 1))).join('');
  const agenda = due.map(o => '<div class="row"><button class="ck" data-a="paid" data-v="' + o.x.id + '" aria-label="냈어요">' + ic(I.habit) + '</button><button class="rb" data-a="go" data-v="money/fixed"><b>' + esc(o.x.name) + '</b><small' + (o.left < 0 ? ' class="bad"' : '') + '>' + leftTx(o.left) + '</small></button><span class="am">' + won(o.x.amt) + '</span></div>').join('') + ev.map(e => evRow(e, k)).join('') + td.map(x => todoRow(k, x)).join('');
  return '<div class="t1">' + dial() + '<div class="nums"><button data-a="go" data-v="money/book"><b>' + (sf ? nf(Math.max(0, sf.per - sf.tod)) : nf(spent)) + '</b><span>' + (sf ? '오늘 더 쓸 수 있는 돈' : '오늘 쓴 돈') + '</span></button><button data-a="go" data-v="time/focus"><b>' + fm + '분</b><span>집중</span></button><button data-a="go" data-v="time/sleep"><b>' + (nt ? dur(sleepMin(nt)) : '–') + '</b><span>어젯밤 잠</span></button></div></div>' +
    '<div class="t2">' + (dd.length ? '<div class="dds">' + dd.map(e => '<button data-a="event" data-v="' + e.id + '"><b>' + ddText(e) + '</b>' + esc(e.t) + '</button>').join('') + '</div>' : '') +
    '<section><h2>오늘</h2>' + (late.length ? '<button class="late" data-a="late">' + (late.length > 1 ? '지난 할 일 ' + late.length + '개' : esc(late[0].x.t)) + '<span>오늘로 옮기기</span></button>' : '') + (agenda ? '<div class="list">' + agenda + '</div>' : '<p class="nil">비어 있어요</p>') + '<form class="add" data-f="todo" data-k="' + k + '"><input id="tdIn" maxlength="80" placeholder="할 일" autocomplete="off" enterkeyhint="done"><button class="ib" aria-label="추가">' + ic(I.plus) + '</button></form></section>' + (tm ? '<section><h2>내일</h2><div class="list">' + tm + '</div></section>' : '') +
    '<section><h2>습관<button class="lk" data-a="habit">추가</button></h2>' + (hs.length ? '<div class="hbs">' + hs.map(habitCard).join('') + '</div>' : '<p class="nil">매일 하고 싶은 것을 하나 추가해 보세요</p>') + '</section></div>';
};
F.todo = f => { const i = $('input', f), t = i.value.trim(), k = f.dataset.k; if (!t) return; (K.todos[k] = K.todos[k] || []).push({ id: uid(), t, d: 0 }); save('pocket'); render(); const n = $('form[data-f="todo"] input'); if (n) n.focus({ preventScroll: true }); };
A.tcheck = v => { const [k, id] = v.split('/'), x = todosOn(k).find(x => String(x.id) === id); if (!x) return; x.d = x.d ? 0 : 1; buzz(12); save('pocket'); render(); };
A.late = () => { const L = lateTodos(); withUndo(['pocket'], () => { L.forEach(({ k, x }) => { K.todos[k] = K.todos[k].filter(y => y !== x); if (!K.todos[k].length) delete K.todos[k]; (K.todos[TD()] = K.todos[TD()] || []).push(x); }); }, L.length + '개를 오늘로 옮겼어요'); };
A.todo = v => { const [k, id] = v.split('/'), x = todosOn(k).find(x => String(x.id) === id); if (!x) return;
  sheet('할 일', '<form data-f="todoEdit" data-v="' + v + '" autocomplete="off"><input class="in" id="teT" maxlength="80" value="' + esc(x.t) + '"><div class="quickd">' + [0, 1, 7].map(n => '<button type="button" class="btn" data-a="tmove" data-v="' + v + '/' + addD(TD(), n) + '">' + (n === 7 ? '일주일 뒤' : dayName(addD(TD(), n))) + '</button>').join('') + '</div><label class="fl"><span>날짜</span><input class="in" type="date" id="teD" value="' + k + '"></label><div class="btns"><button type="button" class="btn bad" data-a="tdel" data-v="' + v + '">삭제</button><button type="button" class="btn" data-a="tev" data-v="' + v + '">일정으로</button><button class="btn pri">저장</button></div></form>'); };
function moveTodo(k, id, to, t) { const x = todosOn(k).find(x => String(x.id) === id); if (!x) return; if (t) x.t = t; if (to && to !== k) { K.todos[k] = K.todos[k].filter(y => y !== x); if (!K.todos[k].length) delete K.todos[k]; (K.todos[to] = K.todos[to] || []).push(x); } save('pocket'); }
A.tmove = v => { const [k, id, to] = v.split('/'); moveTodo(k, id, to, inp('teT')); closeSheet(); render(); toast(dayName(to) + '로 옮겼어요'); };
F.todoEdit = f => { const [k, id] = f.dataset.v.split('/'); moveTodo(k, id, inp('teD'), inp('teT')); closeSheet(); render(); };
A.tdel = v => { const [k, id] = v.split('/'); closeSheet(); withUndo(['pocket'], () => { K.todos[k] = todosOn(k).filter(x => String(x.id) !== id); if (!K.todos[k].length) delete K.todos[k]; }, '지웠어요'); };
A.tev = v => { const [k, id] = v.split('/'), t = inp('teT'); closeSheet(); editEvent({ t, d: k, from: v }); };
A.paid = v => { const m = TD().slice(0, 7), x = B.fixed.find(x => String(x.id) === v); (B.paid[m] = arr(B.paid[m])).push(x.id); save('budget'); render(); toast(x.name + ' 냈어요', () => { B.paid[m] = B.paid[m].filter(i => i !== x.id); save('budget'); render(); }); };
