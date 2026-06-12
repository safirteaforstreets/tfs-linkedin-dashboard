/* ============================================================
   UTA Expense Tracker — Air Force Reserve
   Single-file vanilla JS app. Data persists in localStorage.
   ============================================================ */

const STORE_KEY = 'uta-expense-tracker:v1';

// Expense categories with emoji + label
const CATEGORIES = [
  { id: 'flight',   label: 'Flight',    emoji: '✈️' },
  { id: 'taxi',     label: 'Taxi/Ride', emoji: '🚕' },
  { id: 'rental',   label: 'Rental',    emoji: '🚗' },
  { id: 'fuel',     label: 'Fuel',      emoji: '⛽' },
  { id: 'lodging',  label: 'Lodging',   emoji: '🏨' },
  { id: 'meals',    label: 'Meals',     emoji: '🍽️' },
  { id: 'parking',  label: 'Parking',   emoji: '🅿️' },
  { id: 'tolls',    label: 'Tolls',     emoji: '🛣️' },
  { id: 'baggage',  label: 'Baggage',   emoji: '🧳' },
  { id: 'mileage',  label: 'Mileage',   emoji: '📍' },
  { id: 'supplies', label: 'Supplies',  emoji: '🎒' },
  { id: 'other',    label: 'Other',     emoji: '🧾' },
];
const CAT_MAP = Object.fromEntries(CATEGORIES.map(c => [c.id, c]));

/* ---------- State ---------- */
let state = load();
let currentUtaId = null;       // open UTA in detail view
let editingExpenseId = null;   // expense being edited (null = new)
let editingUtaId = null;       // uta being edited (null = new)
let selectedCategory = 'flight';

/* ---------- Persistence ---------- */
function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { console.warn('load failed', e); }
  return seed();
}

function save() {
  localStorage.setItem(STORE_KEY, JSON.stringify(state));
}

