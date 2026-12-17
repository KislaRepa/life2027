/* ---------- TO-DO: open list grouped by due date + history of done items ---------- */
let todoView = 'open', editTodo = null;

function dueLabel(k){
  const tk = todayK();
  if (k === tk) return 'Today';
  if (k === key(addDays(new Date(), 1))) return 'Tomorrow';
  if (k === key(addDays(new Date(), -1))) return 'Yesterday';
  return fmtD(k);
}
function todoItem(t){
  const late = t.due && t.due < todayK();
  return `<div class="todo">
      <button class="tick" data-act="todoTick" data-id="${t.id}" aria-label="Mark done"></button>
      <div class="todo-body" data-act="todoEdit" data-id="${t.id}"><div>${esc(t.text)}</div>${t.due ? `<small class="${late ? 'red' : ''}">${dueLabel(t.due)}</small>` : ''}</div>
    </div>
    ${editTodo === t.id ? `<div class="todo-edit">
      <input data-inp="todoText" data-id="${t.id}" value="${esc(t.text)}">
      <div class="form-row"><input type="date" data-chg="todoDue" data-id="${t.id}" value="${t.due || ''}"><button class="btn sec" data-act="todoDel" data-id="${t.id}">Delete</button></div>
    </div>` : ''}`;
}

VIEWS.todo = {label: 'To-do', icon: '☑', render(){
  const tk = todayK(), open = S.todos.filter(t => !t.done), done = S.todos.filter(t => t.done);
  const owed = S.puff.filter(p => !p.paid);
  const seg = `<div class="seg">
    <button class="chip${todoView === 'open' ? ' on' : ''}" data-act="todoView" data-v="open">Open · ${open.length}</button>
    <button class="chip${todoView === 'done' ? ' on' : ''}" data-act="todoView" data-v="done">History · ${done.length}</button>
    <button class="chip${todoView === 'puff' ? ' on' : ''}" data-act="todoView" data-v="puff">Puff · ${owed.length}</button></div>`;

  if (todoView === 'puff') return `<h1 class="title">To-do</h1>${seg}${puffView()}`;

  if (todoView === 'done'){
    const byDay = {}; done.forEach(t => (byDay[t.done] ??= []).push(t));
    const wkStart = key(monday(new Date()));
    const days = Object.keys(byDay).sort().reverse();
    return `<h1 class="title">To-do</h1>${seg}
    <div class="pills"><div class="pill">✅ ${done.filter(t => t.done >= wkStart).length} done this week</div><div class="pill">${done.length} done in total</div></div>
    ${days.map(k => `<div class="card"><h2>${fmtD(k, {weekday:'long', day:'numeric', month:'short'})} · ${byDay[k].length}</h2>
      ${byDay[k].map(t => `<div class="todo"><button class="tick on" data-act="todoTick" data-id="${t.id}" aria-label="Undo"></button>
        <div class="todo-body"><div class="done-txt">${esc(t.text)}</div>${t.due ? `<small>was due ${fmtD(t.due)}</small>` : ''}</div></div>`).join('')}
    </div>`).join('') || '<div class="hint center">Nothing finished yet. Ticked to-dos show up here.</div>'}`;
  }

  const sorted = open.sort((a,b) => (a.due || '9999').localeCompare(b.due || '9999') || a.created.localeCompare(b.created));
  const groups = [
    ['Overdue', t => t.due && t.due < tk, 'red'],
    ['Today', t => t.due === tk, ''],
    ['Upcoming', t => t.due && t.due > tk, ''],
    ['Someday', t => !t.due, '']
  ];
  return `<h1 class="title">To-do</h1>${seg}
  <form class="card" data-form="todoAdd">
    <div class="form-row" style="margin:0"><input id="todoNew" name="text" placeholder="Add a to-do…" autocomplete="off"><button class="btn">Add</button></div>
    <div class="form-row"><input type="date" name="due" aria-label="Due date" style="flex:1"><span class="hint" style="margin:0">due date (optional)</span></div>
  </form>
  ${groups.map(([name, fn, cls]) => { const items = sorted.filter(fn); return items.length ?
    `<div class="card"><h2 class="${cls}">${name} · ${items.length}</h2>${items.map(todoItem).join('')}</div>` : ''; }).join('')
    || '<div class="hint center">All clear. Add your first to-do above.</div>'}
  ${open.length ? '<div class="hint center">Tap a to-do to edit it or change its date.</div>' : ''}`;
}};

