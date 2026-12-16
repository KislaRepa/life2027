# Life 2027

Personal phone app: daily check-in, to-dos, gym log, money, goals, stats and a year heatmap.
No accounts, no APIs, no external services. All data is stored in the phone's browser (localStorage).

## Tabs
- **Today** – sleep, training, food, energy/mood, win, steps, water, habits (editable)
- **To-do** – open list grouped by Overdue / Today / Upcoming / Someday, plus History of done items
- **Gym** – exercises with sets (kg × reps) and muscles, "last time" + full history per exercise, filter by muscle group, weekly body weight
- **Money** – monthly income, costs by category, money moved to/from the safe, fixed monthly items, and a year recap
- **More** – Goals (+ quarter focus, weekly review), Stats (7/30/90/custom), Year heatmap, Backup

## Files
- `index.html` – layout and styles
- `js/core.js` – data, storage, shared helpers
- `js/<tab>.js` – one file per tab (today, todo, gym, finance, goals, stats, year, more)
- `js/main.js` – bottom navigation and event wiring
- `sw.js`, `manifest.json`, icons – make it installable and work offline

## Put it on your phone
1. Host the folder anywhere that serves static files over HTTPS (GitHub Pages, Netlify Drop, Vercel).
2. Open the URL on your phone.
   - Android/Chrome: menu ⋮ → *Add to Home screen / Install app*
   - iPhone/Safari: Share → *Add to Home Screen*
3. Always open the **same URL**: data is tied to it. Export a backup now and then (More → Backup).

## Adding your own ideas
Each tab file follows the same pattern:
- `VIEWS.name = {label, icon, render()}` returns the HTML for the tab.
- Buttons use `data-act="x"` → `ACT.x = el => {...}` (screen re-renders after).
- Typing uses `data-inp="x"` → `INP.x = el => {...}` (no re-render, keyboard stays open).
- Forms use `data-form="x"` → `FORM.x = form => {...}` (saves and re-renders).
- New tab: create `js/name.js`, add a `<script>` line in `index.html` (before `main.js`),
  then put it in `NAV` (main.js, bottom bar) or `MORE` (more.js).
- New data: add a default in `DEF()` in `core.js`.
- After changing files that are already online, add new files to `FILES` in `sw.js` and bump `CACHE` (`v2` → `v3`).
