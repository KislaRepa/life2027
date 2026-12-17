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

/* food log: list of what I ate; daily calories = sum of the list */
const fdd = {name: '', kcal: ''};   // add-food draft
const foodKey = s => s.trim().toLowerCase();
function knownFoods(){   // last used kcal for every food name ever logged
  const m = {};
  Object.keys(S.days).sort().forEach(k => (S.days[k].foods || []).forEach(f => { m[foodKey(f.name)] = {name: f.name, kcal: f.kcal}; }));
  return m;
}
function foodCard(e){
  const foods = e.foods || [], known = Object.values(knownFoods());
  return `<div class="card"><h2>Food</h2>${chips('food', FOOD, e.food)}
    <div class="lbl">What I ate</div>
    ${foods.map(f => `<div class="list-row" style="padding:8px 0"><span>${esc(f.name)}</span>
      <span class="row" style="gap:2px;white-space:nowrap">${f.kcal ?? '–'} kcal<button class="x" data-act="foodDel" data-id="${f.id}" aria-label="Remove">×</button></span></div>`).join('')}
    <form data-form="foodAdd" class="form-row" style="${foods.length ? '' : 'margin-top:0'}">
      <input id="foodName" list="foodlist" data-inp="foodName" value="${esc(fdd.name)}" placeholder="e.g. Oatmeal" autocomplete="off" style="flex:2">
      <input id="foodKcal" type="number" inputmode="numeric" min="0" data-inp="foodKcal" value="${esc(fdd.kcal)}" placeholder="kcal" style="flex:1">
      <button class="btn">Add</button>
    </form>
    <datalist id="foodlist">${known.map(f => `<option value="${esc(f.name)}">`).join('')}</datalist>
    ${foods.length
      ? `<div class="row between" style="margin-top:12px"><span class="lbl" style="margin:0">Total calories</span><b style="font-size:20px">${e.kcal ?? 0} kcal</b></div>`
      : `<div class="lbl">Calories (or type the day's total here)</div>
         <input type="number" inputmode="numeric" min="0" data-inp="day" data-f="kcal" value="${e.kcal ?? ''}" placeholder="e.g. 2200">`}
    <div id="kcalGoal">${goalBox(e.kcal)}</div>
  </div>`;
}
/* daily calorie goal (one setting for all days, editable) */
let goalEdit = false;
function goalBox(kcal){
  const g = S.kcalGoal;
  if (goalEdit || !g) return `<div class="lbl">Daily calorie goal</div>
    <form data-form="goalSet" class="form-row" style="margin-top:0">
      <input id="goalInp" type="number" inputmode="numeric" min="0" data-chg="kcalGoal" value="${g ?? ''}" placeholder="e.g. 2400" style="flex:1">
      <button class="btn">${g ? 'Done' : 'Set'}</button></form>`;
  const k = kcal || 0, left = g - k, pct = Math.min(100, k / g * 100);
  return `<div class="row between" style="margin-top:12px">
      <span class="lbl" style="margin:0">Goal ${g} kcal · <button class="link" data-act="goalEdit">Edit</button></span>
      <b class="${left < 0 ? 'red' : 'pos'}">${left < 0 ? `${-left} over` : `${left} left`}</b></div>
    <div class="hbar"><i style="width:${pct}%;${left < 0 ? 'background:var(--red)' : ''}"></i></div>`;
}
CHG.kcalGoal = el => { S.kcalGoal = num(el.value) || null; save(); return false; };   // keep typed value even without "Set"
FORM.goalSet = () => { S.kcalGoal = num(document.getElementById('goalInp').value) || null; goalEdit = false; };
ACT.goalEdit = () => { goalEdit = true; refocus = '#goalInp'; };
function setFoods(list){
  setF('foods', list.length ? list : null);
  setF('kcal', list.length ? list.reduce((a,f) => a + (f.kcal || 0), 0) : null);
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

  ${foodCard(e)}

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
INP.day = el => {
  setF(el.dataset.f, el.type === 'number' ? num(el.value) : el.value.trim());
  if (el.dataset.f === 'kcal' && !goalEdit && S.kcalGoal) document.getElementById('kcalGoal').innerHTML = goalBox(S.days[cur]?.kcal);
};

INP.foodName = el => {   // known food → fill in its calories
  fdd.name = el.value;
  const k = knownFoods()[foodKey(el.value)];
  if (k && k.kcal != null){ fdd.kcal = k.kcal; document.getElementById('foodKcal').value = k.kcal; }
};
INP.foodKcal = el => { fdd.kcal = el.value; };
FORM.foodAdd = () => {
  const name = fdd.name.trim(); if (!name) return false;
  setFoods([...(S.days[cur]?.foods || []), {id: uid(), name, kcal: num(fdd.kcal)}]);
  fdd.name = ''; fdd.kcal = ''; refocus = '#foodName';
};
ACT.foodDel = el => { setFoods((S.days[cur]?.foods || []).filter(f => f.id !== el.dataset.id)); };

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
