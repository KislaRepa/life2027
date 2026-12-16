/* ---------- MAIN: navigation + event wiring ---------- */
const NAV = ['today', 'todo', 'gym', 'finance', 'more'];  // bottom bar; other tabs live under "More"

function render(){
  const navTab = NAV.includes(tab) ? tab : 'more';
  document.querySelector('nav').innerHTML = NAV.map(t =>
    `<button data-act="tab" data-v="${t}" class="${t === navTab ? 'on' : ''}"><span>${VIEWS[t].icon}</span>${VIEWS[t].label}</button>`).join('');
  document.getElementById('app').innerHTML = VIEWS[tab].render();
  if (refocus){ const el = document.querySelector(refocus); refocus = null; if (el) el.focus(); }
}
ACT.tab = el => { tab = el.dataset.v; scrollTo(0,0); };

document.addEventListener('click', ev => {
  const el = ev.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const fn = ACT[el.dataset.act]; if (!fn) return;
  if (el.tagName === 'BUTTON') ev.preventDefault();
  if (fn(el, ev) !== false) render();
});
document.addEventListener('input', ev => {
  const fn = INP[ev.target.dataset.inp]; if (fn) fn(ev.target);
});
document.addEventListener('change', ev => {
  const fn = CHG[ev.target.dataset.chg]; if (fn && fn(ev.target) !== false) render();
});
document.addEventListener('submit', ev => {
  ev.preventDefault();
  const fn = FORM[ev.target.dataset.form];
  if (fn && fn(ev.target) !== false){ save(); render(); }
});
// refresh when the app comes back (e.g. after midnight), unless you're typing
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && document.activeElement === document.body) render();
});

render();
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js');
