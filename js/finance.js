/* ---------- FINANCE: monthly income, costs by category, money moved to the safe ---------- */
let finMonth = todayK().slice(0,7), finType = 'cost', finCat = null, editCats = false;
let finView = 'month', finYear = new Date().getFullYear();
const fd = {amount: '', note: '', date: '', fixed: false};   // add-form draft (survives re-renders)
const FTYPES = [['cost','Cost'], ['income','Income'], ['save','To safe'], ['take','From safe']];
const TLABEL = Object.fromEntries(FTYPES);

const monthTx = m => S.fin.tx.filter(t => t.date.startsWith(m));
function finSum(list){ const s = {income: 0, cost: 0, save: 0, take: 0}; list.forEach(t => s[t.type] += t.amount); return s; }
function monthAdd(m, n){ const d = parse(m + '-01'); d.setMonth(d.getMonth() + n); return key(d).slice(0,7); }
const finDefDate = () => finMonth === todayK().slice(0,7) ? todayK() : finMonth + '-01';

function catEditor(){
  return `${S.fin.cats.map((c,i) => `<div class="form-row"><input data-chg="catName" data-i="${i}" value="${esc(c)}"><button type="button" class="x" data-act="catDel" data-i="${i}" aria-label="Remove">×</button></div>`).join('')}
    <div class="form-row"><input id="catNew" placeholder="New category…"><button type="button" class="btn sec" data-act="catAdd">Add</button></div>`;
}

const finSeg = () => `<div class="seg">${[['month','Month'],['year','Year recap']].map(([v,l]) =>
  `<button class="chip${finView === v ? ' on' : ''}" data-act="finView" data-v="${v}">${l}</button>`).join('')}</div>`;

function catBreakdown(list, title){
  const byCat = {}; list.filter(t => t.type === 'cost').forEach(t => byCat[t.cat] = (byCat[t.cat] || 0) + t.amount);
  const cats = Object.entries(byCat).sort((a,b) => b[1] - a[1]), total = cats.reduce((a,c) => a + c[1], 0);
  return cats.length ? `<div class="card"><h2>${title}</h2>
    ${cats.map(([c,v]) => `<div style="margin-bottom:10px"><div class="row between"><span>${esc(c)}</span><span>${money(v)} <span class="hint">${Math.round(v / total * 100)}%</span></span></div>
      <div class="hbar"><i style="width:${v / cats[0][1] * 100}%"></i></div></div>`).join('')}
  </div>` : '';
}

function finYearView(){
  const y = finYear, list = S.fin.tx.filter(t => t.date.startsWith(y + '-'));
  const s = finSum(list), left = s.income - s.cost - s.save + s.take;
  const months = [...Array(12)].map((_,i) => {
    const m = `${y}-${pad(i+1)}`, ml = monthTx(m), ms = finSum(ml);
    return {m, n: ml.length, ...ms, left: ms.income - ms.cost - ms.save + ms.take};
  });
  const active = months.filter(x => x.n), maxC = Math.max(1, ...months.map(x => x.cost));
  const avg = v => active.length ? v / active.length : 0;
  return `${finSeg()}
  ${navBar(y, active.length ? `${active.length} month${active.length > 1 ? 's' : ''} with entries` : '', 'finYr')}
  <div class="card"><div class="tiles two">
    <div class="tile"><b class="pos">${money(s.income)}</b><small>income</small></div>
    <div class="tile"><b>${money(s.cost)}</b><small>costs</small></div>
    <div class="tile"><b>${money(s.save - s.take)}</b><small>moved to safe</small></div>
    <div class="tile"><b class="${left < 0 ? 'red' : 'pos'}">${money(left)}</b><small>left over</small></div>
  </div>
  <div class="hint">Per month on average: income <b style="color:var(--text)">${money(avg(s.income))}</b> · costs <b style="color:var(--text)">${money(avg(s.cost))}</b> · saved <b style="color:var(--text)">${money(avg(s.save - s.take))}</b></div></div>

  <div class="card"><h2>Costs per month</h2>
    <div class="bars">${months.map(x => `<div class="bar"><i style="height:${x.cost / maxC * 100}%"></i><em>${parse(x.m + '-01').toLocaleDateString('en-GB', {month:'narrow'})}</em></div>`).join('')}</div>
  </div>

  ${catBreakdown(list, `Costs by category · ${y}`)}

  <div class="card"><h2>Month by month</h2>
    ${active.map(x => `<div class="list-row" data-act="finOpen" data-v="${x.m}" style="cursor:pointer">
      <div><b>${parse(x.m + '-01').toLocaleDateString('en-GB', {month:'long'})}</b>
        <small>+${money(x.income)} · −${money(x.cost)}${x.save - x.take ? ` · safe ${money(x.save - x.take)}` : ''}</small></div>
      <b class="${x.left < 0 ? 'red' : 'pos'}">${money(x.left)}</b></div>`).join('') || '<div class="hint" style="margin:0">No entries this year.</div>'}
    ${active.length ? '<div class="hint">Tap a month to open it.</div>' : ''}
  </div>`;
}

