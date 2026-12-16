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
  const seg = `<div class="seg">
    <button class="chip${todoView === 'open' ? ' on' : ''}" data-act="todoView" data-v="open">Open · ${open.length}</button>
    <button class="chip${todoView === 'done' ? ' on' : ''}" data-act="todoView" data-v="done">History · ${done.length}</button></div>`;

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
CHG.todoDue = el => { const t = S.todos.find(x => x.id === el.dataset.id); if (t){ t.due = el.value || null; save(); } };
