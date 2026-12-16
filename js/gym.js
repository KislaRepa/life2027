/* ---------- GYM LOG: exercises with sets, body weight, history per exercise ---------- */
let gymDay = todayK(), gymHist = null, gymLib = null, gymFilter = null;
const gd = {name: '', muscles: []};   // add-exercise draft
const MUSCLES = ['Chest','Back','Shoulders','Biceps','Triceps','Legs','Glutes','Core','Full body','Cardio'];
const norm = s => s.trim().toLowerCase();

function gday(k, create){ let d = S.gym.days[k]; if (!d && create) d = S.gym.days[k] = {ex: []}; return d; }
function cleanDay(k){ const d = S.gym.days[k]; if (d && !d.ex.length && !d.note) delete S.gym.days[k]; }
const findEx = id => gday(gymDay)?.ex.find(x => x.id === id);

// every past/future session of an exercise, newest first: [[date, exercise], ...]
function exHistory(name, skipDay){
  const n = norm(name), out = [];
  Object.keys(S.gym.days).sort().reverse().forEach(k => {
    if (k === skipDay) return;
    S.gym.days[k].ex.forEach(x => { if (norm(x.name) === n) out.push([k, x]); });
  });
  return out;
}
// "3×8 @ 60 kg, 1×6 @ 65 kg"
function setsText(sets){
  const g = [];
  sets.forEach(s => { const l = g.at(-1); if (l && l.kg === s.kg && l.r === s.r) l.n++; else g.push({...s, n: 1}); });
  return g.map(x => `${x.n}×${x.r ?? '?'}${x.kg != null ? ` @ ${x.kg} kg` : ''}`).join(', ') || 'no sets';
}
// heaviest weight used; null for bodyweight exercises (no kg or 0 kg)
const bestKg = sets => { const v = sets.map(s => s.kg).filter(x => x); return v.length ? Math.max(...v) : null; };

function histList(hist){
  return hist.map(([k, x]) => `<div class="list-row"><div>
      <button class="link" data-act="gymGo" data-v="${k}">${fmtD(k, {weekday:'short', day:'numeric', month:'short', year:'numeric'})}</button>
      <small>${setsText(x.sets)}</small></div>
      ${bestKg(x.sets) != null ? `<b>${bestKg(x.sets)} kg</b>` : ''}</div>`).join('');
}
function exBlock(x){
  const hist = exHistory(x.name, gymDay), prev = hist.find(([k]) => k < gymDay), open = gymHist === norm(x.name);
  return `<div class="ex">
    <div class="row between"><b>${esc(x.name)}</b><button class="x" data-act="exDel" data-id="${x.id}" aria-label="Remove exercise">×</button></div>
    ${x.muscles?.length ? `<div class="tags">${x.muscles.map(m => `<span class="tag">${m}</span>`).join('')}</div>` : ''}
    <div class="sets"><span class="h center">Set</span><span class="h">kg</span><span class="h">Reps</span><span></span>
      ${x.sets.map((s,i) => `<span class="n">${i+1}</span>
        <input type="number" inputmode="decimal" step="0.5" data-inp="set" data-ex="${x.id}" data-i="${i}" data-k="kg" value="${s.kg ?? ''}">
        <input type="number" inputmode="numeric" data-inp="set" data-ex="${x.id}" data-i="${i}" data-k="r" value="${s.r ?? ''}">
        <button class="x" data-act="setDel" data-ex="${x.id}" data-i="${i}" aria-label="Remove set">×</button>`).join('')}
    </div>
    <button class="link" data-act="setAdd" data-ex="${x.id}">+ Add set</button>
    <div class="hint">${prev ? `Last time (${fmtD(prev[0])}): ${setsText(prev[1].sets)}` : 'First time logging this exercise.'}</div>
    ${hist.length ? `<button class="link" data-act="exHist" data-v="${esc(norm(x.name))}" style="margin-top:6px">${open ? 'Hide history' : `Show history (${hist.length})`}</button>${open ? histList(hist) : ''}` : ''}
  </div>`;
}
function weightChart(ks){
  const v = ks.map(k => S.gym.weight[k]), min = Math.min(...v), max = Math.max(...v);
  return `<div class="bars" style="margin-top:12px">${ks.map((k,i) => { const d = parse(k);
    return `<div class="bar"><b>${v[i]}</b><i style="height:${15 + 85 * (v[i] - min) / ((max - min) || 1)}%"></i><em>${d.getDate()}.${d.getMonth()+1}</em></div>`; }).join('')}</div>`;
}