VIEWS.finance = {label: 'Money', icon: '€', render(){
  if (finView === 'year') return finYearView();
  const list = monthTx(finMonth).sort((a,b) => b.date.localeCompare(a.date));
  const s = finSum(list), left = s.income - s.cost - s.save + s.take;
  const all = finSum(S.fin.tx), safe = all.save - all.take;
  const isNow = finMonth === todayK().slice(0,7);
  const prevFixed = monthTx(monthAdd(finMonth, -1)).filter(t => t.fixed);
  const showCopy = prevFixed.length && !list.some(t => t.fixed);
  const canFix = finType === 'cost' || finType === 'income';
  return `${finSeg()}
  ${navBar(parse(finMonth + '-01').toLocaleDateString('en-GB', {month:'long', year:'numeric'}),
           isNow ? 'This month' : `<button class="link" data-act="finNow">Back to this month</button>`, 'finNav')}
  <div class="card"><div class="tiles two">
    <div class="tile"><b class="pos">${money(s.income)}</b><small>income</small></div>
    <div class="tile"><b>${money(s.cost)}</b><small>costs</small></div>
    <div class="tile"><b>${money(s.save - s.take)}</b><small>moved to safe</small></div>
    <div class="tile"><b class="${left < 0 ? 'red' : 'pos'}">${money(left)}</b><small>left this month</small></div>
  </div><div class="hint">🔒 In the safe (all time): <b style="color:var(--text)">${money(safe)}</b></div></div>

  ${showCopy ? `<button class="btn sec wide" data-act="finCopy">↻ Add ${prevFixed.length} fixed item${prevFixed.length > 1 ? 's' : ''} from last month</button>` : ''}

  <form class="card" data-form="finAdd"><h2>Add</h2>
    <div class="chips">${FTYPES.map(([v,l]) => `<button type="button" class="chip${finType === v ? ' on' : ''}" data-act="finType" data-v="${v}">${l}</button>`).join('')}</div>
    <div class="lbl">Amount (€)</div>
    <input inputmode="decimal" data-inp="fd" data-k="amount" value="${esc(fd.amount)}" placeholder="0,00" autocomplete="off">
    ${finType === 'cost' ? `<div class="lbl row between"><span>Category</span><button type="button" class="link" data-act="catEdit">${editCats ? 'Done' : 'Edit categories'}</button></div>
      ${editCats ? catEditor() : `<div class="chips">${S.fin.cats.map(c => `<button type="button" class="chip sm${finCat === c ? ' on' : ''}" data-act="finCat" data-v="${esc(c)}">${esc(c)}</button>`).join('')}</div>`}` : ''}
    <div class="lbl">Note</div>
    <input data-inp="fd" data-k="note" value="${esc(fd.note)}" placeholder="${finType === 'income' ? 'e.g. Salary' : 'optional'}">
    <div class="lbl">Date</div>
    <input type="date" data-inp="fd" data-k="date" value="${fd.date || finDefDate()}">
    ${canFix ? `<label class="cb"><input type="checkbox" data-inp="fd" data-k="fixed" ${fd.fixed ? 'checked' : ''}> Fixed: repeats every month (rent, salary…)</label>` : ''}
    <button class="btn wide" style="margin:12px 0 0">Add ${TLABEL[finType].toLowerCase()}</button>
  </form>

  ${catBreakdown(list, 'Costs by category')}

  <div class="card"><h2>This month · ${list.length}</h2>
    ${list.map(t => `<div class="list-row">
      <div><b>${esc(t.type === 'cost' ? t.cat : TLABEL[t.type])}</b>${t.fixed ? ' <span class="tag">fixed</span>' : ''}
        <small>${fmtD(t.date)}${t.note ? ' · ' + esc(t.note) : ''}</small></div>
      <div class="row" style="gap:2px;white-space:nowrap"><span class="${t.type === 'income' ? 'pos' : ''}">${t.type === 'income' || t.type === 'take' ? '+' : '−'}${money(t.amount)}</span>
        <button class="x" data-act="finDel" data-id="${t.id}" aria-label="Delete">×</button></div>
    </div>`).join('') || '<div class="hint">Nothing yet. Start with your salary and fixed costs.</div>'}
  </div>`;
}};

