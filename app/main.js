// Lumbung router + state. Hash routes, no network. State lives in this browser's
// localStorage under 'lumbung-v1' (added expenses, paid bills, goal top-ups,
// debt view choices); the seed in data.js is the fallback. window.__shotReady
// is false while a page renders and true once it is on screen.

import { HOUSE, BUCKETS, MOVES, BILLS, GOALS, usd } from './data.js';
import { overview, budgetPage, billsPage, debtsPage, goalsPage, reportsPage } from './views.js';

const KEY = 'lumbung-v1';

function loadState() {
  const fresh = { added: [], paid: BILLS.map((b) => b.paid), goals: GOALS.map((g) => g.saved), debtMode: 'snowball', extra: 100, month: 'nov' };
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return fresh;
    const saved = JSON.parse(raw);
    return { ...fresh, ...saved, paid: saved.paid ?? fresh.paid, goals: saved.goals ?? fresh.goals };
  } catch { return fresh; }
}

let state = loadState();
function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode */ } }

// Re-apply added expenses to the seed buckets once per load, so the table,
// the donut and the transaction list always agree after a reload.
state.added.forEach((m) => {
  const b = BUCKETS.find((x) => x.name === m.cat);
  if (b) b.spent = Math.round((b.spent + m.amount) * 100) / 100;
});

function pageFor(route) {
  // Rebind the live values into the data the pages read.
  BILLS.forEach((b, i) => { b.paid = state.paid[i]; });
  GOALS.forEach((g, i) => { g.saved = state.goals[i]; });
  const db = { month: state.month, added: state.added, debtMode: state.debtMode, extra: state.extra };
  const [head, tail] = route.split('/');
  switch (head) {
    case '': return overview(db);
    case 'budget': return budgetPage(db);
    case 'bills': return billsPage(db);
    case 'debts': return debtsPage(db);
    case 'goals': return goalsPage(db);
    case 'reports': return reportsPage(db);
    default: return `<p class="lede">No page at “${route}”.</p><p><a href="#/">Back to the overview →</a></p>`;
  }
}

function render() {
  window.__shotReady = false;
  const route = (location.hash || '#/').replace(/^#\/?/, '');
  document.querySelectorAll('.tabs a').forEach((a) => {
    const href = a.getAttribute('href').replace(/^#\/?/, '');
    a.classList.toggle('on', href.split('/')[0] === route.split('/')[0]);
  });
  document.getElementById('app').innerHTML = pageFor(route);
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function downloadCsv() {
  const rows = [['day', 'where', 'bucket', 'amount_usd']];
  [...MOVES, ...state.added].forEach((m) => rows.push([m.day, `"${String(m.where).replace(/"/g, '""')}"`, m.cat, m.amount]));
  const blob = new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'lumbung-november-2026.csv';
  a.click();
  URL.revokeObjectURL(a.href);
}

document.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-action]');
  if (!el) return;
  const act = el.dataset.action;
  if (act === 'toggle-bill') {
    const i = Number(el.dataset.i);
    state.paid[i] = !state.paid[i];
    save(); render();
  }
  if (act === 'month') { state.month = el.dataset.month; save(); render(); }
  if (act === 'debt-mode') { state.debtMode = el.dataset.mode; save(); render(); }
  if (act === 'goal-add') {
    const i = Number(el.dataset.i);
    state.goals[i] += Number(el.dataset.amt || 50);
    save(); render();
  }
  if (act === 'csv') downloadCsv();
  if (act === 'reset') {
    localStorage.removeItem(KEY);
    state = loadState();
    render();
  }
});

document.addEventListener('input', (ev) => {
  const el = ev.target.closest('[data-action="extra"]');
  if (!el) return;
  state.extra = Number(el.value);
  save();
  // Re-render, but keep the slider where the finger is.
  const pos = el.value;
  render();
  const again = document.querySelector('[data-action="extra"]');
  if (again) again.value = pos;
});

document.addEventListener('submit', (ev) => {
  if (ev.target.id !== 'add-form') return;
  ev.preventDefault();
  const fd = new FormData(ev.target);
  const amount = Number(fd.get('amount'));
  const cat = String(fd.get('cat'));
  const where = String(fd.get('where')).trim();
  if (!amount || amount <= 0 || !where) return;
  state.added.push({ day: HOUSE.dayOfMonth, where, cat, amount });
  const bucket = BUCKETS.find((b) => b.name === cat);
  if (bucket) bucket.spent = Math.round((bucket.spent + amount) * 100) / 100;
  save(); render();
});

window.addEventListener('hashchange', render);
render();