FORM.todoAdd = f => {
  const text = f.elements.text.value.trim(); if (!text) return false;
  S.todos.push({id: uid(), text, due: f.elements.due.value || null, created: todayK()});
  refocus = '#todoNew';
};
ACT.todoView = el => { todoView = el.dataset.v; editTodo = null; };
ACT.todoTick = el => {
  const t = S.todos.find(x => x.id === el.dataset.id); if (!t) return false;
  if (t.done) delete t.done; else t.done = todayK();
  if (editTodo === t.id) editTodo = null;
  save();
};
ACT.todoEdit = el => { editTodo = editTodo === el.dataset.id ? null : el.dataset.id; };
ACT.todoDel = el => {
  if (!confirm('Delete this to-do?')) return false;
  S.todos = S.todos.filter(t => t.id !== el.dataset.id); editTodo = null; save();
};
INP.todoText = el => { const t = S.todos.find(x => x.id === el.dataset.id); if (t && el.value.trim()){ t.text = el.value.trim(); save(); } };
/* ---------- PUFF: amounts I still have to pay ---------- */
const sumAmt = list => list.reduce((a,p) => a + (p.amt || 0), 0);
function puffItem(p){
  const late = p.due && p.due < todayK();
  return `<div class="todo">
      <button class="tick" data-act="puffTick" data-id="${p.id}" aria-label="Mark paid"></button>
      <div class="todo-body" data-act="puffEdit" data-id="${p.id}"><div>${esc(p.text)}</div>
        <small class="${late ? 'red' : ''}">${p.due ? `pay by ${dueLabel(p.due)}` : `since ${fmtD(p.created)}`}</small></div>
      <b style="white-space:nowrap">${money(p.amt || 0)}</b>
    </div>
    ${editTodo === p.id ? `<div class="todo-edit">
      <div class="form-row" style="margin-top:0"><input data-inp="puffF" data-f="text" data-id="${p.id}" value="${esc(p.text)}" style="flex:2">
        <input type="number" inputmode="decimal" step="0.01" min="0" data-inp="puffF" data-f="amt" data-id="${p.id}" value="${p.amt ?? ''}" style="flex:1"></div>
      <div class="form-row"><input type="date" data-chg="puffDue" data-id="${p.id}" value="${p.due || ''}"><button class="btn sec" data-act="puffDel" data-id="${p.id}">Delete</button></div>
    </div>` : ''}`;
}
function puffView(){
  const owed = S.puff.filter(p => !p.paid).sort((a,b) => (a.due || '9999').localeCompare(b.due || '9999') || a.created.localeCompare(b.created));
  const paid = S.puff.filter(p => p.paid).sort((a,b) => b.paid.localeCompare(a.paid));
  return `<div class="card"><div class="row between"><span class="lbl" style="margin:0">Still to pay</span>
      <b style="font-size:22px" class="${owed.length ? 'red' : 'pos'}">${money(sumAmt(owed))}</b></div></div>
  <form class="card" data-form="puffAdd">
    <div class="form-row" style="margin:0">
      <input id="puffNew" name="text" placeholder="What / to whom…" autocomplete="off" style="flex:2">
      <input name="amt" type="number" inputmode="decimal" step="0.01" min="0" placeholder="€" style="flex:1"></div>
    <div class="form-row"><input type="date" name="due" aria-label="Pay by" style="flex:1"><span class="hint" style="margin:0">pay by (optional)</span><button class="btn">Add</button></div>
  </form>
  ${owed.length ? `<div class="card"><h2>Unpaid · ${owed.length}</h2>${owed.map(puffItem).join('')}</div>
    <div class="hint center">Tick when paid · tap to edit.</div>`
    : '<div class="hint center">Nothing owed. 🎉</div>'}
  ${paid.length ? `<div class="card"><h2>Paid · ${money(sumAmt(paid))}</h2>
    ${paid.map(p => `<div class="todo"><button class="tick on" data-act="puffTick" data-id="${p.id}" aria-label="Undo"></button>
      <div class="todo-body"><div class="done-txt">${esc(p.text)}</div><small>paid ${fmtD(p.paid)}</small></div>
      <span style="white-space:nowrap;color:var(--mut)">${money(p.amt || 0)}</span></div>`).join('')}</div>` : ''}`;
}
FORM.puffAdd = f => {
  const text = f.elements.text.value.trim(); if (!text) return false;
  S.puff.push({id: uid(), text, amt: num(f.elements.amt.value), due: f.elements.due.value || null, created: todayK()});
  refocus = '#puffNew';
};
const puffGet = el => S.puff.find(x => x.id === el.dataset.id);
ACT.puffTick = el => { const p = puffGet(el); if (!p) return false; if (p.paid) delete p.paid; else p.paid = todayK(); editTodo = null; save(); };
ACT.puffEdit = el => { editTodo = editTodo === el.dataset.id ? null : el.dataset.id; };
ACT.puffDel = el => { if (!confirm('Delete this item?')) return false; S.puff = S.puff.filter(p => p.id !== el.dataset.id); editTodo = null; save(); };
INP.puffF = el => { const p = puffGet(el); if (!p) return; if (el.dataset.f === 'amt') p.amt = num(el.value); else if (el.value.trim()) p.text = el.value.trim(); save(); };
CHG.puffDue = el => { const p = puffGet(el); if (p){ p.due = el.value || null; save(); } };

CHG.todoDue = el => { const t = S.todos.find(x => x.id === el.dataset.id); if (t){ t.due = el.value || null; save(); } };