ACT.finNav = el => { finMonth = monthAdd(finMonth, +el.dataset.d); fd.date = ''; };
ACT.finNow = () => { finMonth = todayK().slice(0,7); fd.date = ''; };
ACT.finView = el => { finView = el.dataset.v; if (finView === 'year') finYear = +finMonth.slice(0,4); };
ACT.finYr = el => { finYear += +el.dataset.d; };
ACT.finOpen = el => { finMonth = el.dataset.v; finView = 'month'; fd.date = ''; scrollTo(0,0); };
ACT.finType = el => { finType = el.dataset.v; };
ACT.finCat = el => { finCat = finCat === el.dataset.v ? null : el.dataset.v; };
INP.fd = el => { fd[el.dataset.k] = el.type === 'checkbox' ? el.checked : el.value; };
FORM.finAdd = () => {
  const amount = num(fd.amount);
  if (!amount || amount <= 0){ alert('Enter an amount first.'); return false; }
  const t = {id: uid(), type: finType, amount: Math.round(amount * 100) / 100, date: fd.date || finDefDate(), note: fd.note.trim()};
  if (finType === 'cost') t.cat = finCat || 'Other';
  if (fd.fixed && (finType === 'cost' || finType === 'income')) t.fixed = true;
  S.fin.tx.push(t);
  Object.assign(fd, {amount: '', note: '', fixed: false}); finCat = null;
};
ACT.finDel = el => {
  if (!confirm('Delete this entry?')) return false;
  S.fin.tx = S.fin.tx.filter(t => t.id !== el.dataset.id); save();
};
ACT.finCopy = () => {
  const dim = new Date(+finMonth.slice(0,4), +finMonth.slice(5,7), 0).getDate();
  monthTx(monthAdd(finMonth, -1)).filter(t => t.fixed).forEach(t => {
    const day = Math.min(+t.date.slice(8,10), dim);
    S.fin.tx.push({...t, id: uid(), date: `${finMonth}-${pad(day)}`});
  });
  save();
};
ACT.catEdit = () => { editCats = !editCats; };
ACT.catAdd = () => {
  const el = document.getElementById('catNew'), n = el.value.trim();
  if (!n || S.fin.cats.includes(n)) return false;
  S.fin.cats.push(n); save();
};
ACT.catDel = el => {
  const c = S.fin.cats[+el.dataset.i];
  if (!confirm(`Remove category "${c}"? Existing entries keep it.`)) return false;
  S.fin.cats.splice(+el.dataset.i, 1); save();
};
CHG.catName = el => {   // renaming also updates past entries
  const i = +el.dataset.i, old = S.fin.cats[i], nw = el.value.trim();
  if (!nw || nw === old) return;
  S.fin.cats[i] = nw; S.fin.tx.forEach(t => { if (t.cat === old) t.cat = nw; }); save();
};
