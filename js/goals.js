/* ---------- GOALS: yearly goals, quarter focus, weekly review ---------- */
let rweek = key(monday(new Date()));

function goalList(){ const g = S.goals[GY] || (S.goals[GY] = []); while (g.length < 3) g.push(''); return g; }

VIEWS.goals = {label: 'Goals', icon: '◎', render(){
  const g = goalList();
  const m = parse(rweek), s = summarize([...Array(7)].map((_,i) => key(addDays(m, i))));
  const r = S.reviews[rweek] || {}, thisWeek = rweek === key(monday(new Date()));
  return `
  <h1 class="title">Goals</h1>
  <div class="card"><h2>My goals for ${GY}</h2>
    ${g.map((v,i) => `<div class="form-row"><input data-inp="goal" data-i="${i}" value="${esc(v)}" placeholder="Goal ${i+1}">${i >= 3 ? `<button class="x" data-act="goalDel" data-i="${i}" aria-label="Remove goal">×</button>` : ''}</div>`).join('')}
    <button class="link" data-act="goalAdd" style="margin-top:12px">+ Add goal</button>
  </div>
  <div class="card"><h2>Quarter focus</h2>
    ${[1,2,3,4].map(q => `<div class="lbl">Q${q}</div><input data-inp="path" data-p="focus.${GY}-Q${q}" value="${esc(S.focus[`${GY}-Q${q}`])}" placeholder="One theme for Q${q}">`).join('')}
  </div>
  <div class="card"><h2>Weekly review</h2>
    ${navBar(`Week of ${fmtD(rweek, {day:'numeric', month:'short'})}`, thisWeek ? 'This week' : '', 'rw', thisWeek)}
    <div class="tiles" style="margin-bottom:12px">
      <div class="tile"><b>${s.logged}/7</b><small>logged</small></div>
      <div class="tile"><b>${s.workouts}</b><small>workouts</small></div>
      <div class="tile"><b>${f1(s.sleep)}</b><small>avg sleep h</small></div>
    </div>
    <div class="lbl">What went well?</div><textarea data-inp="path" data-p="reviews.${rweek}.good">${esc(r.good)}</textarea>
    <div class="lbl">What didn't?</div><textarea data-inp="path" data-p="reviews.${rweek}.bad">${esc(r.bad)}</textarea>
    <div class="lbl">One thing I'll change next week</div><textarea data-inp="path" data-p="reviews.${rweek}.change">${esc(r.change)}</textarea>
  </div>`;
}};
INP.goal = el => { goalList()[+el.dataset.i] = el.value; save(); };
ACT.goalAdd = () => { const g = goalList(); g.push(''); save(); refocus = `[data-inp="goal"][data-i="${g.length-1}"]`; };
ACT.goalDel = el => { goalList().splice(+el.dataset.i, 1); save(); };
ACT.rw = el => { rweek = key(addDays(parse(rweek), 7 * el.dataset.d)); };