VIEWS.gym = {label: 'Gym', icon: '🏋️', render(){
  const isT = gymDay === todayK(), day = gday(gymDay) || {ex: []};
  const w = S.gym.weight[gymDay], wks = Object.keys(S.gym.weight).sort();
  const prevW = wks.filter(k => k < gymDay).at(-1);
  const lib = {};
  Object.keys(S.gym.days).sort().forEach(k => S.gym.days[k].ex.forEach(x => {
    const n = norm(x.name), e = lib[n] ||= {name: x.name, count: 0, last: k, best: null, muscles: new Set()};
    e.count++; e.last = k; e.name = x.name;
    (x.muscles || []).forEach(m => e.muscles.add(m));
    const b = bestKg(x.sets); if (b != null && (e.best == null || b > e.best)) e.best = b;
  }));
  const libAll = Object.entries(lib).sort((a,b) => b[1].last.localeCompare(a[1].last));
  const usedMuscles = MUSCLES.filter(m => libAll.some(([,e]) => e.muscles.has(m)));
  const libList = libAll.filter(([,e]) => !gymFilter || e.muscles.has(gymFilter));
  return `
  ${navBar(fmtD(gymDay, {weekday:'long', day:'numeric', month:'long'}), isT ? 'Today' : `<button class="link" data-act="gymToday">Back to today</button>`, 'gymNav', isT)}

  <div class="card"><h2>Workout${day.ex.length ? ` · ${day.ex.length} exercise${day.ex.length > 1 ? 's' : ''}` : ''}</h2>
    ${day.ex.map(exBlock).join('') || '<div class="hint" style="margin:0 0 4px">No exercises yet for this day.</div>'}
    <form data-form="exAdd" style="border-top:1px solid var(--line);margin-top:8px;padding-top:4px">
      <div class="lbl" style="margin-top:12px">Add exercise</div>
      <input list="exlist" id="exNew" data-inp="gd" data-k="name" value="${esc(gd.name)}" placeholder="e.g. Bench press" autocomplete="off">
      <datalist id="exlist">${libList.map(([,e]) => `<option value="${esc(e.name)}">`).join('')}</datalist>
      <div class="lbl">Muscles</div>
      <div class="chips">${MUSCLES.map(m => `<button type="button" class="chip sm${gd.muscles.includes(m) ? ' on' : ''}" data-act="gdMuscle" data-v="${m}">${m}</button>`).join('')}</div>
      <button class="btn wide" style="margin:12px 0 0">Add exercise</button>
      <div class="hint">Done it before? Your last sets and muscles are copied in, so just adjust the numbers.</div>
    </form>
    <div class="lbl">Notes</div>
    <textarea data-inp="gymNote" placeholder="How did it feel?">${esc(day.note)}</textarea>
  </div>

  <div class="card"><h2>Body weight</h2>
    <div class="row"><input type="number" inputmode="decimal" step="0.1" data-chg="weight" value="${w ?? ''}" placeholder="Weight on this day"><span class="unit">kg</span></div>
    ${prevW ? `<div class="hint">Previous: ${S.gym.weight[prevW]} kg on ${fmtD(prevW)}${w != null ? ` · change ${w - S.gym.weight[prevW] > 0 ? '+' : ''}${f1(w - S.gym.weight[prevW])} kg` : ''}</div>` : ''}
    ${wks.length > 1 ? weightChart(wks.slice(-10)) : ''}
    <div class="hint">Weigh yourself once a week, same day and time.</div>
  </div>

  ${libAll.length ? `<div class="card"><h2>All exercises · ${libList.length}${gymFilter ? ` of ${libAll.length}` : ''}</h2>
    ${usedMuscles.length ? `<div class="chips" style="margin-bottom:8px">
      <button class="chip sm${!gymFilter ? ' on' : ''}" data-act="gymFilter" data-v="">All</button>
      ${usedMuscles.map(m => `<button class="chip sm${gymFilter === m ? ' on' : ''}" data-act="gymFilter" data-v="${m}">${m}</button>`).join('')}</div>` : ''}
    ${libList.map(([n, e]) => `<div class="list-row" data-act="libHist" data-v="${esc(n)}" style="cursor:pointer">
      <div><b>${esc(e.name)}</b><small>${[...e.muscles].join(', ') || 'no muscle group'} · ${e.count}× · last ${fmtD(e.last)}${e.best != null ? ` · best ${e.best} kg` : ''}</small></div><span class="hint" style="margin:0">${gymLib === n ? '▲' : '▼'}</span></div>
      ${gymLib === n ? histList(exHistory(e.name)) : ''}`).join('')}
  </div>` : ''}`;
}};

