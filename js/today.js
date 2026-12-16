/* ---------- TODAY: daily check-in ---------- */
let cur = todayK(), editHabits = false;
const TRAIN = [['rest','Rest'],['gym','Gym'],['run','Run'],['cardio','Cardio'],['sport','Sport'],['mobility','Yoga/Stretch'],['other','Other']];
const FOOD = [['clean','Clean'],['ok','OK'],['bad','Bad']];
const GLASS = 0.25;               // litres per glass of water
const STEP = {sleepH: 0.5, water: 1};

const isWorkout = e => !!e && !!e.train && e.train !== 'rest';
const logged = k => { const e = S.days[k]; return !!e && Object.keys(e).length > 0; };
function setDay(k, f, v){
  const e = S.days[k] || (S.days[k] = {});
  if (v === '' || v == null || Number.isNaN(v)) delete e[f]; else e[f] = v;
  if (!Object.keys(e).length) delete S.days[k];
  save();
}
const setF = (f, v) => setDay(cur, f, v);

function streak(){
  let d = new Date(); if (!logged(key(d))) d = addDays(d, -1);
  let n = 0; while (logged(key(d))) { n++; d = addDays(d, -1); }
  return n;
}
const quarterFocus = d => S.focus[`${d.getFullYear()}-Q${Math.floor(d.getMonth()/3)+1}`];

function chips(field, opts, val, isNum){
  return `<div class="chips">${opts.map(([v,l]) =>
    `<button class="chip${val == v ? ' on' : ''}" data-act="set" data-f="${field}" data-v="${v}"${isNum ? ' data-n="1"' : ''}>${l}</button>`).join('')}</div>`;
}
const scale = (field, val) => chips(field, [1,2,3,4,5].map(n => [n,n]), val, true);
function stepper(f, val, unit){
  return `<div class="row between">
    <button class="icon" data-act="step" data-f="${f}" data-d="-${STEP[f]}">−</button>
    <div class="big">${val ?? '–'}<span class="unit"> ${unit}</span></div>
    <button class="icon" data-act="step" data-f="${f}" data-d="${STEP[f]}">+</button></div>`;
}

function habitsCard(e){
  const h = S.habits, done = e.habits || {};
  if (editHabits) return `<div class="card">
    <div class="head"><h2>Edit habits</h2><button class="link" data-act="habitEdit">Done</button></div>
    ${h.map(x => `<div class="form-row"><input data-inp="habitName" data-id="${x.id}" value="${esc(x.name)}"><button class="x" data-act="habitDel" data-id="${x.id}" aria-label="Remove">×</button></div>`).join('')}
    <form data-form="habitAdd" class="form-row"><input id="habitNew" name="text" placeholder="New habit…" autocomplete="off"><button class="btn">Add</button></form>
  </div>`;
  const n = h.filter(x => done[x.id]).length;
  return `<div class="card">
    <div class="head"><h2>Habits · ${n}/${h.length}</h2><button class="link" data-act="habitEdit">Edit</button></div>
    ${h.length ? h.map(x => `<button class="check${done[x.id] ? ' on' : ''}" data-act="habit" data-id="${x.id}"><i></i>${esc(x.name)}</button>`).join('')
               : '<div class="hint">No habits yet. Tap Edit to add some.</div>'}
  </div>`;
}

VIEWS.today = {label: 'Today', icon: '✓', render(){
  const d = parse(cur), e = S.days[cur] || {}, isT = cur === todayK();
  const wk = [...Array(7)].map((_,i) => key(addDays(monday(d), i))).filter(k => isWorkout(S.days[k])).length;
  const qf = quarterFocus(d);
  return `
  ${navBar(fmtD(cur, {weekday:'long', day:'numeric', month:'long'}), isT ? 'Today' : `<button class="link" data-act="dayToday">Back to today</button>`, 'dayNav', isT)}
  <div class="pills"><div class="pill">🔥 ${streak()} day streak</div><div class="pill">💪 ${wk} workouts this week</div></div>
  <div class="focus">${qf ? `Quarter focus: <b>${esc(qf)}</b>` : `<button class="link" data-act="tab" data-v="goals">Set your ${GY} goals →</button>`}</div>

  <div class="card"><h2>Sleep</h2>${stepper('sleepH', e.sleepH, 'h')}
    <div class="lbl">Quality</div>${scale('sleepQ', e.sleepQ)}</div>

  <div class="card"><h2>Training</h2>${chips('train', TRAIN, e.train)}
    ${isWorkout(e) ? `<div class="lbl">Minutes</div><input type="number" inputmode="numeric" min="0" data-inp="day" data-f="trainMin" value="${e.trainMin ?? ''}" placeholder="e.g. 45">` : ''}</div>

  <div class="card"><h2>Food</h2>${chips('food', FOOD, e.food)}
    <div class="lbl">Calories (optional)</div>
    <input type="number" inputmode="numeric" min="0" data-inp="day" data-f="kcal" value="${e.kcal ?? ''}" placeholder="e.g. 2200"></div>

  <div class="card"><h2>How I felt</h2>
    <div class="lbl">Energy</div>${scale('energy', e.energy)}
    <div class="lbl">Mood</div>${scale('mood', e.mood)}</div>

  <div class="card"><h2>One win today</h2>
    <input type="text" data-inp="day" data-f="win" value="${esc(e.win)}" placeholder="Something I did well…"></div>

  <div class="card"><h2>Steps & water</h2>
    <div class="lbl">Steps</div>
    <input type="number" inputmode="numeric" min="0" data-inp="day" data-f="steps" value="${e.steps ?? ''}" placeholder="e.g. 8500">
    <div class="lbl">Water (1 glass = ${GLASS} l)</div>${stepper('water', e.water, 'glasses')}
    ${e.water ? `<div class="hint center">≈ ${f1(e.water * GLASS, 2)} l</div>` : ''}</div>

  ${habitsCard(e)}
  <div class="hint center">Saved automatically on this phone.</div>`;
}};

ACT.set = el => { const d = el.dataset, v = d.n ? +d.v : d.v; setF(d.f, S.days[cur]?.[d.f] === v ? null : v); };
ACT.step = el => {
  const f = el.dataset.f, d = +el.dataset.d, old = S.days[cur]?.[f];
  const max = f === 'sleepH' ? 14 : 40;
  setF(f, old == null ? (f === 'sleepH' ? 7 : Math.max(0, d)) : Math.min(max, Math.max(0, old + d)));
};
ACT.dayNav = el => { const n = key(addDays(parse(cur), +el.dataset.d)); if (n <= todayK()) cur = n; };
ACT.dayToday = () => { cur = todayK(); };
INP.day = el => setF(el.dataset.f, el.type === 'number' ? num(el.value) : el.value.trim());

ACT.habit = el => {
  const h = {...(S.days[cur]?.habits || {})}, id = el.dataset.id;
  if (h[id]) delete h[id]; else h[id] = 1;
  setF('habits', Object.keys(h).length ? h : null);
};
ACT.habitEdit = () => { editHabits = !editHabits; };
ACT.habitDel = el => {
  if (!confirm('Remove this habit? Past check-ins stay saved.')) return false;
  S.habits = S.habits.filter(h => h.id !== el.dataset.id); save();
};
INP.habitName = el => { const h = S.habits.find(x => x.id === el.dataset.id); if (h){ h.name = el.value; save(); } };
FORM.habitAdd = f => {
  const n = f.elements.text.value.trim(); if (!n) return false;
  S.habits.push({id: uid(), name: n}); refocus = '#habitNew';
};
