/* ============================================================
   UTA Expenses — Air Force Reserve
   Vanilla JS, iOS-style UI. Data persists in localStorage.
   ============================================================ */

const STORE_KEY = 'uta-expense-tracker:v1';

/* ---------- Icons (SF-symbol-style inline SVG) ---------- */
const svg = (paths, filled) =>
  `<svg viewBox="0 0 24 24" fill="${filled ? 'currentColor' : 'none'}" stroke="${filled ? 'none' : 'currentColor'}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;

const ICONS = {
  flight: svg('<path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>', true),
  taxi: svg('<path d="M4 12 5.4 7.6A2 2 0 0 1 7.3 6.2h9.4a2 2 0 0 1 1.9 1.4L20 12"/><rect x="3" y="12" width="18" height="5.5" rx="1.5"/><path d="M5 17.5V19M19 17.5V19"/><path d="M6.8 14.8h.01M17.2 14.8h.01"/>'),
  rental: svg('<circle cx="7.5" cy="15.5" r="4"/><path d="m10.3 12.7 9.2-9.2"/><path d="m15 8 3 3"/>'),
  fuel: svg('<path d="M3 21h11"/><path d="M5 21V5a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v16"/><path d="M6.8 6.8h3.4"/><path d="M12 12h1.5a2 2 0 0 1 2 2v3a1.5 1.5 0 0 0 3 0V9.5L16 7"/>'),
  lodging: svg('<path d="M2 5v15"/><path d="M2 16h20"/><path d="M22 20v-8a3 3 0 0 0-3-3H8"/><circle cx="5.5" cy="11.5" r="1.5"/>'),
  meals: svg('<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>'),
  parking: svg('<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><path d="M9.5 16.5V7.5H13a3 3 0 0 1 0 6H9.5"/>'),
  tolls: svg('<path d="M4 20 8.5 4"/><path d="M20 20 15.5 4"/><path d="M12 7v2"/><path d="M12 13v2"/><path d="M12 19v1"/>'),
  baggage: svg('<rect x="6" y="7" width="12" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/><path d="M9 20v1.5M15 20v1.5"/>'),
  mileage: svg('<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>'),
  supplies: svg('<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>'),
  other: svg('<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M8 7.5h8M8 11.5h8M8 15.5h5"/>'),
};

const UI = {
  chevron: svg('<path d="m9 5.5 6.5 6.5L9 18.5" stroke-width="2.3"/>'),
  check: svg('<path d="m4.5 12.5 5 5L19.5 7" stroke-width="2.6"/>'),
  exportArrow: svg('<path d="M12 15V3.5"/><path d="m8 7 4-4 4 4"/><path d="M7 10.5H6a2 2 0 0 0-2 2V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6.5a2 2 0 0 0-2-2h-1"/>'),
  download: svg('<path d="M12 3v11"/><path d="m8 10.5 4 4 4-4"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>'),
  upload: svg('<path d="M12 14V3.5"/><path d="m8 7 4-4 4 4"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>'),
  pencil: svg('<path d="M17 3.5a2.1 2.1 0 0 1 3 3L7.5 19 3 20.5 4.5 16Z"/>'),
  trash: svg('<path d="M3.5 6.5h17"/><path d="M8.5 6.5v-2a1.5 1.5 0 0 1 1.5-1.5h4a1.5 1.5 0 0 1 1.5 1.5v2"/><path d="M5.5 6.5 6.5 20a1.5 1.5 0 0 0 1.5 1.4h8A1.5 1.5 0 0 0 17.5 20l1-13.5"/><path d="M10 11v6M14 11v6"/>'),
};

/* ---------- Categories (iOS palette) ---------- */
const CATEGORIES = [
  { id: 'flight',   label: 'Flight',   color: '#007AFF' },
  { id: 'taxi',     label: 'Taxi',     color: '#FF9F0A' },
  { id: 'rental',   label: 'Rental',   color: '#5856D6' },
  { id: 'fuel',     label: 'Fuel',     color: '#FF9500' },
  { id: 'lodging',  label: 'Lodging',  color: '#AF52DE' },
  { id: 'meals',    label: 'Meals',    color: '#FF375F' },
  { id: 'parking',  label: 'Parking',  color: '#30B0C7' },
  { id: 'tolls',    label: 'Tolls',    color: '#34C759' },
  { id: 'baggage',  label: 'Baggage',  color: '#A2845E' },
  { id: 'mileage',  label: 'Mileage',  color: '#00C7BE' },
  { id: 'supplies', label: 'Supplies', color: '#32ADE6' },
  { id: 'other',    label: 'Other',    color: '#8E8E93' },
];
const CAT_MAP = Object.fromEntries(CATEGORIES.map(c => [c.id, c]));

/* ---------- State ---------- */
let state = load();
let currentUtaId = null;       // open UTA in detail view
let editingExpenseId = null;   // expense being edited (null = new)
let editingUtaId = null;       // uta being edited (null = new)
let selectedCategory = 'flight';
let listScrollY = 0;           // restore list scroll on back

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

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}
function parseDay(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}
function fmtDate(iso) {
  return iso ? parseDay(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '';
}
function fmtShort(iso) {
  return iso ? parseDay(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '';
}
function fmtSection(iso) {
  return iso ? parseDay(iso).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) : 'No date';
}
function utaDateRange(uta) {
  if (uta.start && uta.end && uta.end !== uta.start) return `${fmtShort(uta.start)} – ${fmtShort(uta.end)}, ${uta.start.slice(0, 4)}`;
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
function plural(n, word) { return `${n} ${word}${n === 1 ? '' : 's'}`; }

/* ---------- Toast HUD ---------- */
function toast(msg) {
  let t = $('#toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
  t.innerHTML = `${UI.check}<span>${esc(msg)}</span>`;
  requestAnimationFrame(() => t.classList.add('show'));
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 1800);
}

/* ---------- iOS alert (replaces confirm) ---------- */
function iosAlert({ title, message, actions }) {
  return new Promise(resolve => {
    const wrap = document.createElement('div');
    wrap.className = 'alert-wrap';
    wrap.innerHTML = `
      <div class="alert">
        ${title ? `<p class="alert-title">${esc(title)}</p>` : ''}
        ${message ? `<p class="alert-msg">${esc(message)}</p>` : ''}
        <div class="alert-actions">
          ${actions.map((a, i) => `<button class="alert-btn ${a.style || ''}" data-i="${i}">${esc(a.label)}</button>`).join('')}
        </div>
      </div>`;
    wrap.addEventListener('click', (ev) => {
      const btn = ev.target.closest('.alert-btn');
      if (!btn) return;
      wrap.remove();
      resolve(actions[Number(btn.dataset.i)].value);
    });
    document.body.appendChild(wrap);
  });
}
const confirmDestructive = (title, message, label) =>
  iosAlert({ title, message, actions: [
    { label: 'Cancel', value: false },
    { label, style: 'destructive bold', value: true },
  ]});

/* ---------- Pull-down menu (iOS context menu style) ---------- */
function showMenu(items) {
  const overlay = document.createElement('div');
  overlay.className = 'menu-overlay';
  const menu = document.createElement('div');
  menu.className = 'menu';
  items.forEach((it, i) => {
    const btn = document.createElement('button');
    btn.className = 'menu-item' + (it.destructive ? ' destructive' : '');
    btn.innerHTML = `<span>${esc(it.label)}</span>${it.icon || ''}`;
    btn.addEventListener('click', () => { close(); setTimeout(it.action, 120); });
    menu.appendChild(btn);
  });
  overlay.appendChild(menu);
  function close() {
    overlay.classList.add('closing');
    setTimeout(() => overlay.remove(), 170);
  }
  overlay.addEventListener('click', (ev) => { if (ev.target === overlay) close(); });
  document.body.appendChild(overlay);
}

/* ============================================================
   RENDERING
   ============================================================ */
function render() {
  if (currentUtaId) renderDetail();
  else renderList();
  syncNav();
}

function syncNav() {
  const detail = !!currentUtaId;
  $('#backBtn').classList.toggle('hidden', !detail);
  $('#addUtaBtn').classList.toggle('hidden', detail);
  $('#addExpenseBtn').classList.toggle('hidden', !detail);
  const uta = state.utas.find(u => u.id === currentUtaId);
  $('#navTitle').textContent = detail ? (uta ? uta.name : '') : 'Expenses';
  onScroll();
}

function renderList() {
  $('#listView').classList.remove('hidden');
  $('#detailView').classList.add('hidden');

  const grand = state.expenses.reduce((s, e) => s + (Number(e.amount) || 0), 0);
  $('#grandTotal').textContent = money(grand);
  $('#grandSub').textContent = `${plural(state.utas.length, 'UTA')} · ${plural(state.expenses.length, 'expense')}`;

  const utas = [...state.utas].sort((a, b) => (b.start || '').localeCompare(a.start || '') || b.created - a.created);
  $('#utaEmpty').classList.toggle('hidden', utas.length > 0);
  document.querySelector('#listView .group-header').classList.toggle('hidden', utas.length === 0);

  const list = $('#utaList');
  list.innerHTML = '';
  utas.forEach(uta => {
    const total = totalFor(uta.id);
    const count = state.expenses.filter(e => e.utaId === uta.id).length;
    const meta = [utaDateRange(uta), uta.location].filter(Boolean).join('  ·  ');
    const row = document.createElement('button');
    row.className = 'row';
    row.innerHTML = `
      <div class="row-body">
        <p class="row-title">${esc(uta.name)}</p>
        <p class="row-sub">${esc(meta)}</p>
      </div>
      <div class="row-trailing">
        <div class="row-value">
          <p class="row-amt">${money(total)}</p>
          <p class="row-cnt">${plural(count, 'expense')}</p>
        </div>
        <span class="chev">${UI.chevron}</span>
      </div>`;
    row.addEventListener('click', () => openUta(uta.id));
    list.appendChild(row);
  });
}

function renderDetail() {
  const uta = state.utas.find(u => u.id === currentUtaId);
  if (!uta) { currentUtaId = null; return renderList(); }

  $('#listView').classList.add('hidden');
  $('#detailView').classList.remove('hidden');
  $('#detailTitle').textContent = uta.name;

  const items = expensesFor(uta.id);
  const total = totalFor(uta.id);
  $('#detailDates').textContent = [utaDateRange(uta), uta.location].filter(Boolean).join('  ·  ');
  $('#detailTotal').textContent = money(total);

  const gtc = items.filter(e => e.payment === 'GTC').reduce((s, e) => s + (Number(e.amount) || 0), 0);
  const subParts = [plural(items.length, 'expense')];
  if (gtc > 0) subParts.push(`${money(gtc)} on GTC`);
  $('#detailSub').textContent = subParts.join(' · ');

  // Category breakdown — storage-style stacked bar + legend
  const byCat = {};
  items.forEach(e => { byCat[e.category] = (byCat[e.category] || 0) + (Number(e.amount) || 0); });
  const entries = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
  const breakdown = $('#breakdown');
  breakdown.classList.toggle('hidden', entries.length === 0 || total <= 0);
  if (entries.length && total > 0) {
    $('#breakBar').innerHTML = entries
      .map(([cat, amt]) => `<span style="width:${(amt / total * 100).toFixed(2)}%;background:${(CAT_MAP[cat] || CAT_MAP.other).color}"></span>`)
      .join('');
    $('#breakLegend').innerHTML = entries.map(([cat, amt]) => {
      const c = CAT_MAP[cat] || CAT_MAP.other;
      return `<span class="legend-item"><span class="legend-dot" style="background:${c.color}"></span><span class="legend-label">${c.label}</span><span class="legend-amt">${money(amt)}</span></span>`;
    }).join('');
  }

  // Expenses grouped by date with iOS section headers
  $('#expenseEmpty').classList.toggle('hidden', items.length > 0);
  const sections = $('#expenseSections');
  sections.innerHTML = '';
  const byDate = new Map();
  items.forEach(e => {
    const key = e.date || '';
    if (!byDate.has(key)) byDate.set(key, []);
    byDate.get(key).push(e);
  });
  byDate.forEach((dayItems, date) => {
    const header = document.createElement('p');
    header.className = 'group-header';
    header.textContent = fmtSection(date);
    sections.appendChild(header);

    const group = document.createElement('div');
    group.className = 'group';
    dayItems.forEach(e => {
      const c = CAT_MAP[e.category] || CAT_MAP.other;
      const meta = [c.label, e.vendor].filter(Boolean).join('  ·  ');
      const nonReimb = e.reimbursable === false;
      const row = document.createElement('button');
      row.className = 'row has-icon';
      row.innerHTML = `
        <div class="row-icon" style="background:${c.color}">${ICONS[c.id] || ICONS.other}</div>
        <div class="row-body">
          <p class="row-title">${esc(e.description || c.label)}</p>
          <p class="row-sub">${esc(meta)}</p>
        </div>
        <div class="row-trailing">
          <div class="row-value">
            <p class="row-amt${nonReimb ? ' dimmed' : ''}">${money(e.amount)}</p>
            ${e.payment === 'GTC' ? '<span class="row-badge">GTC</span>' : ''}
            ${nonReimb ? '<span class="row-badge">NON-REIMB</span>' : ''}
          </div>
          <span class="chev">${UI.chevron}</span>
        </div>`;
      row.addEventListener('click', () => openExpense(uta.id, e.id));
      group.appendChild(row);
    });
    sections.appendChild(group);
  });
}

/* ============================================================
   NAVIGATION (push/pop with slide animation)
   ============================================================ */
function animateScreen(el, dir) {
  el.classList.remove('anim-fwd', 'anim-back');
  void el.offsetWidth; // restart animation
  el.classList.add(dir === 'fwd' ? 'anim-fwd' : 'anim-back');
}

function openUta(id) {
  listScrollY = window.scrollY;
  currentUtaId = id;
  render();
  window.scrollTo(0, 0);
  animateScreen($('#detailView'), 'fwd');
}

function goBack() {
  currentUtaId = null;
  render();
  window.scrollTo(0, listScrollY);
  animateScreen($('#listView'), 'back');
}

/* Collapsing large title */
function onScroll() {
  $('#navbar').classList.toggle('scrolled', window.scrollY > 34);
}

/* ============================================================
   SHEETS (spring presentation + swipe-down dismiss)
   ============================================================ */
function showSheet(sel) {
  const wrap = $(sel);
  clearTimeout(wrap._hideTimer);
  wrap.classList.remove('hidden');
  void wrap.offsetWidth;
  wrap.classList.add('open');
}

function hideSheet(sel) {
  const wrap = $(sel);
  wrap.classList.remove('open');
  clearTimeout(wrap._hideTimer);
  wrap._hideTimer = setTimeout(() => wrap.classList.add('hidden'), 460);
  document.activeElement && document.activeElement.blur();
}

function wireSheet(sel) {
  const wrap = $(sel);
  const sheet = wrap.querySelector('.sheet');
  wrap.querySelector('.sheet-backdrop').addEventListener('click', () => hideSheet(sel));

  // Swipe-down on grabber / sheet nav dismisses
  let startY = null, dy = 0, startT = 0;
  const dragZone = [wrap.querySelector('.grabber'), wrap.querySelector('.sheet-nav')];
  dragZone.forEach(zone => {
    zone.addEventListener('touchstart', (ev) => {
      startY = ev.touches[0].clientY; dy = 0; startT = Date.now();
      sheet.classList.add('dragging');
    }, { passive: true });
  });
  window.addEventListener('touchmove', (ev) => {
    if (startY == null) return;
    dy = Math.max(0, ev.touches[0].clientY - startY);
    sheet.style.transform = `translateY(${dy}px)`;
  }, { passive: true });
  window.addEventListener('touchend', () => {
    if (startY == null) return;
    const fast = dy > 40 && (Date.now() - startT) < 280;
    sheet.classList.remove('dragging');
    sheet.style.transform = '';
    if (dy > 140 || fast) hideSheet(sel);
    startY = null;
  });
}

/* ============================================================
   EXPENSE SHEET
   ============================================================ */
function buildCategoryPicker() {
  const grid = $('#categoryPicker');
  grid.innerHTML = '';
  CATEGORIES.forEach(c => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cat-btn' + (c.id === selectedCategory ? ' selected' : '');
    btn.dataset.cat = c.id;
    btn.style.setProperty('--cat', c.color);
    btn.innerHTML = `<span class="cat-disc">${ICONS[c.id]}</span><span>${c.label}</span>`;
    btn.addEventListener('click', () => {
      selectedCategory = c.id;
      grid.querySelectorAll('.cat-btn').forEach(b => b.classList.toggle('selected', b.dataset.cat === c.id));
    });
    grid.appendChild(btn);
  });
}

/* Big amount field: sanitize + auto-size like Apple Cash */
function sanitizeAmount(v) {
  v = v.replace(/[^\d.]/g, '');
  const firstDot = v.indexOf('.');
  if (firstDot !== -1) v = v.slice(0, firstDot + 1) + v.slice(firstDot + 1).replace(/\./g, '').slice(0, 2);
  if (v.length > 9) v = v.slice(0, 9);
  return v;
}
function fitAmount() {
  const input = $('#expAmount');
  $('#amtMeasure').textContent = input.value || input.placeholder;
  $('#expAmount').style.width = ($('#amtMeasure').offsetWidth + 6) + 'px';
}
function syncExpenseSave() {
  $('#expenseSave').disabled = !(parseFloat($('#expAmount').value) > 0);
}

function setSegment(value) {
  document.querySelectorAll('#paySegment .seg').forEach(b => b.classList.toggle('selected', b.dataset.v === value));
}
function getSegment() {
  const sel = document.querySelector('#paySegment .seg.selected');
  return sel ? sel.dataset.v : 'Personal';
}

function openExpense(utaId, expenseId) {
  currentUtaId = currentUtaId || utaId;
  editingExpenseId = expenseId || null;
  const e = expenseId ? state.expenses.find(x => x.id === expenseId) : null;

  selectedCategory = e ? e.category : 'flight';
  buildCategoryPicker();

  $('#expenseModalTitle').textContent = e ? 'Edit Expense' : 'New Expense';
  $('#expenseSave').textContent = e ? 'Save' : 'Add';
  $('#expAmount').value = e ? String(e.amount) : '';
  $('#expDesc').value = e ? e.description : '';
  $('#expVendor').value = e ? (e.vendor || '') : '';
  $('#expDate').value = e ? e.date : defaultExpenseDate(utaId);
  setSegment(e ? (e.payment || 'Personal') : 'Personal');
  $('#expReimbursable').checked = e ? e.reimbursable !== false : true;
  $('#expNotes').value = e ? (e.notes || '') : '';
  $('#expenseDelete').classList.toggle('hidden', !e);
  fitAmount();
  syncExpenseSave();

  showSheet('#expenseModal');
  if (!e) setTimeout(() => $('#expAmount').focus(), 500);
}

function defaultExpenseDate(utaId) {
  const uta = state.utas.find(u => u.id === utaId);
  return (uta && uta.start) || new Date().toISOString().slice(0, 10);
}

function saveExpense() {
  const amount = parseFloat($('#expAmount').value);
  if (!amount || amount <= 0) return;
  const cat = CAT_MAP[selectedCategory] || CAT_MAP.other;

  const data = {
    category: selectedCategory,
    amount: Math.round(amount * 100) / 100,
    description: $('#expDesc').value.trim() || cat.label,
    vendor: $('#expVendor').value.trim(),
    date: $('#expDate').value || defaultExpenseDate(currentUtaId),
    payment: getSegment(),
    reimbursable: $('#expReimbursable').checked,
    notes: $('#expNotes').value.trim(),
  };

  if (editingExpenseId) {
    Object.assign(state.expenses.find(x => x.id === editingExpenseId), data);
    toast('Expense updated');
  } else {
    state.expenses.push({ id: uid(), utaId: currentUtaId, created: Date.now(), ...data });
    toast('Expense added');
  }
  save();
  hideSheet('#expenseModal');
  render();
}

async function deleteExpense() {
  if (!editingExpenseId) return;
  const ok = await confirmDestructive('Delete Expense?', 'This cannot be undone.', 'Delete');
  if (!ok) return;
  state.expenses = state.expenses.filter(x => x.id !== editingExpenseId);
  save();
  hideSheet('#expenseModal');
  toast('Expense deleted');
  render();
}

/* ============================================================
   UTA SHEET
   ============================================================ */
function syncUtaSave() {
  $('#utaSave').disabled = !($('#utaName').value.trim() && $('#utaStart').value);
}

function openUtaModal(utaId) {
  editingUtaId = utaId || null;
  const u = utaId ? state.utas.find(x => x.id === utaId) : null;
  $('#utaModalTitle').textContent = u ? 'Edit UTA' : 'New UTA';
  $('#utaSave').textContent = u ? 'Save' : 'Add';
  $('#utaName').value = u ? u.name : '';
  $('#utaLocation').value = u ? (u.location || '') : '';
  $('#utaStart').value = u ? u.start : '';
  $('#utaEnd').value = u ? (u.end || '') : '';
  $('#utaDelete').classList.toggle('hidden', !u);
  syncUtaSave();
  showSheet('#utaModal');
  if (!u) setTimeout(() => $('#utaName').focus(), 500);
}

function saveUta() {
  const name = $('#utaName').value.trim();
  const start = $('#utaStart').value;
  if (!name || !start) return;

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
  hideSheet('#utaModal');
  render();
  window.scrollTo(0, 0);
}

async function deleteUta() {
  if (!editingUtaId) return;
  const count = state.expenses.filter(e => e.utaId === editingUtaId).length;
  const ok = await confirmDestructive(
    'Delete UTA?',
    count ? `This deletes the UTA and its ${plural(count, 'expense')}. This cannot be undone.` : 'This cannot be undone.',
    'Delete'
  );
  if (!ok) return;
  state.expenses = state.expenses.filter(e => e.utaId !== editingUtaId);
  state.utas = state.utas.filter(u => u.id !== editingUtaId);
  if (currentUtaId === editingUtaId) currentUtaId = null;
  save();
  hideSheet('#utaModal');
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
}

/* ---------- Backup / Restore ---------- */
function backupJson() {
  downloadFile(`uta-expenses-backup-${new Date().toISOString().slice(0, 10)}.json`,
    JSON.stringify(state, null, 2), 'application/json');
  toast('Backup saved');
}

function restoreJson(file) {
  const reader = new FileReader();
  reader.onload = async () => {
    try {
      const data = JSON.parse(reader.result);
      if (!data || !Array.isArray(data.utas) || !Array.isArray(data.expenses)) throw new Error('bad');
      const ok = await iosAlert({
        title: 'Restore Backup?',
        message: 'This replaces all current data with the backup.',
        actions: [{ label: 'Cancel', value: false }, { label: 'Restore', style: 'bold', value: true }],
      });
      if (!ok) return;
      state = data;
      currentUtaId = null;
      save();
      render();
      toast('Backup restored');
    } catch (e) {
      iosAlert({ title: 'Invalid Backup', message: 'That file doesn’t look like a UTA Expenses backup.', actions: [{ label: 'OK', style: 'bold', value: true }] });
    }
  };
  reader.readAsText(file);
}

/* ============================================================
   MENUS
   ============================================================ */
function openMenu() {
  if (currentUtaId) {
    showMenu([
      { label: 'Edit UTA', icon: UI.pencil, action: () => openUtaModal(currentUtaId) },
      { label: 'Export CSV', icon: UI.exportArrow, action: exportUtaCsv },
      { label: 'Delete UTA', icon: UI.trash, destructive: true, action: () => { editingUtaId = currentUtaId; deleteUta(); } },
    ]);
  } else {
    showMenu([
      { label: 'Export All as CSV', icon: UI.exportArrow, action: exportAllCsv },
      { label: 'Back Up Data', icon: UI.download, action: backupJson },
      { label: 'Restore Backup', icon: UI.upload, action: () => $('#restoreInput').click() },
    ]);
  }
}

/* ============================================================
   WIRE UP
   ============================================================ */
function init() {
  // Nav
  $('#backBtn').addEventListener('click', goBack);
  $('#addUtaBtn').addEventListener('click', () => openUtaModal(null));
  $('#menuBtn').addEventListener('click', openMenu);
  $('#emptyAddUta').addEventListener('click', () => openUtaModal(null));
  window.addEventListener('scroll', onScroll, { passive: true });

  // Detail
  $('#addExpenseBtn').addEventListener('click', () => openExpense(currentUtaId, null));

  // Expense sheet
  wireSheet('#expenseModal');
  $('#expenseSave').addEventListener('click', saveExpense);
  $('#expenseCancel').addEventListener('click', () => hideSheet('#expenseModal'));
  $('#expenseDelete').addEventListener('click', deleteExpense);
  $('#expAmount').addEventListener('input', (e) => {
    e.target.value = sanitizeAmount(e.target.value);
    fitAmount();
    syncExpenseSave();
  });
  document.querySelectorAll('#paySegment .seg').forEach(b =>
    b.addEventListener('click', () => setSegment(b.dataset.v)));

  // UTA sheet
  wireSheet('#utaModal');
  $('#utaSave').addEventListener('click', saveUta);
  $('#utaCancel').addEventListener('click', () => hideSheet('#utaModal'));
  $('#utaDelete').addEventListener('click', deleteUta);
  $('#utaName').addEventListener('input', syncUtaSave);
  $('#utaStart').addEventListener('input', syncUtaSave);

  // Restore picker
  $('#restoreInput').addEventListener('change', (e) => {
    if (e.target.files[0]) restoreJson(e.target.files[0]);
    e.target.value = '';
  });

  render();

  // Offline / installability
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('service-worker.js').catch(() => {});
  }
}

document.addEventListener('DOMContentLoaded', init);
