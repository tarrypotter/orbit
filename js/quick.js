/* 한 줄로 적기: "내일 3시 치과", "점심 9천원", "물 500"을 알맞은 곳에 넣는다 */
const CATS = ['식비', '교통', '쇼핑', '문화', '건강', '기타'];
const CAT_WORDS = [['식비', /점심|저녁|아침|밥|커피|카페|간식|배달|치킨|피자|라면|마트|편의점|빵|술|회식|고기|국밥|김밥|햄버거|버거|음료|디저트|떡볶이|족발|초밥/], ['교통', /택시|버스|지하철|기차|ktx|주유|기름|주차|톨비|하이패스|교통|항공|비행기/i], ['쇼핑', /옷|신발|쿠팡|쇼핑|다이소|올리브영|화장품|가방|네이버페이|무신사/], ['문화', /영화|책|공연|전시|넷플릭스|유튜브|게임|노래방|피시방|pc방|콘서트/i], ['건강', /병원|약국|약값|헬스|치과|운동|필라테스|진료|영양제/]];
const guessCat = t => { const mine = B.cats.find(c => t.includes(c)); if (mine) return mine; const past = B.spend.slice().reverse().find(x => x.memo && t.trim() === x.memo); if (past) return past.cat; const h = CAT_WORDS.find(([, r]) => r.test(t)); return h ? h[0] : '기타'; };
function readMoney(s) {
  let m = /(\d[\d,]*(?:\.\d+)?)\s*만\s*(?:(\d+(?:\.\d+)?)\s*천)?\s*(?:(\d{1,4})(?=\s*원))?\s*원?/.exec(s);
  if (m) return { v: Math.round(+m[1].replace(/,/g, '') * 1e4 + (+m[2] || 0) * 1e3 + (+m[3] || 0)), src: m[0] };
  m = /(\d+(?:\.\d+)?)\s*천\s*(?:(\d{1,3})(?=\s*원))?\s*원?/.exec(s); if (m) return { v: Math.round(+m[1] * 1e3 + (+m[2] || 0)), src: m[0] };
  m = /(\d[\d,]*)\s*원/.exec(s); if (m) return { v: +m[1].replace(/,/g, ''), src: m[0] };
  return null;
}
const NUMW = { 한: 1, 두: 2, 세: 3, 네: 4, 다섯: 5, 여섯: 6, 일곱: 7, 여덟: 8, 아홉: 9, 열: 10, 열한: 11, 열두: 12 };
function readTime(s) {
  s = s.replace(/(열한|열두|한|두|세|네|다섯|여섯|일곱|여덟|아홉|열)\s*시/g, (m, w) => NUMW[w] + '시');
  const one = '(오전|오후|아침|점심|낮|저녁|밤|새벽)?\\s*(\\d{1,2})\\s*(?::\\s*(\\d{2})|시\\s*(?:(\\d{1,2})\\s*분|(반))?)';
  const m = new RegExp(one + '(?:\\s*(?:부터|~|-|에서)\\s*' + one + '\\s*(?:까지)?)?').exec(s); if (!m) return null;
  const conv = (p, h, mi, base) => { h = +h; if (h > 24 || mi > 59) return null; if (/오후|저녁|밤|낮|점심/.test(p || '') && h < 12) { if (!(p === '밤' && h < 5) && !(/낮|점심/.test(p) && h === 11)) h += 12; } else if (/오전|새벽|아침/.test(p || '') && h === 12) h = 0; else if (!p && base == null && h >= 1 && h <= 7) h += 12; else if (!p && base != null && h * 60 + mi <= base && h < 12) h += 12; return (h % 24) * 60 + mi; };
  const a = conv(m[1], m[2], +(m[3] || m[4] || (m[5] ? 30 : 0))); if (a == null) return null;
  const b = m[7] ? conv(m[6], m[7], +(m[8] || m[9] || (m[10] ? 30 : 0)), a) : null;
  return { s: m2hm(a), e: b != null && b > a ? m2hm(b) : '', src: m[0], text: s };
}
function readDate(s) {
  const t = TD(), W = '([월화수목금토일])'; let m;
  const out = (d, src) => ({ d, src });
  if ((m = /그저께|그제/.exec(s))) return out(addD(t, -2), m[0]); if ((m = /어제/.exec(s))) return out(addD(t, -1), m[0]);
  if ((m = /내일\s*모레|모레/.exec(s))) return out(addD(t, 2), m[0]); if ((m = /글피/.exec(s))) return out(addD(t, 3), m[0]);
  if ((m = /내일/.exec(s))) return out(addD(t, 1), m[0]); if ((m = /오늘/.exec(s))) return out(t, m[0]);
  if ((m = /(\d{1,3})\s*일\s*(?:뒤|후)/.exec(s))) return out(addD(t, +m[1]), m[0]); if ((m = /(\d{1,2})\s*주\s*(?:뒤|후)/.exec(s))) return out(addD(t, +m[1] * 7), m[0]);
  if ((m = /(?:(20\d\d)\s*[년./-]\s*)?(\d{1,2})\s*(?:월\s*|[/.-])(\d{1,2})\s*일?(?!\d|:|천|만|원)/.exec(s)) && +m[2] >= 1 && +m[2] <= 12 && +m[3] >= 1 && +m[3] <= 31) {
    let y = +(m[1] || t.slice(0, 4)), k = y + '-' + pad(m[2]) + '-' + pad(m[3]); if (!m[1] && gap(t, k) < -60) k = y + 1 + k.slice(4); return out(k, m[0]);
  }
  if ((m = new RegExp('(다다음\\s*주|다음\\s*주|담주|이번\\s*주|지난\\s*주)\\s*' + W + '(?:요일)?').exec(s))) { const mon = addD(t, -((dt(t).getDay() + 6) % 7)), n = /다다음/.test(m[1]) ? 14 : /다음|담/.test(m[1]) ? 7 : /지난/.test(m[1]) ? -7 : 0; return out(addD(mon, n + '월화수목금토일'.indexOf(m[2])), m[0]); }
  if ((m = new RegExp(W + '요일').exec(s))) return out(addD(t, (WD.indexOf(m[1]) - dt(t).getDay() + 7) % 7), m[0]);
  if ((m = /(?:^|\s)(\d{1,2})일(?=\s|에|$)/.exec(s)) && +m[1] >= 1 && +m[1] <= 31) { const n = new Date(), c = new Date(n.getFullYear(), n.getMonth() + (+m[1] < n.getDate() ? 1 : 0), +m[1]); return out(key(c), m[0]); }
  return null;
}
function readRepeat(s) {
  let m; if ((m = /매주\s*([월화수목금토일](?:\s*[,·]?\s*[월화수목금토일])*)(?:요일)?/.exec(s))) return { r: 'week', wd: [...m[1].replace(/[^월화수목금토일]/g, '')].map(c => WD.indexOf(c)), src: m[0] };
  if ((m = /평일(?:마다|에)?/.exec(s))) return { r: 'week', wd: [1, 2, 3, 4, 5], src: m[0] }; if ((m = /주말마다/.exec(s))) return { r: 'week', wd: [0, 6], src: m[0] };
  if ((m = /매주/.exec(s))) return { r: 'week', src: m[0] };
  if ((m = /(?:매달|매월)\s*(?:(\d{1,2})\s*일)?/.exec(s))) return { r: 'month', day: +m[1] || 0, src: m[0] };
  if ((m = /매년|해마다/.exec(s))) return { r: 'year', src: m[0] }; if ((m = /매일|날마다/.exec(s))) return { r: 'day', src: m[0] };
  return null;
}
const tidy = s => s.replace(/\s+/g, ' ').replace(/^\s*(?:에|부터|까지|에는|은|는)\s+/, '').replace(/\s*(?:사기로|에 썼(?:어|음|다)|썼(?:어|음|다)|결제(?:했어|함)?|추가(?:해\s*줘)?|기록(?:해\s*줘)?)\s*$/, '').replace(/^[\s,·:-]+|[\s,·:-]+$/g, '').trim();
function quick(text) {
  const raw = text.trim(); let s = raw; if (!s) return null;
  let m = /^메모\s*[:：]?\s*/.exec(s); if (m || /\n/.test(s)) return { kind: 'memo', text: s.slice(m ? m[0].length : 0) };
  /* 습관 이름으로 시작하면 그 습관에 */
  const hb = O.habits.filter(h => !h.off && s.replace(/\s/g, '').startsWith(h.name.replace(/\s/g, ''))).sort((a, b) => b.name.length - a.name.length)[0] || O.habits.find(h => !h.off && h.type === 'count' && new RegExp('^' + s.split(/[\s\d]/)[0].replace(/[^가-힣a-z0-9]/gi, '.')).test(h.name) && /\d/.test(s) && s.split(/[\s\d]/)[0].length > 0 && !/원|시/.test(s));
  if (hb) { const n = /(\d[\d,]*)/.exec(s.slice(hb.name.length > s.length ? 0 : 0).replace(hb.name, '')), rest = s.replace(hb.name, '').trim(); if (hb.type === 'count' ? n : /^(?:했(?:어|음|다)|완료|함|끝|체크)?$/.test(rest)) return { kind: 'habit', id: hb.id, n: n ? +n[1].replace(/,/g, '') : 1, text: hb.name }; }
  const dd = /디데이|d-?day/i.exec(s); if (dd) s = s.replace(dd[0], ' ');
  const rp = readRepeat(s); if (rp) s = s.replace(rp.src, ' ');
  const mo = readMoney(s); if (mo) s = s.replace(mo.src, ' ');
  const da = readDate(s); if (da) s = s.replace(da.src, ' ');
  const ti = readTime(s); if (ti && !mo) s = ti.text.replace(ti.src, ' ');
  const name = tidy(s), d = da ? da.d : TD();
  if (mo) {
    if (rp && rp.r === 'month') return { kind: 'fixed', text: name || '고정지출', amt: mo.v, day: rp.day || (da ? +da.d.slice(8) : new Date().getDate()) };
    if (/월급|급여|입금|용돈|수입|알바비|환급|보너스|이자|받(?:음|았)/.test(raw)) return { kind: 'income', text: name || '수입', amt: mo.v, d };
    return { kind: 'spend', text: name, amt: mo.v, d, cat: guessCat(name) };
  }
  if (dd) return { kind: 'event', text: name || '디데이', d, s: '', e: '', r: '', dd: true };
  if (rp && !ti && !da && rp.r === 'day') return { kind: 'newhabit', text: name };
  if (rp) { let k = d; if (rp.wd && !da) k = range(7, i => addD(TD(), i)).find(x => rp.wd.includes(dt(x).getDay())); if (rp.r === 'month' && rp.day) { const n = new Date(); k = key(new Date(n.getFullYear(), n.getMonth() + (rp.day < n.getDate() ? 1 : 0), rp.day)); } return { kind: 'event', text: name || '일정', d: k, s: ti ? ti.s : '', e: ti ? ti.e : '', r: rp.r, wd: rp.wd || [] }; }
  if (ti) return { kind: 'event', text: name || '일정', d: da || mins(ti.s) > new Date().getHours() * 60 + new Date().getMinutes() ? d : addD(d, 1), s: ti.s, e: ti.e, r: '' };
  if (raw.length > 45 && !da) return { kind: 'memo', text: raw };
  return { kind: 'todo', text: name || raw, d };
}
const RPT = { day: '매일', week: '매주', month: '매달', year: '매년' };
const rptText = e => e.r === 'week' && arr(e.wd).length ? ([1, 2, 3, 4, 5].join() === e.wd.slice().sort().join() ? '평일마다' : '매주 ' + e.wd.map(x => WD[x]).join('·')) : RPT[e.r] || '';
const KINDS = [['todo', '할 일'], ['event', '일정'], ['spend', '지출'], ['income', '수입'], ['memo', '메모'], ['newhabit', '습관']];
function quickLine(q) {
  const w = q.d ? dayName(q.d) : '';
  return { todo: () => [w, '할 일'], event: () => [q.r ? rptText(q) : w, q.dd ? '디데이' : '일정', q.s && ko(q.s) + (q.e ? '부터 ' + ko(q.e) : '')], spend: () => [w, '지출', q.cat, won(q.amt)], income: () => [w, '수입', won(q.amt)], fixed: () => ['매달 ' + q.day + '일', '고정지출', won(q.amt)], memo: () => ['메모'], habit: () => { const h = O.habits.find(x => x.id === q.id); return ['습관', h.type === 'count' ? '+' + nf(q.n) + h.unit : '체크']; }, newhabit: () => ['새 습관'] }[q.kind]().filter(Boolean).join(' · ');
}
function quickSave(q) {
  const t = q.text;
  if (q.kind === 'todo') { (K.todos[q.d] = K.todos[q.d] || []).push({ id: uid(), t, d: 0 }); save('pocket'); }
  if (q.kind === 'event') { K.events.push({ id: uid(), t, d: q.d, s: q.s || '', e: q.e || '', r: q.r || '', wd: q.wd || [], dd: !!q.dd, c: EVC[K.events.length % EVC.length] }); save('pocket'); }
  if (q.kind === 'spend') { B.spend.push({ id: uid(), date: q.d, cat: q.cat, memo: t === q.cat ? '' : t, amt: q.amt }); save('budget'); }
  if (q.kind === 'income') { B.income.push({ id: uid(), date: q.d, memo: t, amt: q.amt }); save('budget'); }
  if (q.kind === 'fixed') { B.fixed.push({ id: uid(), name: t, amt: q.amt, day: q.day }); save('budget'); }
  if (q.kind === 'memo') { const i = t.indexOf('\n'); K.memos.unshift({ id: uid(), t: i > 0 ? t.slice(0, i).slice(0, 60) : '', b: i > 0 ? t.slice(i + 1) : t, u: Date.now() }); save('pocket'); }
  if (q.kind === 'habit') { const h = O.habits.find(x => x.id === q.id); if (h.type === 'count') setHabit(h, TD(), (+h.log[TD()] || 0) + q.n); else if (!h.log[TD()]) setHabit(h, TD(), 1); }
  if (q.kind === 'newhabit') { O.habits.push({ id: 'h' + Date.now(), name: t.slice(0, 20), emoji: '🎯', color: HC[O.habits.length % HC.length], type: 'check', goal: 0, unit: '', step: 1, days: [], log: {} }); save('orbit'); }
}
let qForce = '';
function qNow() { const v = $('#qIn').value; let q = quick(v); if (!q) return null; if (qForce && q.kind !== qForce) { const mo = readMoney(v); if (/spend|income/.test(qForce) && !mo) return { need: '금액을 같이 적어 주세요' }; const b = { kind: qForce, text: q.text || v.trim(), d: q.d || TD(), amt: q.amt || (mo && mo.v), cat: guessCat(v), s: q.s || '', e: q.e || '', r: '' }; q = b; } return q; }
function qPaint() { const q = qNow(), p = $('#qPre'); if (!p) return; p.innerHTML = !q ? '' : q.need ? '<span>' + q.need + '</span>' : '<b>' + esc(q.kind === 'memo' ? q.text.split('\n')[0].slice(0, 40) : q.text || q.cat || '') + '</b><span>' + quickLine(q) + '</span>'; $$('[data-pick="qk"] button').forEach(b => b.setAttribute('aria-pressed', !!q && b.dataset.v === (qForce || q.kind))); $('#qGo').disabled = !q || !!q.need; }
A.quick = () => {
  qForce = ''; const eg = ['내일 3시 치과', '점심 9천원', '매주 화 7시 필라테스', '매달 25일 월세 40만원'].concat(O.habits.filter(h => h.type === 'count').slice(0, 1).map(h => h.name + ' ' + h.step));
  sheet('적기', '<form data-f="quick" autocomplete="off"><textarea id="qIn" class="q" rows="1" maxlength="600" placeholder="무엇이든 한 줄로" enterkeyhint="done"></textarea><div id="qPre" class="qpre"></div>' + seg('qk', KINDS, '') + '<div class="eg">' + eg.map(x => '<button type="button" data-a="eg">' + x + '</button>').join('') + '</div><button class="btn pri wide" id="qGo" disabled>넣기</button></form>');
  const t = $('#qIn'); t.oninput = () => { t.style.height = 'auto'; t.style.height = Math.min(160, t.scrollHeight) + 'px'; qPaint(); }; t.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (!$('#qGo').disabled) F.quick(); } }; setTimeout(() => t.focus(), 60);
};
PICK.qk = v => { qForce = v; qPaint(); };
A.eg = (v, t) => { $('#qIn').value = t.textContent; qForce = ''; qPaint(); $('#qIn').focus(); };
F.quick = () => { const q = qNow(); if (!q || q.need) return; quickSave(q); closeSheet(); render(); toast((q.text || q.cat || '').split('\n')[0].slice(0, 18) + ' · ' + quickLine(q)); };
