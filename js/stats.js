/* ---------- STATS ---------- */
let statN = 7, statFrom = key(addDays(new Date(), -29)), statTo = todayK();

function rangeKeys(a, b){
  if (a > b) [a, b] = [b, a];
  const out = []; let d = parse(a); const end = parse(b);
  while (d <= end && out.length < 3700){ out.push(key(d)); d = addDays(d, 1); }
  return out;
}
function summarize(keys){
  const es = keys.map(k => S.days[k]).filter(Boolean);
  const avg = f => { const v = es.map(e => e[f]).filter(x => typeof x === 'number'); return v.length ? v.reduce((a,b) => a+b, 0) / v.length : null; };
  const ids = S.habits.map(h => h.id);
  return {
    logged: es.length, total: keys.length,
    workouts: es.filter(isWorkout).length,
    minutes: es.filter(isWorkout).reduce((a,e) => a + (e.trainMin || 0), 0),
    sleep: avg('sleepH'), sleepQ: avg('sleepQ'), energy: avg('energy'), mood: avg('mood'), kcal: avg('kcal'),
    steps: avg('steps'), water: avg('water'),
    clean: es.filter(e => e.food === 'clean').length,
    habits: ids.length && es.length ? es.reduce((a,e) => a + ids.filter(i => e.habits?.[i]).length, 0) / (ids.length * es.length) * 100 : null
  };
}
function bars(items, max, lowFn){
  return `<div class="bars">${items.map(([lab, v]) =>
    `<div class="bar"><i class="${lowFn && v != null && lowFn(v) ? 'lo' : ''}" style="height:${v ? Math.min(100, v/max*100) : 0}%"></i><em>${lab}</em></div>`).join('')}</div>`;
}

VIEWS.stats = {label: 'Stats', icon: '↗', render(){
  const now = new Date();
  const keys = statN === 'custom' ? rangeKeys(statFrom, statTo) : [...Array(statN)].map((_,i) => key(addDays(now, -i)));
  const s = summarize(keys);
  const sl = [...Array(14)].map((_,i) => { const d = addDays(now, i-13); return [d.toLocaleDateString('en-GB', {weekday:'narrow'}), S.days[key(d)]?.sleepH]; });
  const wk = [...Array(8)].map((_,i) => { const m = addDays(monday(now), (i-7)*7); return [`${m.getDate()}.${m.getMonth()+1}`, summarize([...Array(7)].map((_,j) => key(addDays(m,j)))).minutes]; });
  const maxW = Math.max(60, ...wk.map(w => w[1]));
  return `
  <h1 class="title">Stats</h1>
  <div class="seg">${[[7,'7 days'],[30,'30 days'],[90,'90 days'],['custom','Custom']].map(([n,l]) =>
    `<button class="chip${statN === n ? ' on' : ''}" data-act="statN" data-v="${n}">${l}</button>`).join('')}</div>
  ${statN === 'custom' ? `<div class="card"><div class="form-row" style="margin:0">
      <div style="flex:1"><div class="lbl">From</div><input type="date" data-chg="statFrom" value="${statFrom}" max="${todayK()}"></div>
      <div style="flex:1"><div class="lbl">To</div><input type="date" data-chg="statTo" value="${statTo}" max="${todayK()}"></div>
    </div><div class="hint">${keys.length} days</div></div>` : ''}
  <div class="card"><div class="tiles">
    <div class="tile"><b>${s.logged}/${s.total}</b><small>days logged</small></div>
    <div class="tile"><b>${s.workouts}</b><small>workouts</small></div>
    <div class="tile"><b>${s.minutes}</b><small>training min</small></div>
    <div class="tile"><b>${f1(s.sleep)}</b><small>avg sleep h</small></div>
    <div class="tile"><b>${f1(s.sleepQ)}</b><small>sleep quality</small></div>
    <div class="tile"><b>${s.clean}</b><small>clean-food days</small></div>
    <div class="tile"><b>${f1(s.energy)}</b><small>avg energy</small></div>
    <div class="tile"><b>${f1(s.mood)}</b><small>avg mood</small></div>
    <div class="tile"><b>${f1(s.kcal, 0)}</b><small>avg kcal</small></div>
    <div class="tile"><b>${s.steps == null ? '–' : Math.round(s.steps).toLocaleString('sl-SI')}</b><small>avg steps</small></div>
    <div class="tile"><b>${s.water == null ? '–' : f1(s.water * GLASS)}</b><small>avg water l</small></div>
    <div class="tile"><b>${s.habits == null ? '–' : Math.round(s.habits) + '%'}</b><small>habits done</small></div>
  </div></div>
  <div class="card"><h2>Sleep · last 14 days</h2>${bars(sl, 10, v => v < 7)}<div class="hint">Orange = under 7 hours.</div></div>
  <div class="card"><h2>Training minutes · per week</h2>${bars(wk, maxW)}</div>`;
}};
ACT.statN = el => { statN = el.dataset.v === 'custom' ? 'custom' : +el.dataset.v; };
CHG.statFrom = el => { if (el.value) statFrom = el.value; };
CHG.statTo = el => { if (el.value) statTo = el.value; };
