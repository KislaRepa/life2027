/* ---------- YEAR: heatmap ---------- */
let year = GY;

// one point each: 7h+ sleep, a workout, clean food, energy or mood 4+
function score(e){
  if (!e) return -1;
  let s = 0;
  if (e.sleepH >= 7) s++;
  if (isWorkout(e)) s++;
  if (e.food === 'clean') s++;
  if ((e.energy || 0) >= 4 || (e.mood || 0) >= 4) s++;
  return s;
}

VIEWS.year = {label: 'Year', icon: '▦', render(){
  const tk = todayK(), months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  let cells = '';
  months.forEach((m, mi) => {
    cells += `<div class="m">${m}</div>`;
    const dim = new Date(year, mi+1, 0).getDate();
    for (let d = 1; d <= 31; d++){
      if (d > dim){ cells += `<div class="c x"></div>`; continue; }
      const k = `${year}-${pad(mi+1)}-${pad(d)}`;
      if (k > tk){ cells += `<div class="c f"></div>`; continue; }
      const s = score(S.days[k]);
      cells += `<div class="c${s >= 0 ? ' s'+s : ''}${k === tk ? ' t' : ''}" data-act="openDay" data-v="${k}" title="${k}"></div>`;
    }
  });
  const sm = summarize(Object.keys(S.days).filter(k => k.startsWith(year + '-')));
  return `
  ${navBar(year, '', 'yr')}
  <div class="card"><div class="heat">${cells}</div>
    <div class="legend">Less <div class="c"></div><div class="c s0"></div><div class="c s1"></div><div class="c s2"></div><div class="c s3"></div><div class="c s4"></div> More</div>
    <div class="hint">One point each for: 7h+ sleep · a workout · clean food · energy or mood 4+. Tap a day to edit it.</div>
  </div>
  <div class="card"><h2>${year} so far</h2><div class="tiles">
    <div class="tile"><b>${sm.logged}</b><small>days logged</small></div>
    <div class="tile"><b>${sm.workouts}</b><small>workouts</small></div>
    <div class="tile"><b>${f1(sm.sleep)}</b><small>avg sleep h</small></div>
  </div></div>`;
}};
ACT.yr = el => { year += +el.dataset.d; };
ACT.openDay = el => { cur = el.dataset.v; tab = 'today'; scrollTo(0,0); };
