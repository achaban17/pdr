{
const $ = s => document.querySelector(s);
const E = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const { topics, clauses, q: QS } = window.PDR;
const byId = new Map(QS.map(q => [q.i, q]));
const topicName = new Map(topics);
const byTopic = new Map(topics.map(([s]) => [s, QS.filter(q => q.s === s).map(q => q.i)]));
const plural = (n, a, b, c) => n + ' ' + (n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? b : c);
const qWord = n => plural(n, 'питання', 'питання', 'питань');

/* ---------- випадковість ---------- */
const seeded = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const shuffle = (list, rnd = Math.random) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- квитки: сталі, кожне питання банку є хоча б в одному ---------- */
const SIZE = 20, FULL = Math.floor(QS.length / SIZE);
const tickets = Array.from({ length: FULL }, (_, t) => QS.filter((_, i) => i < FULL * SIZE && i % FULL === t).map(q => q.i));
const rest = QS.slice(FULL * SIZE).map(q => q.i);
if (rest.length) tickets.push([...rest, ...shuffle(QS.slice(0, FULL * SIZE), seeded(2026)).slice(0, SIZE - rest.length).map(q => q.i)]);
tickets.forEach((t, i) => tickets[i] = shuffle(t, seeded(i + 1)));

/* ---------- збережений прогрес (лише в цьому браузері) ---------- */
const KEY = 'pdr-ua-1';
const blank = () => ({ t: {}, q: {}, m: [], days: [], ex: [], run: null });
let S = blank();
try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const dayKey = d => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
const streak = () => { const d = new Date(); if (!S.days.includes(dayKey(d))) d.setDate(d.getDate() - 1); let n = 0; while (S.days.includes(dayKey(d))) { n++; d.setDate(d.getDate() - 1); } return n; };
const mark = (id, ok) => {
  S.q[id] = ok ? 1 : 0;
  S.m = S.m.filter(x => x !== id); if (!ok) S.m.push(id);
  const k = dayKey(new Date()); if (!S.days.includes(k)) S.days = [...S.days, k].slice(-400);
};

/* ---------- Світлик: обличчя переходить на той вогник, що світить ---------- */
const buddy = (mood, extra = '') => {
  const y = { no: 40, think: 80, ok: 120 }[mood], col = { no: '#ff4b4b', think: '#ffc800', ok: '#6ede1f' }[mood];
  const off = [['#5c2230', 40], ['#5d4a16', 80], ['#1f4a22', 120]].map(([c, cy]) => cy === y ? '' : `<circle cx="60" cy="${cy}" r="15" fill="${c}"/>`).join('');
  const mouth = { ok: `M51 ${y + 4}q9 11 18 0z`, think: `M55 ${y + 9}h10`, no: `M52 ${y + 11}q8 -8 16 0` }[mood];
  const arms = { ok: 'M24 90Q6 78 8 56M96 90Q114 78 112 56', think: 'M24 94Q8 104 16 118M96 94Q112 92 90 72', no: 'M24 94Q8 108 12 128M96 94Q112 108 108 128' }[mood];
  return `<svg viewBox="0 0 120 184" aria-hidden="true" ${extra}><ellipse cx="60" cy="178" rx="38" ry="5" fill="#0002"/>
  <path d="M47 150v22h-9M73 150v22h9" fill="none" stroke="#12283f" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="${arms}" fill="none" stroke="#12283f" stroke-width="8" stroke-linecap="round"/>
  <path d="M42 14q18-14 36 0z" fill="#12283f"/><rect x="24" y="12" width="72" height="140" rx="24" fill="#23486d"/><path d="M72 12h0a24 24 0 0 1 24 24v92a24 24 0 0 1-24 24q12-8 12-24V36q0-16-12-24z" fill="#183653"/>
  ${off}<circle cx="60" cy="${y}" r="27" fill="${col}" opacity=".28"/><circle cx="60" cy="${y}" r="21" fill="${col}"/><path d="M45 ${y - 9}a18 18 0 0 1 12-8" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>
  <g fill="#fff"><circle cx="52" cy="${y - 3}" r="6"/><circle cx="68" cy="${y - 3}" r="6"/></g><g fill="#12283f"><circle cx="${mood === 'think' ? 54 : 53}" cy="${y - (mood === 'think' ? 5 : 2)}" r="3.200"/><circle cx="${mood === 'think' ? 70 : 67}" cy="${y - (mood === 'think' ? 5 : 2)}" r="3.200"/></g>
  <path d="${mouth}" fill="${mood === 'ok' ? '#12283f' : 'none'}" stroke="#12283f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
};

const scene = `<svg viewBox="0 0 1200 430" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#0d56cf"/><stop offset="1" stop-color="#2f97ff"/></linearGradient><linearGradient id="hl" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#48a81d"/><stop offset="1" stop-color="#7ccf2c"/></linearGradient></defs>
<rect class="sky" width="1200" height="430" fill="url(#sk)"/>
<circle cx="1105" cy="78" r="82" fill="#ffd940" opacity=".25"/><circle cx="1105" cy="78" r="54" fill="#ffd940"/>
<g fill="#fff" opacity=".92"><path d="M690 96a24 24 0 0 1 46-9 20 20 0 0 1 32 15 15 15 0 0 1-4 29h-76a18 18 0 0 1 2-35z"/><path d="M965 58a16 16 0 0 1 31-5 14 14 0 0 1 22 10 10 10 0 0 1-2 20h-53a12 12 0 0 1 2-25z" opacity=".8"/></g>
<g fill="#1a72e0"><path d="M700 330V214h48v-34h42v66h36v-90l26-22 26 22v110h40v-60h54v-44h46v64h42v104z"/></g>
<g fill="#8cc4ff" opacity=".7"><path d="M712 230h10v14h-10zM730 230h10v14h-10zM712 256h10v14h-10zM760 196h10v14h-10zM760 222h10v14h-10zM842 170h9v14h-9zM858 170h9v14h-9zM842 198h9v14h-9zM858 198h9v14h-9zM930 222h10v14h-10zM950 222h10v14h-10zM986 176h10v14h-10zM1004 176h10v14h-10zM986 204h10v14h-10z"/></g>
<path d="M0 372Q180 318 400 346T780 300Q960 262 1200 306V430H0z" fill="#3b9417"/>
<path d="M0 392Q260 344 560 366T1200 330V430H0z" fill="url(#hl)"/>
<path d="M0 404Q300 372 640 384T1200 368V430H0z" fill="#46525f"/><path d="M0 419Q300 391 640 402T1200 392" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="38 26"/>
<g><rect x="727" y="236" width="8" height="146" fill="#c9d5e0"/><path d="M731 186 773 228 731 270 689 228z" fill="#fff" stroke="#16324f" stroke-width="3" stroke-linejoin="round"/><path d="M731 203 756 228 731 253 706 228z" fill="#ffc800"/></g>
<g><rect x="1146" y="238" width="7" height="136" fill="#c9d5e0"/><circle cx="1150" cy="220" r="35" fill="#d8232c"/><circle cx="1150" cy="220" r="25" fill="#fff"/><text x="1150" y="230" text-anchor="middle" font-family="Nunito,Arial,sans-serif" font-weight="900" font-size="28" fill="#16324f">50</text></g>
<g transform="translate(962 296)"><ellipse cx="78" cy="98" rx="86" ry="7" fill="#0003"/><path d="M4 90V62q0-14 16-17l16-3 18-25q6-9 18-9h30q12 0 19 10l15 24 13 4q11 4 11 17v27z" fill="#ffc800"/><path d="M4 90V74h156v16z" fill="#e0a400"/><path d="M46 42l14-19q4-6 11-6h8v25zM87 17h13q7 0 11 6l12 19H87z" fill="#17324d"/><path d="M52 40l10-15h7L57 40zM92 40V21h6v19z" fill="#8cc4ff" opacity=".7"/><circle cx="38" cy="90" r="17" fill="#17263a"/><circle cx="38" cy="90" r="7" fill="#dbe5ee"/><circle cx="126" cy="90" r="17" fill="#17263a"/><circle cx="126" cy="90" r="7" fill="#dbe5ee"/><path d="M150 56h10v11h-10z" fill="#fff"/><path d="M4 60h9v11H4z" fill="#e02b34"/></g>
${buddy('ok', 'x="786" y="136" width="164" height="251"')}</svg>`;

/* ---------- сторінки ---------- */
const main = $('#main'), quiz = $('#quiz');
const passed = r => r && r.n - r.b <= 2;
const VIEWS = {
  kvytky() {
    const done = tickets.filter((_, i) => passed(S.t[i + 1])).length, ok = Object.values(S.q).filter(Boolean).length, now = nextTicket();
    const run = S.run;
    main.innerHTML = `<section class="hero">${scene}<div class="htxt"><h1 tabindex="-1">Безкоштовні тести ПДР 2026</h1><p>Офіційні питання для категорії B, без реєстрації. Помилились — одразу бачите, який пункт правил це пояснює.</p><div class="row"><button class="btn y" data-go="ticket" data-n="${now}">Почати квиток ${now}</button><a class="btn w" href="#miks">Випадковий квиток</a></div></div></section>
    <div class="wrap">${run ? `<div class="resume"><span>${E(run.title)}: ви зупинились на питанні ${Math.min(answered(run) + 1, run.ids.length)} з ${run.ids.length}</span><button class="btn" data-go="resume">Продовжити</button></div>` : ''}
    <div class="stats"><div><b>${done} / ${tickets.length}</b>складених квитків</div><div><b>${ok}</b>з ${QS.length} питань вивчено</div><div><b>${streak()}</b>${plural(streak(), 'день', 'дні', 'днів').replace(/^\d+ /, '')} поспіль</div></div>
    <h2>Оберіть квиток</h2><div class="key"><span><i style="background:#2f8a00"></i>складено, до 2 помилок</span><span><i style="background:#ffb020"></i>варто повторити</span></div>
    <div id="road"></div></div>`;
    drawRoad(now);
  },
  temy() {
    main.innerHTML = `<div class="wrap"><h1 tabindex="-1">Теми ПДР 2026</h1><p class="lead">Номер теми збігається з розділом офіційного переліку питань. Смужка показує, на скільки питань ви відповіли правильно.</p><input class="find" id="find" type="search" placeholder="Знайти тему, наприклад «обгін»" aria-label="Знайти тему" autocomplete="off"><div class="topics" id="tl"></div></div>`;
    const draw = () => {
      const f = $('#find').value.trim().toLowerCase();
      $('#tl').innerHTML = topics.filter(([s, n]) => !f || n.toLowerCase().includes(f) || s === f).map(([s, n]) => {
        const ids = byTopic.get(s), ok = ids.filter(i => S.q[i]).length;
        return `<button class="topic" data-go="topic" data-s="${s}"><span class="num">${s}</span><span><b>${E(n)}</b><small>${ok} з ${ids.length}</small><span class="bar" style="display:block"><i style="width:${ok / ids.length * 100}%"></i></span></span></button>`;
      }).join('') || '<p>Такої теми немає. Спробуйте інше слово.</p>';
    };
    $('#find').oninput = draw; draw();
  },
  miks() {
    main.innerHTML = `<div class="wrap"><h1 tabindex="-1">Випадковий квиток</h1><p class="lead">Щоразу новий набір питань. Залиште всі теми або позначте лише ті, які хочете потренувати.</p><form class="panel" id="mix">
    <fieldset><legend>Скільки питань</legend><div class="chips">${[10, 20, 40, 60].map(n => `<label class="chip"><input type="radio" name="n" id="n${n}" value="${n}" ${n === 20 ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div></fieldset>
    <fieldset><legend>Які питання</legend><div class="chips">${[['all', 'Усі'], ['new', 'Ті, що ще не траплялись'], ['pic', 'Лише з малюнками']].map(([v, t], i) => `<label class="chip"><input type="radio" name="f" id="f-${v}" value="${v}" ${i ? '' : 'checked'}><span>${t}</span></label>`).join('')}</div></fieldset>
    <fieldset><legend>Теми</legend><div class="chips">${topics.map(([s, n]) => `<label class="chip"><input type="checkbox" name="s" id="s-${s.replace('.', '-')}" value="${s}"><span>${s}. ${E(n)}</span></label>`).join('')}</div></fieldset>
    <p id="mixinfo" role="status" style="margin-bottom:14px;font-weight:700"></p><button class="btn" id="mixgo">Сформувати квиток</button></form></div>`;
    const form = $('#mix'), pool = () => {
      const d = new FormData(form), ts = d.getAll('s'), f = d.get('f');
      return { n: +d.get('n'), ts, ids: QS.filter(q => (!ts.length || ts.includes(q.s)) && (f !== 'new' || !(q.i in S.q)) && (f !== 'pic' || q.m)).map(q => q.i) };
    };
    const info = () => { const p = pool(); $('#mixgo').disabled = !p.ids.length; $('#mixinfo').textContent = p.ids.length ? `${p.ts.length ? plural(p.ts.length, 'тема', 'теми', 'тем') : 'Усі теми'}, підходить ${qWord(p.ids.length)}` : 'Таких питань не залишилось. Змініть умови.'; };
    form.onchange = info; info();
    form.onsubmit = e => { e.preventDefault(); const p = pool(); if (p.ids.length) start({ kind: 'mix', title: 'Випадковий квиток', ids: spread(p.ids, p.n) }); };
  },
  ispyt() {
    main.innerHTML = `<div class="wrap"><div class="split"><div><h1 tabindex="-1">Пробний іспит</h1><p class="lead" style="color:var(--mut);margin:8px 0 24px">Як у сервісному центрі: підказок під час тесту немає, усі пояснення відкриються після завершення.</p>
    <ul class="rules"><li><b>20</b><span>випадкових питань з усіх тем категорії B</span></li><li><b>20</b><span>хвилин на весь тест</span></li><li><b>2</b><span>помилки щонайбільше, з третьою іспит не складено</span></li></ul><button class="btn" data-go="exam">Почати іспит</button></div>${buddy('think')}</div>
    ${S.ex.length ? `<div class="mini"><h2>Попередні спроби</h2>${S.ex.slice(-5).reverse().map(x => `<div><b>${x.ok} з 20, ${x.ok >= 18 ? 'складено' : 'не складено'}</b><small>${E(x.d)}</small></div>`).join('')}</div>` : ''}</div>`;
  },
  pomylky() {
    const n = S.m.length;
    main.innerHTML = `<div class="wrap"><h1 tabindex="-1">Робота над помилками</h1>${n ? `<p class="lead">Тут збираються питання, в яких ви помилились. Відповісте правильно — питання зникне зі списку.</p><div class="row" style="margin-bottom:30px"><button class="btn" data-go="mist">Пройти ${qWord(Math.min(n, 20))}</button></div><div class="topics">${topics.map(([s, name]) => [s, name, S.m.filter(i => byId.get(i)?.s === s).length]).filter(x => x[2]).sort((a, b) => b[2] - a[2]).map(([s, name, k]) => `<button class="topic" data-go="mist" data-s="${s}"><span class="num">${s}</span><span><b>${E(name)}</b><small>${plural(k, 'помилка', 'помилки', 'помилок')}</small></span></button>`).join('')}</div>` : `<div class="empty">${buddy('ok')}<h2>Помилок поки немає</h2><p>Коли помилитесь у будь-якому тесті, питання з’явиться тут, щоб ви могли його повторити.</p><button class="btn" data-go="ticket" data-n="${nextTicket()}">Почати квиток ${nextTicket()}</button></div>`}</div>`;
  }
};
const nextTicket = () => { const i = tickets.findIndex((_, i) => !passed(S.t[i + 1])); return i < 0 ? 1 : i + 1; };
/* беремо питання по черзі з різних тем, щоб великі теми не витісняли малі */
const spread = (ids, n) => { const a = shuffle(ids).sort((x, y) => QS.indexOf(byId.get(x)) - QS.indexOf(byId.get(y))); if (a.length <= n) return shuffle(a); const st = a.length / n; return shuffle(Array.from({ length: n }, (_, i) => a[Math.floor((i + Math.random()) * st)])); };

function drawRoad(now) {
  const box = $('#road'); if (!box) return;
  const w = box.clientWidth, cols = Math.max(4, Math.min(10, Math.floor(w / 98))), pad = w < 600 ? 52 : 72, step = (w - pad * 2) / (cols - 1), h = 98;
  const pos = i => { const row = Math.floor(i / cols), c = i % cols; return [pad + (row % 2 ? cols - 1 - c : c) * step, 46 + row * h]; };
  let d = '';
  tickets.forEach((_, i) => { const [x, y] = pos(i), b = w < 600 ? 40 : 62; d += !i ? `M${x} ${y}` : i % cols ? `L${x} ${y}` : `C${x + (x > w / 2 ? b : -b)} ${y - h} ${x + (x > w / 2 ? b : -b)} ${y} ${x} ${y}`; });
  box.style.height = Math.ceil(tickets.length / cols) * h + 10 + 'px';
  box.innerHTML = `<svg aria-hidden="true"><path d="${d}" fill="none" stroke="var(--road)" stroke-width="38" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="12 11" opacity=".8"/></svg>` + tickets.map((_, i) => {
    const [x, y] = pos(i), t = S.t[i + 1], cls = passed(t) ? 'ok' : i + 1 === now ? 'now' : t ? 'mid' : '';
    return `<button class="node ${cls}" style="left:${x}px;top:${y}px" data-go="ticket" data-n="${i + 1}" aria-label="Квиток ${i + 1}${t ? `, найкращий результат ${t.b} з ${t.n}` : ''}">${i + 1}${t ? `<small>${t.b}/${t.n}</small>` : ''}</button>`;
  }).join('');
}

function show(focus) {
  const h = location.hash.slice(1);
  if (h === 'test' && (R || S.run)) { if (!R) R = S.run; openQuiz(); return; }
  clearInterval(clock);
  if (R) { if (R.exam || R.over) { S.run = null; save(); } R = null; }
  quiz.hidden = true; $('#app').hidden = $('#ft').hidden = false; quiz.innerHTML = '';
  const v = VIEWS[h] ? h : 'kvytky';
  document.querySelectorAll('#nav a').forEach(a => !a.classList.contains('logo') && a.getAttribute('href') === '#' + v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  $('#mcount').hidden = !S.m.length; $('#mcount').textContent = S.m.length;
  VIEWS[v](); scrollTo(0, 0); if (focus) main.querySelector('h1')?.focus({ preventScroll: true });
}

/* ---------- проходження ---------- */
let R = null, clock = 0;
const answered = r => Object.keys(r.a).length;
function start(o) {
  if (!o.ids.length) return;
  R = { ...o, a: {}, at: 0, t0: Date.now() }; if (R.exam) R.end = Date.now() + 20 * 60e3;
  S.run = R; save();
  if (location.hash === '#test') openQuiz(); else location.hash = 'test';
}
function openQuiz() {
  $('#app').hidden = $('#ft').hidden = true; quiz.hidden = false; clearInterval(clock);
  if (R.exam && !R.over) clock = setInterval(tick, 500);
  R.over ? drawResult() : drawQ();
}
const leftText = () => { const s = Math.max(0, Math.ceil((R.end - Date.now()) / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function tick() { if (!R || R.over) return clearInterval(clock); if (Date.now() >= R.end) return finish(); const c = $('#time'); if (c) c.textContent = leftText(); }

const why = (q, open) => {
  const body = (q.x ? `<p>${E(q.x)}</p>` : '') + (q.r || []).map(i => `<p class="law"><b>${E(clauses[i][0])}</b>${E(clauses[i][1])}</p>`).join('');
  return open ? `<section class="why" id="why"><h2>Чому так</h2>${body}</section>` : `<details class="why"><summary>Чому так</summary>${body}</details>`;
};
/* малюнки одного квитка лежать на спільному аркуші: m = [аркуш, y, ширина, висота, ширина аркуша, висота аркуша] */
const pic = q => { if (!q.m) return ''; const [f, y, w, h, W, H] = q.m; return `<div class="pic" role="img" aria-label="Малюнок до питання" style="--w:${w * 1.35};--r:${w / h}"><img src="pic/${+f}.webp" alt="" style="width:${W / w * 100}%;height:${H / h * 100}%;top:${-y / h * 100}%"></div>`; };
const opts = (q, a, reveal, tag = 'button') => `<div class="opts">${q.a.map((t, i) => `<${tag} class="opt ${reveal ? i === q.c ? 'ok' : i === a ? 'no' : '' : i === a ? 's' : ''}" ${tag === 'button' ? `data-a="${i}" ${reveal ? 'disabled' : `aria-pressed="${i === a}"`}` : ''}><b>${i + 1}</b><span>${E(t)}${reveal && i === q.c ? ' <span class="sr" hidden>правильна відповідь</span>' : ''}</span></${tag}>`).join('')}</div>`;
const xBtn = '<button class="x" data-go="quit" aria-label="Закрити тест"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5 5 19"/></svg></button>';

function drawQ(keep) {
  const id = R.ids[R.at], q = byId.get(id), a = R.a[id], n = R.ids.length, has = a !== undefined, rev = has && !R.exam;
  const good = R.ids.filter(i => R.a[i] === byId.get(i).c).length, bad = answered(R) - good;
  const top = R.exam
    ? `<div>${xBtn}<b style="flex:1">Іспит</b><span class="cnt" id="time" role="timer">${leftText()}</span></div><div class="strip">${R.ids.map((x, i) => `<button data-j="${i}" class="${x in R.a ? 'd' : ''}" ${i === R.at ? 'aria-current="true"' : ''} aria-label="Питання ${i + 1}${x in R.a ? ', є відповідь' : ''}">${i + 1}</button>`).join('')}</div>`
    : `<div>${xBtn}<div class="prog" role="img" aria-label="Правильно ${good}, помилок ${bad}"><i class="a" style="width:${good / n * 100}%"></i><i class="b" style="width:${bad / n * 100}%"></i></div><span class="cnt">${Math.min(answered(R) + (rev ? 0 : 1), n)} / ${n}</span></div>`;
  const last = answered(R) === n, ok = a === q.c;
  let foot;
  if (R.exam) foot = `<div class="foot"><div><button class="btn w" data-go="finish">Завершити</button><button class="btn" data-go="next" ${has ? '' : 'disabled'}>${last ? 'До результату' : 'Далі'}</button></div></div>`;
  else if (rev) foot = `<div class="foot ${ok ? 'ok' : 'no'}"><div><div class="say" role="status">${buddy(ok ? 'ok' : 'no')}<span>${ok ? 'Правильно!' : 'Помилка'}${ok ? '' : `<small>Правильна відповідь: ${q.c + 1}</small>`}</span></div><button class="btn ${ok ? 'g' : 'r'}" data-go="next" id="next">${last ? 'Результат' : 'Далі'}</button></div></div>`;
  else foot = `<div class="foot"><div><span style="color:var(--mut)">Оберіть одну відповідь</span>${n - answered(R) > 1 ? '<button class="btn w" data-go="skip">Пропустити</button>' : ''}</div></div>`;
  quiz.innerHTML = `<header class="top">${top}</header><div class="q"><small>${E(R.title)}. ${E(topicName.get(q.s))}, № ${E(q.i)}</small><h1 tabindex="-1">${E(q.q)}</h1>${pic(q)}${opts(q, a, rev)}${rev ? why(q, !ok) : ''}</div>${foot}`;
  if (R.exam) { const s = quiz.querySelector('.strip'), c = s.children[R.at]; s.scrollLeft = c.offsetLeft - s.clientWidth / 2; }
  if (rev) { $('#next').focus({ preventScroll: true }); if (!ok) requestAnimationFrame(() => $('#why')?.scrollIntoView({ block: 'nearest' })); }
  else if (!keep) { scrollTo(0, 0); quiz.querySelector('h1').focus({ preventScroll: true }); }
}
function answer(i) {
  const id = R.ids[R.at], q = byId.get(id);
  if (i >= q.a.length || (!R.exam && id in R.a)) return;
  R.a[id] = i; if (!R.exam) mark(id, i === q.c);
  save(); drawQ(true);
}
function next() {
  const n = R.ids.length;
  if (answered(R) === n) return finish();
  for (let k = 1; k <= n; k++) { const j = (R.at + k) % n; if (!(R.ids[j] in R.a)) { R.at = j; break; } }
  save(); drawQ();
}
function finish() {
  if (R.over) return;
  clearInterval(clock); $('dialog')?.remove();
  R.over = 1; R.sec = Math.round((Math.min(Date.now(), R.end || Infinity) - R.t0) / 1000);
  R.ok = R.ids.filter(i => R.a[i] === byId.get(i).c).length;
  if (R.exam) { R.ids.forEach(i => { if (i in R.a) mark(i, R.a[i] === byId.get(i).c); }); S.ex = [...S.ex, { ok: R.ok, d: new Date().toLocaleString('uk-UA', { dateStyle: 'long', timeStyle: 'short' }) }].slice(-20); }
  if (R.kind === 'ticket') { const o = S.t[R.n]; S.t[R.n] = { b: Math.max(R.ok, o?.b || 0), n: R.ids.length }; }
  S.run = null; save(); drawResult();
}
function drawResult() {
  const n = R.ids.length, bad = R.ids.filter(i => R.a[i] !== byId.get(i).c), skipped = bad.filter(i => !(i in R.a)).length, real = R.exam || R.kind === 'ticket';
  const pass = real ? bad.length <= 2 : R.ok / n >= .9;
  const title = R.exam ? pass ? 'Іспит складено' : 'Іспит не складено' : R.kind === 'ticket' ? pass ? `Квиток ${R.n} складено` : 'Поки не складено' : !bad.length ? 'Без жодної помилки' : pass ? 'Чудовий результат' : 'Є що повторити';
  const nt = R.n % tickets.length + 1;
  quiz.innerHTML = `<div class="q"><div class="res">${buddy(pass ? 'ok' : bad.length > n / 2 ? 'no' : 'think')}<h1 tabindex="-1">${title}</h1><p>${bad.length ? real && !pass ? 'Для складання дозволено не більше двох помилок. Перегляньте пояснення нижче і спробуйте ще раз.' : 'Нижче пояснення до питань, де ви помилились.' : 'Усі відповіді правильні.'}</p>
  <div class="stats"><div><b>${R.ok} / ${n}</b>правильно</div><div><b>${bad.length - skipped}</b>${plural(bad.length - skipped, 'помилка', 'помилки', 'помилок').replace(/^\d+ /, '')}${skipped ? `, ще ${skipped} без відповіді` : ''}</div><div><b>${Math.floor(R.sec / 60)}:${String(R.sec % 60).padStart(2, '0')}</b>час</div></div>
  <div class="row">${bad.length ? `<button class="btn" data-go="redo">Повторити ${qWord(bad.length)}</button>` : ''}${R.kind === 'ticket' ? `<button class="btn ${bad.length ? 'w' : ''}" data-go="ticket" data-n="${nt}">Квиток ${nt}</button>` : R.exam ? '<button class="btn w" data-go="exam">Новий іспит</button>' : ''}<button class="btn w" data-go="home">До меню</button></div></div>
  ${bad.length ? `<div class="rev"><h2>Розбір помилок</h2>${bad.map(i => { const q = byId.get(i); return `<article><h3>${E(q.q)}</h3>${pic(q)}${opts(q, R.a[i], true, 'div')}${i in R.a ? '' : '<p style="margin-top:12px;font-weight:700">Ви не відповіли на це питання.</p>'}${why(q, true).replace(' id="why"', '')}</article>`; }).join('')}</div>` : ''}</div>`;
  scrollTo(0, 0); quiz.querySelector('h1').focus({ preventScroll: true });
}
function ask(title, text, yes, act) {
  const d = document.createElement('dialog');
  d.innerHTML = `<h2>${title}</h2><p>${text}</p><div class="row"><button class="btn r" id="yes">${yes}</button><button class="btn w" id="no">Скасувати</button></div>`;
  document.body.append(d); d.onclose = () => d.remove(); d.querySelector('#no').onclick = () => d.close(); d.querySelector('#yes').onclick = () => { d.close(); act(); }; d.showModal();
}
const leave = () => { location.hash = R?.home || 'kvytky'; };
const topicDialog = s => {
  const ids = byTopic.get(s), left = ids.filter(i => !S.q[i]), d = document.createElement('dialog'), t = `Тема ${s}`;
  d.innerHTML = `<h2>${E(topicName.get(s))}</h2><p>${qWord(ids.length)}, правильних відповідей: ${ids.length - left.length}</p><div style="display:grid;gap:12px">${left.length ? `<button class="btn" data-k="left">${left.length === ids.length ? 'Почати' : 'Продовжити'}: ${qWord(Math.min(20, left.length))}</button>` : ''}${ids.length > 20 ? '<button class="btn w" data-k="rnd">20 випадкових</button>' : ''}<button class="btn w" data-k="all">Усі ${qWord(ids.length)}</button><button class="btn w" data-k="">Закрити</button></div>`;
  document.body.append(d); d.onclose = () => d.remove();
  d.onclick = e => { const k = e.target.dataset?.k; if (e.target !== d && k === undefined) return; d.close(); if (k) start({ kind: 'topic', title: t, home: 'temy', ids: k === 'left' ? left.slice(0, 20) : k === 'rnd' ? shuffle(ids).slice(0, 20) : ids }); };
  d.showModal();
};
const GO = {
  ticket: d => start({ kind: 'ticket', n: +d.n, title: `Квиток ${d.n}`, ids: tickets[d.n - 1] }),
  exam: () => start({ kind: 'exam', exam: 1, home: 'ispyt', title: 'Іспит', ids: spread(QS.map(q => q.i), 20) }),
  topic: d => topicDialog(d.s),
  mist: d => start({ kind: 'mist', home: 'pomylky', title: 'Робота над помилками', ids: shuffle(S.m.filter(i => byId.has(i) && (!d.s || byId.get(i).s === d.s))).slice(0, 20) }),
  resume: () => { location.hash = 'test'; },
  next, skip: () => { R.ids.push(...R.ids.splice(R.at, 1)); R.at = R.ids.findIndex(i => !(i in R.a)); save(); drawQ(); },
  finish: () => answered(R) === R.ids.length ? finish() : ask('Завершити іспит?', `Без відповіді ще ${qWord(R.ids.length - answered(R))}. Питання без відповіді зараховуються як помилки.`, 'Завершити', finish),
  quit: () => R.exam ? ask('Перервати іспит?', 'Ця спроба не збережеться.', 'Перервати', leave) : leave(),
  redo: () => start({ kind: 'redo', title: 'Повторення помилок', home: R.home, ids: R.ids.filter(i => R.a[i] !== byId.get(i).c) }),
  home: leave,
  reset: () => ask('Стерти прогрес?', 'Результати квитків, вивчені питання і список помилок у цьому браузері зникнуть. Повернути їх не можна.', 'Стерти', () => { S = blank(); save(); show(); })
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-go],[data-a],[data-j]'); if (!b || b.disabled) return;
  if (b.dataset.a) answer(+b.dataset.a); else if (b.dataset.j) { R.at = +b.dataset.j; save(); drawQ(); } else GO[b.dataset.go](b.dataset);
});
document.addEventListener('keydown', e => {
  if (quiz.hidden || !R || R.over || $('dialog') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (/^[1-9]$/.test(e.key)) answer(e.key - 1);
  else if (e.key === 'Enter' && !e.target.closest('button') && R.ids[R.at] in R.a) { e.preventDefault(); next(); }
});

document.body.insertAdjacentHTML('beforeend', `<footer id="ft"><div><h3>Звідки питання</h3><p>${QS.length} питань категорії B взято з <a href="https://hsc.gov.ua/" target="_blank" rel="noopener">офіційного переліку Головного сервісного центру МВС</a>, затвердженого наказом № 225 від 29.10.2025. Пояснення спираються на <a href="https://zakon.rada.gov.ua/laws/show/1306-2001-%D0%BF" target="_blank" rel="noopener">Правила дорожнього руху</a> в редакції від 19.11.2026.</p><p>В офіційному переліку питання згруповано за темами, тому нумерація квитків належить цьому сайту. Сайт неофіційний, прогрес зберігається лише у вашому браузері.</p><button data-go="reset">Стерти прогрес</button></div></footer>`);
const roadRO = new ResizeObserver(() => { if ($('#road')) drawRoad(nextTicket()); });
roadRO.observe(main);
addEventListener('hashchange', () => show(true));
const boot = d => { if (d?.run && !S.run) S.run = d.run; show(); };
window.claude?.hot?.snapshot?.(() => ({ run: R && !R.over ? R : S.run }));
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data);
}
