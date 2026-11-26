// DompetKita — single-page household budget app (no build step, no network).
// Hash routes: #/ (dashboard), #/transactions, #/budget, #/goals, #/reports, #/about.
// State seeds from data.js and persists in the visitor's own localStorage.

const STORE_KEY = 'dompetkita-v1';
const $ = (sel, root) => (root || document).querySelector(sel);
const appEl = document.getElementById('app');

function clone(value) { return JSON.parse(JSON.stringify(value)); }

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      if (saved && Array.isArray(saved.transactions) && Array.isArray(saved.categories)) return saved;
    }
  } catch (e) { /* fresh start on a clean profile */ }
  return {
    transactions: clone(TRANSACTIONS),
    categories: clone(CATEGORIES),
    goals: clone(GOALS),
    incomeSources: clone(INCOME_SOURCES),
    savingsTarget: SAVINGS_TARGET,
  };
}
let state = loadState();
function saveState() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* private mode */ }
}
function resetData() {
  if (!confirm('Kembalikan semua data ke angka awal November 2026?')) return;
  try { localStorage.removeItem(STORE_KEY); } catch (e) {}
  state = loadState();
  render();
}

function rupiah(n) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);
}
function shortRp(n) {
  if (Math.abs(n) >= 1000000) return 'Rp ' + (n / 1000000).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' jt';
  return 'Rp ' + Math.round(n / 1000).toLocaleString('id-ID') + ' rb';
}
function fmtDate(iso) {
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function categoryOf(id) {
  return state.categories.find((c) => c.id === id) || { id, label: 'Lainnya', color: '#64748b', limit: 0 };
}
function totalIn() { return state.transactions.filter((t) => t.type === 'in').reduce((s, t) => s + t.amount, 0); }
function totalOut() { return state.transactions.filter((t) => t.type === 'out').reduce((s, t) => s + t.amount, 0); }
function spentByCategory(id) {
  return state.transactions.filter((t) => t.type === 'out' && t.category === id).reduce((s, t) => s + t.amount, 0);
}
function pct(used, limit) { return limit > 0 ? Math.round((used / limit) * 100) : 0; }
function barClass(p) { return p >= 100 ? 'over' : p >= 80 ? 'warn' : ''; }
function nextId() { return state.transactions.reduce((m, t) => Math.max(m, t.id), 0) + 1; }

// ---------- Router ----------
const ROUTES = {
  '': renderDashboard,
  'transactions': renderTransactions,
  'budget': renderBudget,
  'goals': renderGoals,
  'reports': renderReports,
  'about': renderAbout,
};
function currentRoute() { return (location.hash || '#/').replace(/^#\//, '').split('/')[0]; }
function render() {
  const route = currentRoute();
  document.querySelectorAll('.nav a').forEach((a) => a.classList.toggle('active', a.dataset.route === route));
  (ROUTES[route] || renderDashboard)();
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', render);

// ---------- Shared bits ----------
function statCard(kicker, big, sub) {
  return '<div class="card"><div class="kicker">' + kicker + '</div>' +
    '<div class="big">' + big + '</div><div class="small muted">' + sub + '</div></div>';
}
function txRow(t) {
  const cat = t.type === 'in' ? { label: 'Pemasukan', color: '#15803d' } : categoryOf(t.category);
  const sign = t.type === 'in' ? '+' : '−';
  const cls = t.type === 'in' ? 'money-in' : 'money-out';
  return '<tr><td>' + fmtDate(t.date) + '</td><td>' + escapeHtml(t.desc) + '</td>' +
    '<td><span class="cat-dot" style="background:' + cat.color + '"></span>' + escapeHtml(cat.label) + '</td>' +
    '<td class="num ' + cls + '"><strong>' + sign + ' ' + rupiah(t.amount) + '</strong></td></tr>';
}

// ---------- Dashboard ----------
function renderDashboard() {
  const income = totalIn(), spent = totalOut(), balance = income - spent;
  const saved = state.goals.reduce((s, g) => s + g.saved, 0);
  const target = state.goals.reduce((s, g) => s + g.target, 0);
  const savingsRate = income > 0 ? Math.round(((income - spent) / income) * 100) : 0;
  const recent = [...state.transactions].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id).slice(0, 6);
  const topCats = state.categories
    .map((c) => ({ cat: c, spent: spentByCategory(c.id) }))
    .filter((x) => x.spent > 0)
    .sort((a, b) => b.spent - a.spent)
    .slice(0, 4);

  appEl.innerHTML =
    '<div class="page-head"><div><h1>Dasbor November 2026</h1>' +
    '<p>Ringkasan keuangan ' + escapeHtml(HOUSEHOLD.name) + ' — pemasukan, pengeluaran, dan sisa bulan ini.</p></div>' +
    '<a class="btn amber" href="#/transactions">+ Tambah Transaksi</a></div>' +
    '<div class="grid grid-4">' +
    statCard('Pemasukan bulan ini', rupiah(income), 'Gaji Rp 12,5 jt + freelance Rp 1,2 jt') +
    statCard('Pengeluaran (1–26 Nov)', rupiah(spent), pct(spent, income) + '% dari pemasukan') +
    statCard('Sisa bulan ini', rupiah(balance), savingsRate + '% pemasukan belum terpakai') +
    statCard('Total tabungan tujuan', rupiah(saved), pct(saved, target) + '% dari target ' + rupiah(target)) +
    '</div>' +
    '<div class="grid grid-2" style="margin-top:16px">' +
    '<section class="card"><h2>Pemasukan vs Pengeluaran</h2>' +
    '<p class="small muted">Perbandingan bulan berjalan, 1–26 November 2026.</p>' +
    '<div class="bar-row"><span>Pemasukan</span><div class="bar"><i style="width:100%;background:#15803d"></i></div><span class="amt">' + shortRp(income) + '</span></div>' +
    '<div class="bar-row"><span>Pengeluaran</span><div class="bar"><i style="width:' + Math.min(100, pct(spent, income)) + '%;background:#c2410c"></i></div><span class="amt">' + shortRp(spent) + '</span></div>' +
    '<div class="bar-row"><span>Sisa</span><div class="bar"><i style="width:' + Math.max(0, Math.min(100, pct(balance, income))) + '%;background:#d97706"></i></div><span class="amt">' + shortRp(balance) + '</span></div>' +
    '<p class="small" style="margin-top:12px">Sisa <strong>' + rupiah(balance) + '</strong> — cukup untuk menutup 4 hari terakhir bulan ini ' +
    'dan menyisihkan <strong>' + rupiah(state.savingsTarget) + '</strong> ke tabungan.</p>' +
    '<p><a class="btn ghost small" href="#/reports">Lihat laporan lengkap →</a></p></section>' +
    '<section class="card"><h2>Anggaran yang paling terpakai</h2>' +
    '<p class="small muted">Empat kategori dengan pengeluaran terbesar bulan ini.</p>' +
    topCats.map((x) => {
      const p = pct(x.spent, x.cat.limit);
      return '<div class="bar-row"><span><span class="cat-dot" style="background:' + x.cat.color + '"></span>' + escapeHtml(x.cat.label) + '</span>' +
        '<div class="bar"><i class="' + barClass(p) + '" style="width:' + Math.min(100, p) + '%"></i></div>' +
        '<span class="amt">' + p + '% · ' + shortRp(x.spent) + '</span></div>';
    }).join('') +
    '<p style="margin-top:12px"><a class="btn ghost small" href="#/budget">Atur semua anggaran →</a></p></section>' +
    '</div>' +
    '<section class="card" style="margin-top:16px"><h2>Transaksi terakhir</h2>' +
    '<table><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="num">Jumlah</th></tr></thead><tbody>' +
    recent.map(txRow).join('') + '</tbody></table>' +
    '<p style="margin-top:12px"><a class="btn ghost small" href="#/transactions">Semua transaksi (' + state.transactions.length + ') →</a></p></section>';
}

// ---------- Transactions ----------
let txFilter = { category: 'all', type: 'all', q: '' };
let editingId = null;

function renderTransactions() {
  const cats = state.categories;
  let list = [...state.transactions].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
  if (txFilter.category !== 'all') list = list.filter((t) => t.category === txFilter.category || (txFilter.category === 'income' && t.type === 'in'));
  if (txFilter.type !== 'all') list = list.filter((t) => t.type === txFilter.type);
  if (txFilter.q) {
    const q = txFilter.q.toLowerCase();
    list = list.filter((t) => t.desc.toLowerCase().includes(q));
  }
  const shownOut = list.filter((t) => t.type === 'out').reduce((s, t) => s + t.amount, 0);
  const shownIn = list.filter((t) => t.type === 'in').reduce((s, t) => s + t.amount, 0);
  const editing = editingId ? state.transactions.find((t) => t.id === editingId) : null;

  appEl.innerHTML =
    '<div class="page-head"><div><h1>Transaksi</h1>' +
    '<p>Semua pemasukan dan pengeluaran November 2026. Tambah, ubah, hapus, atau saring per kategori.</p></div>' +
    '<button class="btn ghost" type="button" id="reset-btn">Reset ke data awal</button></div>' +
    '<section class="card" style="margin-bottom:16px"><h2>' + (editing ? 'Ubah transaksi' : 'Tambah transaksi baru') + '</h2>' +
    '<form id="tx-form"><div class="form-grid">' +
    '<div><label for="f-date">Tanggal</label><input id="f-date" type="date" value="' + (editing ? editing.date : '2026-11-26') + '" min="2026-11-01" max="2026-11-30" required></div>' +
    '<div><label for="f-desc">Keterangan</label><input id="f-desc" type="text" maxlength="80" placeholder="cth. Belanja mingguan — Pasar" value="' + (editing ? escapeHtml(editing.desc) : '') + '" required></div>' +
    '<div><label for="f-amount">Jumlah (Rp)</label><input id="f-amount" type="number" min="1000" step="500" placeholder="150000" value="' + (editing ? editing.amount : '') + '" required></div>' +
    '<div><label for="f-type">Jenis</label><select id="f-type"><option value="out"' + (!editing || editing.type === 'out' ? ' selected' : '') + '>Pengeluaran</option><option value="in"' + (editing && editing.type === 'in' ? ' selected' : '') + '>Pemasukan</option></select></div>' +
    '<div><label for="f-cat">Kategori</label><select id="f-cat">' +
    cats.map((c) => '<option value="' + c.id + '"' + (editing && editing.category === c.id ? ' selected' : '') + '>' + escapeHtml(c.label) + '</option>').join('') +
    '</select></div>' +
    '<div><button class="btn" type="submit">' + (editing ? 'Simpan perubahan' : 'Tambah transaksi') + '</button>' +
    (editing ? ' <button class="btn ghost" type="button" id="cancel-edit">Batal</button>' : '') + '</div>' +
    '</div></form></section>' +
    '<div class="toolbar">' +
    '<div class="field"><label for="flt-cat">Kategori</label><select id="flt-cat"><option value="all">Semua kategori</option>' +
    '<option value="income"' + (txFilter.category === 'income' ? ' selected' : '') + '>Pemasukan</option>' +
    cats.map((c) => '<option value="' + c.id + '"' + (txFilter.category === c.id ? ' selected' : '') + '>' + escapeHtml(c.label) + '</option>').join('') +
    '</select></div>' +
    '<div class="field"><label for="flt-type">Jenis</label><select id="flt-type"><option value="all">Pemasukan &amp; pengeluaran</option><option value="in"' + (txFilter.type === 'in' ? ' selected' : '') + '>Pemasukan saja</option><option value="out"' + (txFilter.type === 'out' ? ' selected' : '') + '>Pengeluaran saja</option></select></div>' +
    '<div class="field"><label for="flt-q">Cari keterangan</label><input id="flt-q" type="search" placeholder="cth. pasar, listrik…" value="' + escapeHtml(txFilter.q) + '"></div>' +
    '</div>' +
    '<section class="card"><h2>' + list.length + ' transaksi ditampilkan</h2>' +
    '<p class="small muted">Total tampil: pemasukan <strong class="money-in">' + rupiah(shownIn) + '</strong> · pengeluaran <strong class="money-out">' + rupiah(shownOut) + '</strong></p>' +
    (list.length === 0 ? '<p class="empty">Tidak ada transaksi yang cocok dengan filter ini.</p>' :
    '<table><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="num">Jumlah</th><th class="hide-phone">Aksi</th></tr></thead><tbody>' +
    list.map((t) => {
      const row = txRow(t);
      return row.slice(0, -5) + '<td class="hide-phone"><button class="btn ghost small" type="button" data-edit="' + t.id + '">Ubah</button> ' +
        '<button class="btn danger small" type="button" data-del="' + t.id + '">Hapus</button></td></tr>';
    }).join('') + '</tbody></table>') +
    '</section>';

  $('#tx-form').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const desc = $('#f-desc').value.trim();
    const amount = Math.round(Number($('#f-amount').value));
    const date = $('#f-date').value;
    const type = $('#f-type').value;
    const category = type === 'in' ? 'income' : $('#f-cat').value;
    if (!desc || !amount || amount <= 0 || !date) return;
    if (editing) {
      Object.assign(editing, { desc, amount, date, type, category });
      editingId = null;
    } else {
      state.transactions.push({ id: nextId(), date, desc, category, type, amount });
    }
    saveState();
    renderTransactions();
  });
  const cancelBtn = $('#cancel-edit');
  if (cancelBtn) cancelBtn.addEventListener('click', () => { editingId = null; renderTransactions(); });
  $('#reset-btn').addEventListener('click', resetData);
  $('#flt-cat').addEventListener('change', (ev) => { txFilter.category = ev.target.value; renderTransactions(); });
  $('#flt-type').addEventListener('change', (ev) => { txFilter.type = ev.target.value; renderTransactions(); });
  $('#flt-q').addEventListener('input', (ev) => { txFilter.q = ev.target.value; renderTransactions(); });
  appEl.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => {
    editingId = Number(b.dataset.edit);
    renderTransactions();
    $('#tx-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }));
  appEl.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => {
    const t = state.transactions.find((x) => x.id === Number(b.dataset.del));
    if (t && confirm('Hapus transaksi "' + t.desc + '" (' + rupiah(t.amount) + ')?')) {
      state.transactions = state.transactions.filter((x) => x.id !== t.id);
      saveState();
      renderTransactions();
    }
  }));
}

// ---------- Budget ----------
function renderBudget() {
  const totalLimit = state.categories.reduce((s, c) => s + c.limit, 0);
  const totalSpent = state.categories.reduce((s, c) => s + spentByCategory(c.id), 0);
  const remaining = totalLimit - totalSpent;

  appEl.innerHTML =
    '<div class="page-head"><div><h1>Anggaran per Kategori</h1>' +
    '<p>Batas belanja bulanan November 2026 untuk setiap kategori. Ubah batasnya kapan pun — bilah kemajuan ikut berubah.</p></div></div>' +
    '<div class="grid grid-3" style="margin-bottom:16px">' +
    statCard('Total anggaran', rupiah(totalLimit), 'Untuk 8 kategori belanja') +
    statCard('Terpakai', rupiah(totalSpent), pct(totalSpent, totalLimit) + '% dari total anggaran') +
    statCard('Sisa anggaran', rupiah(remaining), remaining >= 0 ? 'Masih dalam batas bulan ini' : 'Melebihi total anggaran!') +
    '</div>' +
    '<section class="card"><h2>Batas tiap kategori</h2>' +
    '<p class="small muted">Terpakai dihitung dari transaksi 1–26 November 2026.</p>' +
    state.categories.map((c) => {
      const spent = spentByCategory(c.id);
      const p = pct(spent, c.limit);
      const left = c.limit - spent;
      return '<div class="bar-row" style="grid-template-columns:170px 1fr 220px">' +
        '<span><span class="cat-dot" style="background:' + c.color + '"></span>' + escapeHtml(c.label) + '</span>' +
        '<div><div class="bar"><i class="' + barClass(p) + '" style="width:' + Math.min(100, p) + '%"></i></div>' +
        '<div class="small muted">' + shortRp(spent) + ' dari ' + shortRp(c.limit) + ' · ' + p + '% · ' +
        (left >= 0 ? 'sisa ' + shortRp(left) : 'lebih ' + shortRp(-left)) + '</div></div>' +
        '<span style="display:flex;gap:6px;justify-content:flex-end"><input type="number" min="0" step="50000" value="' + c.limit + '" data-limit="' + c.id + '" aria-label="Batas ' + escapeHtml(c.label) + '" style="max-width:130px">' +
        '<button class="btn ghost small" type="button" data-save-limit="' + c.id + '">Simpan</button></span></div>';
    }).join('') +
    '<div class="tip" style="margin-top:14px"><strong>Tips:</strong> kategori yang melewati 80% berubah warna menjadi kuning, ' +
    'dan yang melewati batas menjadi merah. Naikkan batas hanya bila memang perlu — atau pindahkan sisa dari kategori lain.</div>' +
    '</section>';
  appEl.querySelectorAll('[data-save-limit]').forEach((b) => b.addEventListener('click', () => {
    const input = appEl.querySelector('input[data-limit="' + b.dataset.saveLimit + '"]');
    const value = Math.round(Number(input.value));
    const cat = state.categories.find((c) => c.id === b.dataset.saveLimit);
    if (cat && value >= 0) {
      cat.limit = value;
      saveState();
      renderBudget();
    }
  }));
}

// ---------- Goals ----------
function renderGoals() {
  const saved = state.goals.reduce((s, g) => s + g.saved, 0);
  const target = state.goals.reduce((s, g) => s + g.target, 0);
  appEl.innerHTML =
    '<div class="page-head"><div><h1>Target Tabungan</h1>' +
    '<p>Empat tujuan keuangan keluarga — dana darurat, liburan, laptop anak, dan renovasi dapur. Tambah dana tiap kali ada sisa.</p></div></div>' +
    '<div class="grid grid-3" style="margin-bottom:16px">' +
    statCard('Terkumpul semua tujuan', rupiah(saved), pct(saved, target) + '% dari total target') +
    statCard('Total target', rupiah(target), state.goals.length + ' tujuan aktif') +
    statCard('Masih dibutuhkan', rupiah(target - saved), 'Dengan tabungan Rp 2 jt/bulan, lunas dalam ' + Math.ceil((target - saved) / 2000000) + ' bulan') +
    '</div>' +
    '<div class="grid grid-2">' +
    state.goals.map((g) => {
      const p = pct(g.saved, g.target);
      return '<section class="card"><div class="goal-head"><strong>' + escapeHtml(g.name) + '</strong><span class="chip">' + p + '%</span></div>' +
        '<p class="small muted">' + escapeHtml(g.note) + '</p>' +
        '<div class="bar"><i style="width:' + Math.min(100, p) + '%;background:' + g.color + '"></i></div>' +
        '<p style="margin-top:10px"><strong>' + rupiah(g.saved) + '</strong> <span class="muted">dari ' + rupiah(g.target) + '</span><br>' +
        '<span class="small muted">Sisa ' + rupiah(g.target - g.saved) + ' lagi.</span></p>' +
        '<div style="display:flex;gap:8px"><input type="number" min="10000" step="10000" placeholder="Jumlah (Rp)" data-add="' + g.id + '" aria-label="Tambah dana ' + escapeHtml(g.name) + '">' +
        '<button class="btn small" type="button" data-fund="' + g.id + '">+ Tambah dana</button></div></section>';
    }).join('') +
    '</div>' +
    '<div class="tip" style="margin-top:16px"><strong>Target bulan ini:</strong> sisihkan <strong>' + rupiah(state.savingsTarget) + '</strong> ' +
    'dari sisa pemasukan. Sisa bulan ini ' + rupiah(totalIn() - totalOut()) + ' — target tabungan sudah tercapai.</div>';
  appEl.querySelectorAll('[data-fund]').forEach((b) => b.addEventListener('click', () => {
    const input = appEl.querySelector('input[data-add="' + b.dataset.fund + '"]');
    const amount = Math.round(Number(input.value));
    const goal = state.goals.find((g) => g.id === b.dataset.fund);
    if (goal && amount > 0) {
      goal.saved = Math.min(goal.target, goal.saved + amount);
      saveState();
      renderGoals();
    } else {
      input.focus();
    }
  }));
}

// ---------- Reports (hand-drawn canvas charts, no libraries) ----------
function drawDonut(canvas, slices, total) {
  const dpr = window.devicePixelRatio || 1;
  const size = 340;
  canvas.width = size * dpr; canvas.height = size * dpr;
  canvas.style.height = size + 'px';
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  const cx = size / 2, cy = size / 2, r = 130, inner = 82;
  let angle = -Math.PI / 2;
  slices.forEach((s) => {
    const sweep = (s.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = s.color;
    ctx.fill();
    angle += sweep;
  });
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath(); ctx.arc(cx, cy, inner, 0, Math.PI * 2); ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#1c2b28'; ctx.font = '800 20px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('Total belanja', cx, cy - 8);
  ctx.font = '800 17px system-ui, sans-serif';
  ctx.fillText(shortRp(total), cx, cy + 16);
  ctx.font = '13px system-ui, sans-serif'; ctx.fillStyle = '#5d6f6a';
  ctx.fillText('1–26 Nov 2026', cx, cy + 38);
}

function drawBars(canvas, data, maxValue, unitLabel) {
  const dpr = window.devicePixelRatio || 1;
  const w = 640, h = 260, padL = 64, padB = 34, padT = 16;
  canvas.width = w * dpr; canvas.height = h * dpr;
  canvas.style.height = h + 'px';
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  const plotW = w - padL - 16, plotH = h - padT - padB;
  ctx.strokeStyle = '#dce6e1'; ctx.lineWidth = 1;
  ctx.font = '12px system-ui, sans-serif'; ctx.fillStyle = '#5d6f6a'; ctx.textAlign = 'right';
  for (let i = 0; i <= 4; i++) {
    const y = padT + plotH - (plotH * i) / 4;
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - 16, y); ctx.stroke();
    ctx.fillText(shortRp((maxValue * i) / 4), padL - 8, y + 4);
  }
  const bw = Math.min(72, plotW / data.length - 28);
  data.forEach((d, i) => {
    const x = padL + (plotW / data.length) * i + (plotW / data.length - bw) / 2;
    const bh = (d.value / maxValue) * plotH;
    ctx.fillStyle = d.color;
    ctx.fillRect(x, padT + plotH - bh, bw, bh);
    ctx.fillStyle = '#1c2b28'; ctx.textAlign = 'center'; ctx.font = '700 13px system-ui, sans-serif';
    ctx.fillText(shortRp(d.value), x + bw / 2, padT + plotH - bh - 6);
    ctx.fillStyle = '#5d6f6a'; ctx.font = '12px system-ui, sans-serif';
    ctx.fillText(d.label, x + bw / 2, h - 12);
  });
  // (No top-left unit label: it collided with the tallest bar's value.)
}

function renderReports() {
  const spent = totalOut(), income = totalIn();
  const slices = state.categories
    .map((c) => ({ label: c.label, color: c.color, value: spentByCategory(c.id) }))
    .filter((s) => s.value > 0)
    .sort((a, b) => b.value - a.value);
  const weeks = [
    { label: '1–7 Nov', color: '#2e7d6b', value: 0 },
    { label: '8–14 Nov', color: '#2e7d6b', value: 0 },
    { label: '15–21 Nov', color: '#2e7d6b', value: 0 },
    { label: '22–26 Nov', color: '#d97706', value: 0 },
  ];
  state.transactions.filter((t) => t.type === 'out').forEach((t) => {
    const day = Number(t.date.slice(8, 10));
    const idx = day <= 7 ? 0 : day <= 14 ? 1 : day <= 21 ? 2 : 3;
    weeks[idx].value += t.amount;
  });
  const maxWeek = Math.max(...weeks.map((w) => w.value), 1);
  const top = slices[0];

  appEl.innerHTML =
    '<div class="page-head"><div><h1>Laporan November 2026</h1>' +
    '<p>Ke mana uang keluarga pergi bulan ini — per kategori, per minggu, dan dibanding pemasukan.</p></div></div>' +
    '<div class="grid grid-3" style="margin-bottom:16px">' +
    statCard('Pemasukan', rupiah(income), 'Gaji + freelance') +
    statCard('Pengeluaran', rupiah(spent), pct(spent, income) + '% dari pemasukan') +
    statCard('Kategori terbesar', escapeHtml(top.label), shortRp(top.value) + ' · ' + pct(top.value, spent) + '% dari belanja') +
    '</div>' +
    '<div class="grid grid-2">' +
    '<section class="card"><h2>Belanja per kategori</h2>' +
    '<canvas class="chart" id="donut" role="img" aria-label="Diagram lingkaran belanja per kategori"></canvas>' +
    '<div class="legend">' + slices.map((s) => '<span><span class="cat-dot" style="background:' + s.color + '"></span>' + escapeHtml(s.label) + ' · ' + pct(s.value, spent) + '%</span>').join('') + '</div></section>' +
    '<section class="card"><h2>Belanja per minggu</h2>' +
    '<canvas class="chart" id="weekbars" role="img" aria-label="Diagram batang belanja per minggu"></canvas>' +
    '<p class="small muted">Minggu keempat (22–26 Nov) masih berjalan — angkanya akan naik sampai 30 November.</p></section>' +
    '</div>' +
    '<section class="card" style="margin-top:16px"><h2>Pemasukan vs pengeluaran per minggu</h2>' +
    '<canvas class="chart" id="comparebars" role="img" aria-label="Perbandingan pemasukan dan pengeluaran per minggu"></canvas>' +
    '<p class="small" style="margin-top:10px">Pemasukan masuk di awal bulan (gaji 1 Nov, freelance 9 Nov), ' +
    'sementara pengeluaran tersebar merata — sekitar <strong>' + shortRp(spent / 26) + ' per hari</strong>. ' +
    'Dengan pola ini, keluarga menutup bulan dengan sisa <strong>' + rupiah(income - spent) + '</strong>.</p></section>' +
    '<section class="card" style="margin-top:16px"><h2>Tiga hal yang bisa dihemat bulan depan</h2>' +
    '<ol class="steps">' +
    '<li><strong>Makan di luar Rp ' + (spentByCategory('makanan')).toLocaleString('id-ID') + '.</strong> Masak 2 kali seminggu lebih sering bisa memangkas sekitar Rp 300.000.</li>' +
    '<li><strong>Transportasi Rp ' + (spentByCategory('transport')).toLocaleString('id-ID') + '.</strong> Ojek online 5x seminggu — naik motor sendiri 2 hari seminggu menghemat sekitar Rp 120.000.</li>' +
    '<li><strong>Hiburan Rp ' + (spentByCategory('hiburan')).toLocaleString('id-ID') + '.</strong> Satu langganan streaming yang jarang dipakai bisa dihentikan — hemat Rp 89.000/bulan.</li>' +
    '</ol></section>';

  drawDonut($('#donut'), slices, spent);
  drawBars($('#weekbars'), weeks, maxWeek, 'Pengeluaran per minggu');
  drawBars($('#comparebars'), [
    { label: 'Pemasukan', color: '#15803d', value: income },
    { label: 'Pengeluaran', color: '#c2410c', value: spent },
    { label: 'Sisa', color: '#d97706', value: income - spent },
  ], income, 'Bulan berjalan (Rp)');
}

// ---------- About ----------
function renderAbout() {
  appEl.innerHTML =
    '<div class="page-head"><div><h1>Cara Kerja DompetKita</h1>' +
    '<p>Situs anggaran rumah tangga yang berjalan sepenuhnya di peramban Anda — tanpa akun, tanpa server, tanpa biaya.</p></div></div>' +
    '<div class="grid grid-2">' +
    '<section class="card"><h2>Lima langkah memakai situs ini</h2><ol class="steps">' +
    '<li><strong>Lihat Dasbor</strong> untuk ringkasan bulan: pemasukan, pengeluaran, dan sisa uang.</li>' +
    '<li><strong>Catat setiap transaksi</strong> di halaman Transaksi — tambah, ubah, atau hapus kapan pun.</li>' +
    '<li><strong>Atur Anggaran</strong> per kategori di awal bulan, lalu pantau bilah kemajuannya.</li>' +
    '<li><strong>Simpan untuk tujuan</strong> di Target Tabungan — dana darurat, liburan, dan lainnya.</li>' +
    '<li><strong>Baca Laporan</strong> tiap akhir bulan untuk melihat ke mana uang pergi dan apa yang bisa dihemat.</li>' +
    '</ol></section>' +
    '<section class="card"><h2>Pertanyaan umum</h2>' +
    '<h3>Apakah data saya aman?</h3><p>Ya. Data hanya tersimpan di peramban Anda sendiri (localStorage). Tidak ada akun, tidak ada data yang dikirim ke server mana pun.</p>' +
    '<h3>Angka apa yang ditampilkan?</h3><p>Contoh bulan penuh Keluarga Santoso, November 2026: gaji Rp 12,5 juta, freelance Rp 1,2 juta, dan 30 transaksi nyata dari 1–26 November. Ubah apa pun — situs ini milik Anda.</p>' +
    '<h3>Bisakah dipakai di HP?</h3><p>Ya. Tata letak menyesuaikan layar kecil: kartu menumpuk, tabel menyederhanakan kolom aksi, dan semua tombol tetap bisa ditekan.</p>' +
    '<h3>Bagaimana cara mengembalikan data awal?</h3><p>Di halaman Transaksi ada tombol “Reset ke data awal” yang mengembalikan semua angka November 2026 seperti semula.</p>' +
    '</section></div>' +
    '<div class="tip" style="margin-top:16px"><strong>DompetKita</strong> — anggaran rumah tangga Keluarga Santoso, November 2026. ' +
    'Dibuat sebagai situs statis: buka <span style="font-family:monospace">index.html</span> di peramban apa pun, atau jalankan <span style="font-family:monospace">node serve.ts</span> lalu buka localhost:8080.</div>';
}

render();
