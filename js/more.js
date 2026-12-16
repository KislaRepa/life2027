/* ---------- MORE: menu for the other tabs + backup ---------- */
const MORE = ['goals', 'stats', 'year'];

VIEWS.more = {label: 'More', icon: '⋯', render(){
  return `
  <h1 class="title">More</h1>
  <div class="grid2">${MORE.map(t => `<button class="tilebtn" data-act="tab" data-v="${t}"><span>${VIEWS[t].icon}</span>${VIEWS[t].label}</button>`).join('')}</div>
  <div class="card"><h2>Backup</h2>
    <div class="hint" style="margin:0 0 10px">All your data lives only on this phone. Export a backup now and then.${S.lastBackup ? ` Last backup: ${fmtD(S.lastBackup)}.` : ''}</div>
    <div class="row"><button class="btn" data-act="exportData">Export backup</button>
    <label class="btn sec file">Import backup<input type="file" data-chg="importData" accept="application/json,.json"></label></div>
  </div>`;
}};

ACT.exportData = () => {
  S.lastBackup = todayK(); save();
  const blob = new Blob([JSON.stringify(S, null, 1)], {type: 'application/json'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = `life-backup-${todayK()}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
CHG.importData = el => {
  const file = el.files[0]; if (!file) return false;
  file.text().then(t => {
    const obj = JSON.parse(t);
    if (!obj || typeof obj.days !== 'object') throw new Error('not a backup');
    if (!confirm('Replace ALL current data with this backup?')) return;
    localStorage.setItem(K, JSON.stringify(obj)); S = load(); render(); alert('Backup restored.');
  }).catch(() => alert('That file is not a valid backup.'));
  return false;
};