ACT.gymNav = el => { const n = key(addDays(parse(gymDay), +el.dataset.d)); if (n <= todayK()){ gymDay = n; gymHist = null; } };
ACT.gymToday = () => { gymDay = todayK(); };
ACT.gymGo = el => { gymDay = el.dataset.v; tab = 'gym'; gymHist = null; scrollTo(0,0); };
ACT.gdMuscle = el => { const m = el.dataset.v; gd.muscles = gd.muscles.includes(m) ? gd.muscles.filter(x => x !== m) : [...gd.muscles, m]; };
INP.gd = el => { gd[el.dataset.k] = el.value; };
FORM.exAdd = () => {
  const name = gd.name.trim(); if (!name) return false;
  const prev = exHistory(name, gymDay).find(([k]) => k < gymDay)?.[1];
  gday(gymDay, true).ex.push({
    id: uid(), name: prev?.name || name,
    muscles: gd.muscles.length ? gd.muscles : (prev?.muscles || []),
    sets: prev ? prev.sets.map(s => ({...s})) : [{kg: null, r: null}]
  });
  if (!S.days[gymDay]?.train) setDay(gymDay, 'train', 'gym');   // also marks training on the Today tab
  gd.name = ''; gd.muscles = [];
};
ACT.exDel = el => {
  if (!confirm('Remove this exercise from the workout?')) return false;
  const d = gday(gymDay); d.ex = d.ex.filter(x => x.id !== el.dataset.id); cleanDay(gymDay); save();
};
ACT.exHist = el => { gymHist = gymHist === el.dataset.v ? null : el.dataset.v; };
ACT.gymFilter = el => { gymFilter = el.dataset.v || null; gymLib = null; };
ACT.libHist = el => { gymLib = gymLib === el.dataset.v ? null : el.dataset.v; };
ACT.setAdd = el => { const x = findEx(el.dataset.ex), l = x.sets.at(-1); x.sets.push(l ? {...l} : {kg: null, r: null}); save(); };
ACT.setDel = el => { findEx(el.dataset.ex).sets.splice(+el.dataset.i, 1); save(); };
INP.set = el => { const x = findEx(el.dataset.ex); if (x){ x.sets[+el.dataset.i][el.dataset.k] = num(el.value); save(); } };
INP.gymNote = el => { const d = gday(gymDay, true); if (el.value.trim()) d.note = el.value; else delete d.note; cleanDay(gymDay); save(); };
CHG.weight = el => { const v = num(el.value); if (v == null) delete S.gym.weight[gymDay]; else S.gym.weight[gymDay] = v; save(); };