// First-run seed: the two UTAs the user has attended.
function seed() {
  return {
    utas: [
      { id: uid(), name: 'May 2026 UTA',  location: '', start: '2026-05-02', end: '2026-05-03', created: Date.now() - 2 },
      { id: uid(), name: 'June 2026 UTA', location: '', start: '2026-06-06', end: '2026-06-07', created: Date.now() - 1 },
    ],
    expenses: [],
  };
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

/* ---------- Helpers ---------- */
const $ = (sel) => document.querySelector(sel);
const money = (n) => '$' + (Number(n) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function fmtDate(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
function fmtShort(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
function utaDateRange(uta) {
  if (uta.start && uta.end && uta.end !== uta.start) return `${fmtShort(uta.start)} – ${fmtShort(uta.end)}, ${uta.start.slice(0,4)}`;
  if (uta.start) return fmtDate(uta.start);
  return 'No dates set';
}
function expensesFor(utaId) {
  return state.expenses
    .filter(e => e.utaId === utaId)
    .sort((a, b) => (b.date || '').localeCompare(a.date || '') || b.created - a.created);
}
function totalFor(utaId) {
  return state.expenses.filter(e => e.utaId === utaId).reduce((s, e) => s + (Number(e.amount) || 0), 0);
}

function toast(msg) {
  let t = $('#toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 1900);
}

/* ============================================================
   RENDERING
   ============================================================ */
function render() {
  if (currentUtaId) renderDetail();
  else renderList();
}

function renderList() {
  $('#utaListView').classList.remove('hidden');
  $('#utaDetailView').classList.add('hidden');
  $('#fabAddExpense').classList.add('hidden');
  $('#backBtn').classList.add('hidden');
  $('#headerTitle').textContent = 'UTA Expenses';
  $('#headerSubtitle').textContent = 'Air Force Reserve';

  const grand = state.expenses.reduce((s, e) => s + (Number(e.amount) || 0), 0);
  $('#grandTotal').textContent = money(grand);
  $('#utaCount').textContent = `${state.utas.length} UTA${state.utas.length === 1 ? '' : 's'}`;

  const list = $('#utaList');
  const utas = [...state.utas].sort((a, b) => (b.start || '').localeCompare(a.start || '') || b.created - a.created);

  $('#utaEmpty').classList.toggle('hidden', utas.length > 0);
  list.innerHTML = '';

  utas.forEach(uta => {
    const total = totalFor(uta.id);
    const count = state.expenses.filter(e => e.utaId === uta.id).length;
    const meta = [utaDateRange(uta), uta.location].filter(Boolean).join(' · ');
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <div class="uta-card-main">
        <p class="uta-card-name">${esc(uta.name)}</p>
        <p class="uta-card-meta">${esc(meta)}</p>
      </div>
      <div class="uta-card-right">
        <div class="uta-card-amount">${money(total)}</div>
        <div class="uta-card-count">${count} item${count === 1 ? '' : 's'}</div>
      </div>`;
    card.addEventListener('click', () => openUta(uta.id));
    list.appendChild(card);
  });
}

function renderDetail() {
  const uta = state.utas.find(u => u.id === currentUtaId);
  if (!uta) { currentUtaId = null; return renderList(); }

  $('#utaListView').classList.add('hidden');
  $('#utaDetailView').classList.remove('hidden');
  $('#fabAddExpense').classList.remove('hidden');
  $('#backBtn').classList.remove('hidden');
  $('#headerTitle').textContent = uta.name;
  $('#headerSubtitle').textContent = uta.location || 'Air Force Reserve';

  const items = expensesFor(uta.id);
  $('#detailDates').textContent = utaDateRange(uta);
  $('#detailTotal').textContent = money(totalFor(uta.id));
  $('#detailCount').textContent = `${items.length} expense${items.length === 1 ? '' : 's'}`;

  // Category breakdown chips
  const byCat = {};
  items.forEach(e => { byCat[e.category] = (byCat[e.category] || 0) + (Number(e.amount) || 0); });
  const chips = $('#categoryBreakdown');
  chips.innerHTML = '';
  Object.entries(byCat).sort((a, b) => b[1] - a[1]).forEach(([cat, amt]) => {
    const c = CAT_MAP[cat] || CAT_MAP.other;
    const chip = document.createElement('div');
    chip.className = 'chip';
    chip.innerHTML = `<span>${c.emoji} ${c.label}</span><span class="chip-amt">${money(amt)}</span>`;
    chips.appendChild(chip);
  });
  chips.classList.toggle('hidden', items.length === 0);

  // Expense list
  const list = $('#expenseList');
  list.innerHTML = '';
  $('#expenseEmpty').classList.toggle('hidden', items.length > 0);

  items.forEach(e => {
    const c = CAT_MAP[e.category] || CAT_MAP.other;
    const metaParts = [fmtShort(e.date), e.vendor].filter(Boolean);
    let badges = '';
    if (e.payment === 'GTC') badges += '<span class="exp-badge badge-gtc">GTC</span>';
    if (e.reimbursable === false) badges += '<span class="exp-badge badge-nonreim">Non-reimb</span>';
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <div class="exp-icon">${c.emoji}</div>
      <div class="exp-main">
        <p class="exp-desc">${esc(e.description || c.label)}</p>
        <p class="exp-meta">${esc(metaParts.join(' · '))}</p>
      </div>
      <div class="exp-right">
        <div class="exp-amount">${money(e.amount)}</div>
        ${badges}
      </div>`;
    card.addEventListener('click', () => openExpense(uta.id, e.id));
    list.appendChild(card);
  });
}

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

/* ============================================================
   NAVIGATION
   ============================================================ */
function openUta(id) { currentUtaId = id; window.scrollTo(0, 0); render(); }
function goBack() { currentUtaId = null; window.scrollTo(0, 0); render(); }

/* ============================================================
   EXPENSE MODAL
   ============================================================ */
function buildCategoryPicker() {
  const grid = $('#categoryPicker');
  grid.innerHTML = '';
  CATEGORIES.forEach(c => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cat-btn' + (c.id === selectedCategory ? ' selected' : '');
    btn.dataset.cat = c.id;
    btn.innerHTML = `<span class="cat-emoji">${c.emoji}</span><span>${c.label}</span>`;
    btn.addEventListener('click', () => {
      selectedCategory = c.id;
      grid.querySelectorAll('.cat-btn').forEach(b => b.classList.toggle('selected', b.dataset.cat === c.id));
    });
    grid.appendChild(btn);
  });
}

function openExpense(utaId, expenseId) {
  currentUtaId = currentUtaId || utaId;
  editingExpenseId = expenseId || null;
  const e = expenseId ? state.expenses.find(x => x.id === expenseId) : null;

  selectedCategory = e ? e.category : 'flight';
  buildCategoryPicker();

  $('#expenseModalTitle').textContent = e ? 'Edit Expense' : 'New Expense';
  $('#expAmount').value = e ? e.amount : '';
  $('#expDesc').value = e ? e.description : '';
  $('#expVendor').value = e ? (e.vendor || '') : '';
  $('#expDate').value = e ? e.date : defaultExpenseDate(utaId);
  $('#expPayment').value = e ? (e.payment || 'Personal') : 'Personal';
  $('#expReimbursable').checked = e ? e.reimbursable !== false : true;
  $('#expNotes').value = e ? (e.notes || '') : '';
  $('#expenseDelete').classList.toggle('hidden', !e);

  showModal('#expenseModal');
  if (!e) setTimeout(() => $('#expAmount').focus(), 250);
}

function defaultExpenseDate(utaId) {
  const uta = state.utas.find(u => u.id === utaId);
  return (uta && uta.start) || new Date().toISOString().slice(0, 10);
}

function saveExpense() {
  const amount = parseFloat($('#expAmount').value);
  const description = $('#expDesc').value.trim();
  const date = $('#expDate').value;

  if (!amount || amount <= 0) { toast('Enter an amount'); $('#expAmount').focus(); return; }
  if (!description) { toast('Add a description'); $('#expDesc').focus(); return; }
  if (!date) { toast('Pick a date'); return; }

  const data = {
    category: selectedCategory,
    amount: Math.round(amount * 100) / 100,
    description,
    vendor: $('#expVendor').value.trim(),
    date,
    payment: $('#expPayment').value,
    reimbursable: $('#expReimbursable').checked,
    notes: $('#expNotes').value.trim(),
  };

  if (editingExpenseId) {
    const e = state.expenses.find(x => x.id === editingExpenseId);
    Object.assign(e, data);
    toast('Expense updated');
  } else {
    state.expenses.push({ id: uid(), utaId: currentUtaId, created: Date.now(), ...data });
    toast('Expense added');
  }
  save();
  hideModal('#expenseModal');
  render();
}

function deleteExpense() {
  if (!editingExpenseId) return;
  if (!confirm('Delete this expense?')) return;
  state.expenses = state.expenses.filter(x => x.id !== editingExpenseId);
  save();
  hideModal('#expenseModal');
  toast('Expense deleted');
  render();
}

/* ============================================================
   UTA MODAL
   ============================================================ */
function openUtaModal(utaId) {
  editingUtaId = utaId || null;
  const u = utaId ? state.utas.find(x => x.id === utaId) : null;
  $('#utaModalTitle').textContent = u ? 'Edit UTA' : 'New UTA';
  $('#utaName').value = u ? u.name : '';
  $('#utaLocation').value = u ? (u.location || '') : '';
  $('#utaStart').value = u ? u.start : '';
  $('#utaEnd').value = u ? (u.end || '') : '';
  $('#utaDelete').classList.toggle('hidden', !u);
  showModal('#utaModal');
  if (!u) setTimeout(() => $('#utaName').focus(), 250);
}

function saveUta() {
  const name = $('#utaName').value.trim();
  const start = $('#utaStart').value;
  if (!name) { toast('Name the UTA'); $('#utaName').focus(); return; }
  if (!start) { toast('Pick a start date'); return; }

  const data = {
    name,
    location: $('#utaLocation').value.trim(),
    start,
    end: $('#utaEnd').value || start,
  };

  if (editingUtaId) {
    Object.assign(state.utas.find(x => x.id === editingUtaId), data);
    toast('UTA updated');
  } else {
    const id = uid();
    state.utas.push({ id, created: Date.now(), ...data });
    currentUtaId = id; // jump into the new UTA
    toast('UTA created');
  }
  save();
  hideModal('#utaModal');
  render();
}

function deleteUta() {
  if (!editingUtaId) return;
  const count = state.expenses.filter(e => e.utaId === editingUtaId).length;
  if (!confirm(`Delete this UTA and its ${count} expense${count === 1 ? '' : 's'}? This cannot be undone.`)) return;
  state.expenses = state.expenses.filter(e => e.utaId !== editingUtaId);
  state.utas = state.utas.filter(u => u.id !== editingUtaId);
  if (currentUtaId === editingUtaId) currentUtaId = null;
  save();
  hideModal('#utaModal');
  toast('UTA deleted');
  render();
}

/* ============================================================
   CSV EXPORT  (travel-voucher friendly)
   ============================================================ */
function csvCell(v) {
  const s = String(v == null ? '' : v);
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

function buildCsv(expenses) {
  const header = ['UTA', 'Date', 'Category', 'Description', 'Vendor', 'Amount', 'Payment', 'Reimbursable', 'Notes'];
  const utaName = (id) => (state.utas.find(u => u.id === id) || {}).name || '';
  const rows = expenses
    .slice()
    .sort((a, b) => utaName(a.utaId).localeCompare(utaName(b.utaId)) || (a.date || '').localeCompare(b.date || ''))
    .map(e => [
      utaName(e.utaId),
      e.date,
      (CAT_MAP[e.category] || CAT_MAP.other).label,
      e.description,
      e.vendor || '',
      (Number(e.amount) || 0).toFixed(2),
      e.payment || 'Personal',
      e.reimbursable === false ? 'No' : 'Yes',
      e.notes || '',
    ].map(csvCell).join(','));
  const total = expenses.reduce((s, e) => s + (Number(e.amount) || 0), 0);
  rows.push(['', '', '', '', 'TOTAL', total.toFixed(2), '', '', ''].map(csvCell).join(','));
  return [header.join(','), ...rows].join('\r\n');
}

function downloadFile(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportUtaCsv() {
  const uta = state.utas.find(u => u.id === currentUtaId);
  if (!uta) return;
  const items = expensesFor(uta.id);
  if (items.length === 0) { toast('No expenses to export'); return; }
  const slug = uta.name.replace(/[^a-z0-9]+/gi, '-').toLowerCase();
  downloadFile(`expenses-${slug}.csv`, buildCsv(items), 'text/csv');
  toast('CSV exported');
}

function exportAllCsv() {
  if (state.expenses.length === 0) { toast('No expenses to export'); return; }
  downloadFile('uta-expenses-all.csv', buildCsv(state.expenses), 'text/csv');
  toast('CSV exported');
  hideModal('#menuSheet');
}

/* ---------- Backup / Restore ---------- */
function backupJson() {
  downloadFile(`uta-expenses-backup-${new Date().toISOString().slice(0,10)}.json`,
    JSON.stringify(state, null, 2), 'application/json');
  toast('Backup saved');
  hideModal('#menuSheet');
}

function restoreJson(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      if (!data || !Array.isArray(data.utas) || !Array.isArray(data.expenses)) throw new Error('bad');
      if (!confirm('Replace all current data with this backup?')) return;
      state = data;
      currentUtaId = null;
      save();
      render();
      toast('Backup restored');
    } catch (e) {
      toast('Invalid backup file');
    }
  };
  reader.readAsText(file);
  hideModal('#menuSheet');
}

/* ============================================================
   MODAL HELPERS
   ============================================================ */
function showModal(sel) { $(sel).classList.remove('hidden'); document.body.style.overflow = 'hidden'; }
function hideModal(sel) { $(sel).classList.add('hidden'); document.body.style.overflow = ''; }

// Close a sheet when tapping the dimmed backdrop
function backdropClose(sel) {
  $(sel).addEventListener('click', (ev) => { if (ev.target === ev.currentTarget) hideModal(sel); });
}

/* ============================================================
   WIRE UP EVENTS
   ============================================================ */
function init() {
  buildCategoryPicker();

  // List view
  $('#addUtaBtn').addEventListener('click', () => openUtaModal(null));
  $('#backBtn').addEventListener('click', goBack);

  // Detail view
  $('#fabAddExpense').addEventListener('click', () => openExpense(currentUtaId, null));
  $('#exportUtaBtn').addEventListener('click', exportUtaCsv);

  // Long-press / header menu to edit current UTA
  $('#menuBtn').addEventListener('click', () => {
    if (currentUtaId) openUtaModal(currentUtaId);
    else showModal('#menuSheet');
  });

  // Expense modal
  $('#expenseSave').addEventListener('click', saveExpense);
  $('#expenseCancel').addEventListener('click', () => hideModal('#expenseModal'));
  $('#expenseDelete').addEventListener('click', deleteExpense);
  $('#expenseForm').addEventListener('submit', (e) => { e.preventDefault(); saveExpense(); });
  backdropClose('#expenseModal');

  // UTA modal
  $('#utaSave').addEventListener('click', saveUta);
  $('#utaCancel').addEventListener('click', () => hideModal('#utaModal'));
  $('#utaDelete').addEventListener('click', deleteUta);
  $('#utaForm').addEventListener('submit', (e) => { e.preventDefault(); saveUta(); });
  backdropClose('#utaModal');

  // Menu sheet
  $('#menuExportAll').addEventListener('click', exportAllCsv);
  $('#menuBackup').addEventListener('click', backupJson);
  $('#menuRestore').addEventListener('click', () => $('#restoreInput').click());
  $('#menuClose').addEventListener('click', () => hideModal('#menuSheet'));
  $('#restoreInput').addEventListener('change', (e) => { if (e.target.files[0]) restoreJson(e.target.files[0]); e.target.value = ''; });
  backdropClose('#menuSheet');

  render();

  // Register service worker for offline / installability
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('service-worker.js').catch(() => {});
  }
}

document.addEventListener('DOMContentLoaded', init);
