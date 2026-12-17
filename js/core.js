/* ---------- CORE: data, storage, helpers ---------- */
const K = 'life2027';
const DEF = () => ({
  days: {}, goals: {}, focus: {}, reviews: {},
  habits: [
    {id: 'h1', name: 'Stretch 10 min'},
    {id: 'h2', name: 'Read 10 pages'},
    {id: 'h3', name: 'No phone after 22:00'}
  ],
  todos: [],
  puff: [],   // unpaid amounts: {id, text, amt, due, created, paid}
  fin: {tx: [], cats: ['Rent', 'Food', 'Fun', 'Necessities', 'Travel', 'Sport', 'Transport', 'Bills', 'Health', 'Other']},
  gym: {days: {}, weight: {}},
  events: [],
  lastBackup: null
});

function load(){
  let s;
  try { s = JSON.parse(localStorage.getItem(K)) || {}; } catch(e){ s = {}; }
  s = Object.assign(DEF(), s);
  s.fin = Object.assign(DEF().fin, s.fin);
  s.gym = Object.assign(DEF().gym, s.gym);
  // older versions stored goals as {0:'..',1:'..'}
  for (const y in s.goals) if (!Array.isArray(s.goals[y])) {
    const o = s.goals[y];
    s.goals[y] = Object.keys(o).sort((a,b) => a-b).map(k => o[k]);
  }
  return s;
}
let S = load();
const save = () => localStorage.setItem(K, JSON.stringify(S));

/* registries: every tab file adds to these */
const VIEWS = {};  // tab name -> {label, icon, render()}
const ACT = {};    // data-act="x"  -> click handler (re-renders unless it returns false)
const INP = {};    // data-inp="x"  -> typing handler (no re-render, keeps keyboard open)
const CHG = {};    // data-chg="x"  -> change handler (re-renders)
const FORM = {};   // data-form="x" -> form submit (saves + re-renders unless it returns false)
let tab = 'today';
let refocus = null; // CSS selector to focus after the next render

/* helpers */
const pad = n => String(n).padStart(2,'0');
const key = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const parse = k => { const [y,m,d] = k.split('-').map(Number); return new Date(y, m-1, d || 1); };
const addDays = (d,n) => { const x = new Date(d); x.setDate(x.getDate()+n); return x; };
const monday = d => addDays(d, -((d.getDay()+6)%7));
const todayK = () => key(new Date());
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,6);
const num = v => { if (v === '' || v == null) return null; const n = Number(String(v).replace(',', '.')); return Number.isFinite(n) ? n : null; };
const f1 = (v, d=1) => v == null ? '–' : (Math.round(v*10**d)/10**d).toString();
const fmtD = (k, o) => parse(k).toLocaleDateString('en-GB', o || {weekday:'short', day:'numeric', month:'short'});
const money = n => n.toLocaleString('sl-SI', {style:'currency', currency:'EUR'});
const GY = Math.max(2027, new Date().getFullYear());

function setPath(p, v){
  const parts = p.split('.'); let o = S;
  for (let i = 0; i < parts.length-1; i++) o = (o[parts[i]] ??= {});
  if (v === '') delete o[parts.at(-1)]; else o[parts.at(-1)] = v;
  save();
}
INP.path = el => setPath(el.dataset.p, el.value);

/* top bar with ‹ title › used by several tabs */
function navBar(title, sub, act, nextOff){
  return `<div class="datebar">
    <button class="icon" data-act="${act}" data-d="-1" aria-label="Previous">‹</button>
    <div><h1>${title}</h1><small>${sub || ''}</small></div>
    <button class="icon" data-act="${act}" data-d="1" ${nextOff ? 'disabled' : ''} aria-label="Next">›</button>
  </div>`;
}
