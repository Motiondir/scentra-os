/* ═══════════════════════════════════════════════════
   SCENTRA — app.js — Mobile-First Logic
   ═══════════════════════════════════════════════════ */

// ─────────────────────────────────────────────────
// DATA STORE
// ─────────────────────────────────────────────────

const DB = {
  get: (key) => JSON.parse(localStorage.getItem('scentra_' + key) || '[]'),
  set: (key, val) => localStorage.setItem('scentra_' + key, JSON.stringify(val)),
};

let inventory = DB.get('inventory');
let bottles   = DB.get('bottles');
let customers = DB.get('customers');
let orders    = DB.get('orders');

function save() {
  DB.set('inventory', inventory);
  DB.set('bottles', bottles);
  DB.set('customers', customers);
  DB.set('orders', orders);
}

// ─────────────────────────────────────────────────
// INIT & SPLASH
// ─────────────────────────────────────────────────

window.addEventListener('load', () => {
  setTimeout(() => {
    document.getElementById('splash').style.display = 'none';
    renderDashboard();
  }, 2000);
});

// ─────────────────────────────────────────────────
// NAVIGATION
// ─────────────────────────────────────────────────

const pageTitles = {
  dashboard: 'لوحة التحكم',
  inventory: 'إدارة الخام',
  bottles: 'حساب الزجاجات',
  customers: 'قاعدة العملاء',
  orders: 'الطلبات',
  reports: 'التقارير',
};

document.querySelectorAll('.bnav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const page = btn.dataset.page;
    navigateTo(page);
  });
});

function navigateTo(page) {
  document.querySelectorAll('.bnav-btn').forEach(b => b.classList.remove('active'));
  document.querySelector(`[data-page="${page}"]`).classList.add('active');
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('page-' + page).classList.add('active');
  document.getElementById('pageTitle').textContent = pageTitles[page];
  renderPageData(page);
}

function renderPageData(page) {
  if (page === 'dashboard') renderDashboard();
  if (page === 'inventory') renderInventory();
  if (page === 'bottles') renderBottles();
  if (page === 'customers') renderCustomers();
  if (page === 'orders') renderOrders();
  if (page === 'reports') renderReports();
}

// ─────────────────────────────────────────────────
// MODALS
// ─────────────────────────────────────────────────

function openModal(id) {
  document.getElementById(id).classList.add('open');
}

function closeModal(id) {
  document.getElementById(id).classList.remove('open');
  const inputs = document.querySelectorAll(`#${id} input, #${id} select, #${id} textarea`);
  inputs.forEach(i => i.value = '');
}

document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal(overlay.id);
  });
});

// ─────────────────────────────────────────────────
// TOAST
// ─────────────────────────────────────────────────

function showToast(msg, type = 'success') {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.className = `toast show ${type}`;
  setTimeout(() => { toast.classList.remove('show'); }, 3000);
}

// ─────────────────────────────────────────────────
// CONFIRM DIALOG
// ─────────────────────────────────────────────────

function confirmDelete(msg, callback) {
  document.getElementById('confirmMsg').textContent = msg;
  openModal('confirmModal');
  document.getElementById('confirmBtn').onclick = () => {
    callback();
    closeModal('confirmModal');
  };
}

// ─────────────────────────────────────────────────
// UNIQUE ID
// ─────────────────────────────────────────────────

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}

function formatDate(d) {
  if (!d) return '-';
  try {
    return new Date(d).toLocaleDateString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric' });
  } catch { return d; }
}

// ═══════════════════════════════════════════════════
// INVENTORY
// ═══════════════════════════════════════════════════

function openInvModal() {
  document.getElementById('invModalTitle').textContent = 'إضافة عطر';
  document.getElementById('inv-id').value = '';
  document.getElementById('inv-date').value = new Date().toISOString().split('T')[0];
  document.getElementById('inv-gender').value = 'حريمي';
  openModal('invModal');
}

function calcGramPrice() {
  const qty = parseFloat(document.getElementById('inv-qty').value) || 0;
  const price = parseFloat(document.getElementById('inv-price').value) || 0;
  const gp = qty > 0 ? (price / qty).toFixed(2) : '';
  document.getElementById('inv-gram-price').value = gp;
  const rem = document.getElementById('inv-remaining');
  if (!rem.value) rem.value = qty || '';
}

function saveInventory() {
  const name = document.getElementById('inv-name').value.trim();
  const gender = document.getElementById('inv-gender').value;
  const qty = parseFloat(document.getElementById('inv-qty').value);
  const price = parseFloat(document.getElementById('inv-price').value);
  const remaining = parseFloat(document.getElementById('inv-remaining').value) || qty;
  const date = document.getElementById('inv-date').value;
  const gramPrice = parseFloat(document.getElementById('inv-gram-price').value) || 0;
  const notes = document.getElementById('inv-notes').value.trim();
  const id = document.getElementById('inv-id').value;

  if (!name || !qty || !price) { showToast('الحقول المطلوبة ناقصة', 'error'); return; }

  const item = { id: id || uid(), name, gender, qty, price, remaining, date, gramPrice, notes };

  if (id) {
    inventory = inventory.map(i => i.id === id ? item : i);
  } else {
    inventory.push(item);
  }
  save();
  closeModal('invModal');
  renderInventory();
  renderDashboard();
  showToast('✓ تم الحفظ بنجاح');
}

function editInventory(id) {
  const item = inventory.find(i => i.id === id);
  if (!item) return;
  document.getElementById('invModalTitle').textContent = 'تعديل العطر';
  document.getElementById('inv-id').value = item.id;
  document.getElementById('inv-name').value = item.name;
  document.getElementById('inv-gender').value = item.gender;
  document.getElementById('inv-qty').value = item.qty;
  document.getElementById('inv-price').value = item.price;
  document.getElementById('inv-remaining').value = item.remaining;
  document.getElementById('inv-date').value = item.date;
  document.getElementById('inv-gram-price').value = item.gramPrice;
  document.getElementById('inv-notes').value = item.notes || '';
  openModal('invModal');
}

function deleteInventory(id) {
  confirmDelete('هل تحذف هذا العطر؟', () => {
    inventory = inventory.filter(i => i.id !== id);
    save();
    renderInventory();
    renderDashboard();
    showToast('تم الحذف', 'error');
  });
}

function renderInventory() {
  const search = (document.getElementById('searchInventory')?.value || '').toLowerCase();
  const gender = document.getElementById('filterGender')?.value || '';

  let data = inventory.filter(i => {
    const matchSearch = i.name.toLowerCase().includes(search);
    const matchGender = !gender || i.gender === gender;
    return matchSearch && matchGender;
  });

  const html = data.length ? data.map(item => {
    const pct = item.qty > 0 ? (item.remaining / item.qty * 100).toFixed(0) : 0;
    let statusColor = pct > 50 ? 'badge-green' : pct > 20 ? 'badge-yellow' : 'badge-red';
    let genderBadge = item.gender === 'حريمي' ? 'badge-purple' : item.gender === 'رجالي' ? 'badge-blue' : 'badge-gold';

    return `<div class="card">
      <div class="card-head">
        <div>
          <div class="card-title">${item.name}</div>
          <div class="card-sub">${item.gender} • ${formatDate(item.date)}</div>
        </div>
        <div class="card-actions">
          <button class="cbtn edit" onclick="editInventory('${item.id}')">✎</button>
          <button class="cbtn del" onclick="deleteInventory('${item.id}')">✕</button>
        </div>
      </div>
      <div class="card-rows">
        <div class="card-row">
          <span class="card-row-lbl">الكمية</span>
          <span>${item.qty} جم</span>
        </div>
        <div class="card-row">
          <span class="card-row-lbl">المتبقي</span>
          <span>${item.remaining} جم <span class="badge ${statusColor}">${pct}%</span></span>
        </div>
        <div class="card-row">
          <span class="card-row-lbl">سعر الجرام</span>
          <span class="card-row-val">${item.gramPrice} ج</span>
        </div>
      </div>
    </div>`;
  }).join('') : '<p class="empty-state">لا توجد عطور</p>';

  document.getElementById('inventoryCards').innerHTML = html;
}

// ═══════════════════════════════════════════════════
// BOTTLES
// ═══════════════════════════════════════════════════

function openBotModal() {
  document.getElementById('botModalTitle').textContent = 'حساب زجاجة';
  document.getElementById('bot-id').value = '';
  populateBotSelect();
  openModal('botModal');
}

function populateBotSelect() {
  const sel = document.getElementById('bot-perfume');
  const cur = sel.value;
  sel.innerHTML = '<option value="">-- اختر --</option>' +
    inventory.map(i => `<option value="${i.id}">${i.name} (${i.gender})</option>`).join('');
  if (cur) sel.value = cur;
}

function calcBottle() {
  const perfId = document.getElementById('bot-perfume').value;
  const size = parseFloat(document.getElementById('bot-size').value) || 0;
  const conc = parseFloat(document.getElementById('bot-concentration').value) || 0;
  const extras = parseFloat(document.getElementById('bot-extras').value) || 0;
  const botCost = parseFloat(document.getElementById('bot-bottle-cost').value) || 0;
  const sellPrice = parseFloat(document.getElementById('bot-sell-price').value) || 0;

  const perf = inventory.find(i => i.id === perfId);
  const gramPrice = perf ? perf.gramPrice : 0;

  const rawGrams = size * (conc / 100);
  const rawCost = rawGrams * gramPrice;
  const totalCost = rawCost + extras + botCost;
  const profit = sellPrice - totalCost;
  const margin = totalCost > 0 ? ((profit / totalCost) * 100).toFixed(1) : 0;

  document.getElementById('bot-raw-cost').textContent = rawCost.toFixed(2) + ' ج';
  document.getElementById('bot-total-cost').textContent = totalCost.toFixed(2) + ' ج';
  document.getElementById('bot-profit').textContent = profit.toFixed(2) + ' ج';
  document.getElementById('bot-margin').textContent = margin + '%';
}

function saveBottle() {
  const perfId = document.getElementById('bot-perfume').value;
  const size = parseFloat(document.getElementById('bot-size').value);
  if (!perfId || !size) { showToast('الحقول المطلوبة ناقصة', 'error'); return; }

  const conc = parseFloat(document.getElementById('bot-concentration').value) || 0;
  const extras = parseFloat(document.getElementById('bot-extras').value) || 0;
  const botCost = parseFloat(document.getElementById('bot-bottle-cost').value) || 0;
  const sellPrice = parseFloat(document.getElementById('bot-sell-price').value) || 0;
  const id = document.getElementById('bot-id').value;

  const perf = inventory.find(i => i.id === perfId);
  const gramPrice = perf ? perf.gramPrice : 0;
  const rawGrams = size * (conc / 100);
  const rawCost = rawGrams * gramPrice;
  const totalCost = rawCost + extras + botCost;
  const profit = sellPrice - totalCost;
  const margin = totalCost > 0 ? ((profit / totalCost) * 100).toFixed(1) : 0;

  const item = {
    id: id || uid(),
    perfumeId: perfId,
    perfumeName: perf?.name || '',
    gender: perf?.gender || '',
    size, conc, extras, botCost, rawCost, totalCost, sellPrice, profit, margin,
    date: new Date().toISOString().split('T')[0]
  };

  if (id) {
    bottles = bottles.map(b => b.id === id ? item : b);
  } else {
    bottles.push(item);
  }
  save();
  closeModal('botModal');
  renderBottles();
  renderDashboard();
  showToast('✓ تم الحفظ');
}

function editBottle(id) {
  const b = bottles.find(x => x.id === id);
  if (!b) return;
  document.getElementById('botModalTitle').textContent = 'تعديل الزجاجة';
  document.getElementById('bot-id').value = b.id;
  populateBotSelect();
  document.getElementById('bot-perfume').value = b.perfumeId;
  document.getElementById('bot-size').value = b.size;
  document.getElementById('bot-concentration').value = b.conc;
  document.getElementById('bot-extras').value = b.extras;
  document.getElementById('bot-bottle-cost').value = b.botCost;
  document.getElementById('bot-sell-price').value = b.sellPrice;
  calcBottle();
  openModal('botModal');
}

function deleteBottle(id) {
  confirmDelete('حذف هذا الحساب؟', () => {
    bottles = bottles.filter(b => b.id !== id);
    save();
    renderBottles();
    showToast('تم الحذف', 'error');
  });
}

function renderBottles() {
  const html = bottles.length ? bottles.map(b => `
    <div class="card">
      <div class="card-head">
        <div>
          <div class="card-title">${b.perfumeName}</div>
          <div class="card-sub">${b.size}مل (${b.conc}%) • ${b.gender}</div>
        </div>
        <div class="card-actions">
          <button class="cbtn edit" onclick="editBottle('${b.id}')">✎</button>
          <button class="cbtn del" onclick="deleteBottle('${b.id}')">✕</button>
        </div>
      </div>
      <div class="card-rows">
        <div class="card-row">
          <span>تكلفة الخام</span>
          <span>${b.rawCost.toFixed(2)} ج</span>
        </div>
        <div class="card-row">
          <span>التكلفة الإجمالية</span>
          <span>${b.totalCost.toFixed(2)} ج</span>
        </div>
        <div class="card-row">
          <span>سعر البيع</span>
          <span class="card-row-val">${b.sellPrice} ج</span>
        </div>
        <div class="card-row">
          <span>الربح</span>
          <span class="card-row-val" style="color:${b.profit >= 0 ? '#22c55e' : '#ef4444'}">${b.profit.toFixed(2)} ج (${b.margin}%)</span>
        </div>
      </div>
    </div>
  `).join('') : '<p class="empty-state">لا توجد حسابات</p>';
  document.getElementById('bottleCards').innerHTML = html;
}

// ═══════════════════════════════════════════════════
// CUSTOMERS
// ═══════════════════════════════════════════════════

function openCustModal() {
  document.getElementById('custModalTitle').textContent = 'إضافة عميل';
  document.getElementById('cust-id').value = '';
  openModal('custModal');
}

function saveCustomer() {
  const name = document.getElementById('cust-name').value.trim();
  const phone = document.getElementById('cust-phone').value.trim();
  if (!name || !phone) { showToast('الاسم والتليفون مطلوبان', 'error'); return; }

  const address = document.getElementById('cust-address').value.trim();
  const prefGender = document.getElementById('cust-pref-gender').value;
  const favPerfume = document.getElementById('cust-fav-perfume').value.trim();
  const notes = document.getElementById('cust-notes').value.trim();
  const id = document.getElementById('cust-id').value;

  const item = {
    id: id || uid(),
    name, phone, address, prefGender, favPerfume, notes,
    date: new Date().toISOString().split('T')[0]
  };

  if (id) {
    customers = customers.map(c => c.id === id ? item : c);
  } else {
    customers.push(item);
  }
  save();
  closeModal('custModal');
  renderCustomers();
  renderDashboard();
  showToast('✓ تم الحفظ');
}

function editCustomer(id) {
  const c = customers.find(x => x.id === id);
  if (!c) return;
  document.getElementById('custModalTitle').textContent = 'تعديل البيانات';
  document.getElementById('cust-id').value = c.id;
  document.getElementById('cust-name').value = c.name;
  document.getElementById('cust-phone').value = c.phone;
  document.getElementById('cust-address').value = c.address || '';
  document.getElementById('cust-pref-gender').value = c.prefGender || '';
  document.getElementById('cust-fav-perfume').value = c.favPerfume || '';
  document.getElementById('cust-notes').value = c.notes || '';
  openModal('custModal');
}

function deleteCustomer(id) {
  confirmDelete('حذف هذا العميل؟', () => {
    customers = customers.filter(c => c.id !== id);
    save();
    renderCustomers();
    renderDashboard();
    showToast('تم الحذف', 'error');
  });
}

function renderCustomers() {
  const search = (document.getElementById('searchCustomer')?.value || '').toLowerCase();
  let data = customers.filter(c =>
    c.name.toLowerCase().includes(search) || c.phone.includes(search)
  );

  const html = data.length ? data.map(c => {
    const orderCount = orders.filter(o => o.customerId === c.id).length;
    const genderBadge = c.prefGender === 'حريمي' ? 'badge-purple' : c.prefGender === 'رجالي' ? 'badge-blue' : 'badge-gold';
    return `<div class="card">
      <div class="card-head">
        <div>
          <div class="card-title">${c.name}</div>
          <div class="card-sub">${c.phone}</div>
        </div>
        <div class="card-actions">
          <button class="cbtn edit" onclick="editCustomer('${c.id}')">✎</button>
          <button class="cbtn del" onclick="deleteCustomer('${c.id}')">✕</button>
        </div>
      </div>
      <div class="card-rows">
        ${c.prefGender ? `<div class="card-row"><span>المفضل</span><span><span class="badge ${genderBadge}">${c.prefGender}</span></span></div>` : ''}
        ${c.favPerfume ? `<div class="card-row"><span>العطر</span><span>${c.favPerfume}</span></div>` : ''}
        ${c.address ? `<div class="card-row"><span>العنوان</span><span>${c.address}</span></div>` : ''}
        <div class="card-row"><span>الطلبات</span><span class="badge badge-green">${orderCount}</span></div>
      </div>
    </div>`;
  }).join('') : '<p class="empty-state">لا يوجد عملاء</p>';

  document.getElementById('customerCards').innerHTML = html;
}

// ═══════════════════════════════════════════════════
// ORDERS
// ═══════════════════════════════════════════════════

function openOrdModal() {
  document.getElementById('ordModalTitle').textContent = 'طلب جديد';
  document.getElementById('ord-id').value = '';
  populateOrdSelects();
  document.getElementById('ord-date').value = new Date().toISOString().split('T')[0];
  document.getElementById('ord-status').value = 'pending';
  openModal('ordModal');
}

function populateOrdSelects() {
  const custSel = document.getElementById('ord-customer');
  const perfSel = document.getElementById('ord-perfume');
  const curCust = custSel.value;
  const curPerf = perfSel.value;

  custSel.innerHTML = '<option value="">-- اختر عميل --</option>' +
    customers.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
  perfSel.innerHTML = '<option value="">-- اختر عطر --</option>' +
    bottles.map(b => `<option value="${b.id}">${b.perfumeName} (${b.size}مل)</option>`).join('');

  if (curCust) custSel.value = curCust;
  if (curPerf) perfSel.value = curPerf;
}

function fillOrderPrice() {
  const botId = document.getElementById('ord-perfume').value;
  const bot = bottles.find(b => b.id === botId);
  if (bot) {
    document.getElementById('ord-sell-price').value = bot.sellPrice;
    document.getElementById('ord-qty').value = bot.size;
    calcOrderProfit();
  }
}

function calcOrderProfit() {
  const botId = document.getElementById('ord-perfume').value;
  const sellPrice = parseFloat(document.getElementById('ord-sell-price').value) || 0;
  const bot = bottles.find(b => b.id === botId);
  const cost = bot ? bot.totalCost : 0;
  const profit = sellPrice - cost;
  document.getElementById('ord-profit').textContent = profit.toFixed(2) + ' ج';
}

function saveOrder() {
  const custId = document.getElementById('ord-customer').value;
  const perfId = document.getElementById('ord-perfume').value;
  if (!custId || !perfId) { showToast('اختر عميل وعطر', 'error'); return; }

  const qty = parseFloat(document.getElementById('ord-qty').value) || 0;
  const sellPrice = parseFloat(document.getElementById('ord-sell-price').value) || 0;
  const date = document.getElementById('ord-date').value;
  const status = document.getElementById('ord-status').value;
  const notes = document.getElementById('ord-notes').value.trim();
  const id = document.getElementById('ord-id').value;

  const cust = customers.find(c => c.id === custId);
  const bot = bottles.find(b => b.id === perfId);
  const profit = sellPrice - (bot?.totalCost || 0);

  const item = {
    id: id || uid(),
    customerId: custId,
    customerName: cust?.name || '',
    bottleId: perfId,
    perfumeName: bot?.perfumeName || '',
    bottleSize: bot?.size || qty,
    qty, sellPrice, profit, date, status, notes
  };

  if (id) {
    orders = orders.map(o => o.id === id ? item : o);
  } else {
    orders.push(item);
  }
  save();
  closeModal('ordModal');
  renderOrders();
  renderDashboard();
  showToast('✓ تم الحفظ');
}

function editOrder(id) {
  const o = orders.find(x => x.id === id);
  if (!o) return;
  document.getElementById('ordModalTitle').textContent = 'تعديل الطلب';
  document.getElementById('ord-id').value = o.id;
  populateOrdSelects();
  document.getElementById('ord-customer').value = o.customerId;
  document.getElementById('ord-perfume').value = o.bottleId;
  document.getElementById('ord-qty').value = o.qty;
  document.getElementById('ord-sell-price').value = o.sellPrice;
  document.getElementById('ord-date').value = o.date;
  document.getElementById('ord-status').value = o.status;
  document.getElementById('ord-notes').value = o.notes || '';
  calcOrderProfit();
  openModal('ordModal');
}

function deleteOrder(id) {
  confirmDelete('حذف هذا الطلب؟', () => {
    orders = orders.filter(o => o.id !== id);
    save();
    renderOrders();
    renderDashboard();
    showToast('تم الحذف', 'error');
  });
}

function renderOrders() {
  const search = (document.getElementById('searchOrders')?.value || '').toLowerCase();
  const status = document.getElementById('filterStatus')?.value || '';

  let data = orders.filter(o => {
    const matchS = o.customerName.toLowerCase().includes(search) || o.perfumeName.toLowerCase().includes(search);
    const matchSt = !status || o.status === status;
    return matchS && matchSt;
  });

  const html = data.length ? data.map(o => {
    const statusBadge = o.status === 'done' ? 'badge-green' : o.status === 'cancelled' ? 'badge-red' : 'badge-yellow';
    const profitColor = o.profit >= 0 ? '#22c55e' : '#ef4444';
    return `<div class="card">
      <div class="card-head">
        <div>
          <div class="card-title">${o.customerName}</div>
          <div class="card-sub">${o.perfumeName} • ${formatDate(o.date)}</div>
        </div>
        <div class="card-actions">
          <button class="cbtn edit" onclick="editOrder('${o.id}')">✎</button>
          <button class="cbtn del" onclick="deleteOrder('${o.id}')">✕</button>
        </div>
      </div>
      <div class="card-rows">
        <div class="card-row">
          <span>الحالة</span>
          <span><span class="badge ${statusBadge}">${o.status === 'done' ? 'مكتمل' : o.status === 'cancelled' ? 'ملغي' : 'انتظار'}</span></span>
        </div>
        <div class="card-row">
          <span>سعر البيع</span>
          <span>${o.sellPrice} ج</span>
        </div>
        <div class="card-row">
          <span>الربح</span>
          <span style="color:${profitColor}">${o.profit.toFixed(2)} ج</span>
        </div>
      </div>
    </div>`;
  }).join('') : '<p class="empty-state">لا توجد طلبات</p>';

  document.getElementById('orderCards').innerHTML = html;
}

// ═══════════════════════════════════════════════════
// DASHBOARD
// ═══════════════════════════════════════════════════

function renderDashboard() {
  document.getElementById('s-perfumes').textContent = inventory.length;
  document.getElementById('s-customers').textContent = customers.length;
  document.getElementById('s-orders').textContent = orders.length;
  const totalProfit = orders.filter(o => o.status === 'done').reduce((s, o) => s + o.profit, 0);
  document.getElementById('s-profit').textContent = totalProfit.toFixed(0);

  // Low stock
  const lowStock = inventory.filter(i => {
    const pct = i.qty > 0 ? i.remaining / i.qty * 100 : 0;
    return pct <= 25;
  });
  const lowEl = document.getElementById('d-lowstock');
  if (lowStock.length) {
    lowEl.innerHTML = lowStock.map(i => {
      const pct = i.qty > 0 ? (i.remaining / i.qty * 100).toFixed(0) : 0;
      return `<div class="alert-item ${pct <= 10 ? 'danger' : 'warn'}">
        <strong>${i.name}</strong>
        <span>${i.remaining} جم (${pct}%)</span>
      </div>`;
    }).join('');
  } else {
    lowEl.innerHTML = `<p class="empty-state">لا توجد تنبيهات 🎉</p>`;
  }

  // Recent orders
  const recent = [...orders].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
  const recentEl = document.getElementById('d-recentorders');
  if (recent.length) {
    recentEl.innerHTML = recent.map(o => `
      <div class="alert-item">
        <strong>${o.customerName}</strong>
        <span>${o.sellPrice} ج</span>
      </div>
    `).join('');
  } else {
    recentEl.innerHTML = `<p class="empty-state">لا توجد طلبات</p>`;
  }

  // Top profit
  const perfProfits = {};
  orders.filter(o => o.status === 'done').forEach(o => {
    perfProfits[o.perfumeName] = (perfProfits[o.perfumeName] || 0) + o.profit;
  });
  const top = Object.entries(perfProfits).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const topEl = document.getElementById('d-topprofit');
  if (top.length) {
    topEl.innerHTML = top.map(([name, profit]) => `
      <div class="alert-item">
        <strong>${name}</strong>
        <span style="color:#22c55e">${profit.toFixed(0)} ج</span>
      </div>
    `).join('');
  } else {
    topEl.innerHTML = `<p class="empty-state">لا توجد بيانات</p>`;
  }

  // Pie chart
  drawPieChart();
}

function drawPieChart() {
  const canvas = document.getElementById('genderChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const female = inventory.filter(i => i.gender === 'حريمي').length;
  const male = inventory.filter(i => i.gender === 'رجالي').length;
  const uni = inventory.filter(i => i.gender === 'unisex').length;
  const total = female + male + uni;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (total === 0) {
    ctx.fillStyle = '#3d3548';
    ctx.beginPath();
    ctx.arc(75, 75, 65, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  const data = [female, male, uni].filter(v => v > 0);
  const labels = ['حريمي', 'رجالي', 'يونيسكس'].filter((_, i) => [female, male, uni][i] > 0);
  const colors = ['#9333ea', '#3b82f6', '#f59e0b'];
  const usedColors = colors.filter((_, i) => [female, male, uni][i] > 0);

  let start = -Math.PI / 2;
  data.forEach((val, i) => {
    const angle = (val / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(75, 75);
    ctx.arc(75, 75, 65, start, start + angle);
    ctx.closePath();
    ctx.fillStyle = usedColors[i];
    ctx.fill();
    start += angle;
  });

  ctx.beginPath();
  ctx.arc(75, 75, 35, 0, Math.PI * 2);
  ctx.fillStyle = '#1a1520';
  ctx.fill();

  ctx.fillStyle = '#e0c97f';
  ctx.font = 'bold 24px Playfair Display';
  ctx.textAlign = 'center';
  ctx.fillText(total, 75, 80);

  const legendEl = document.getElementById('pieLegend');
  if (legendEl) {
    legendEl.innerHTML = labels.map((label, i) =>
      `<div class="pie-legend-item">
        <div class="pie-legend-dot" style="background:${usedColors[i]}"></div>
        <span>${label}: ${data[i]}</span>
      </div>`
    ).join('');
  }
}

// ═══════════════════════════════════════════════════
// REPORTS
// ═══════════════════════════════════════════════════

function renderReports() {
  const invEl = document.getElementById('rep-inventory');
  const totalQty = inventory.reduce((s, i) => s + i.qty, 0);
  const totalValue = inventory.reduce((s, i) => s + i.price, 0);
  const lowStockCount = inventory.filter(i => i.qty > 0 && i.remaining / i.qty * 100 <= 25).length;
  invEl.innerHTML = `
    <div class="rep-row"><span>إجمالي الأصناف</span><span class="rep-val">${inventory.length}</span></div>
    <div class="rep-row"><span>إجمالي الكمية</span><span class="rep-val">${totalQty} جم</span></div>
    <div class="rep-row"><span>إجمالي التكلفة</span><span class="rep-val">${totalValue} ج</span></div>
    <div class="rep-row"><span>المخزون المنخفض</span><span class="rep-val" style="color:#f59e0b">${lowStockCount}</span></div>
  `;

  const doneOrders = orders.filter(o => o.status === 'done');
  const totalRevenue = doneOrders.reduce((s, o) => s + o.sellPrice, 0);
  const totalProfit = doneOrders.reduce((s, o) => s + o.profit, 0);
  const salesEl = document.getElementById('rep-sales');
  salesEl.innerHTML = `
    <div class="rep-row"><span>إجمالي الطلبات</span><span class="rep-val">${orders.length}</span></div>
    <div class="rep-row"><span>طلبات مكتملة</span><span class="rep-val">${doneOrders.length}</span></div>
    <div class="rep-row"><span>إجمالي الإيرادات</span><span class="rep-val">${totalRevenue} ج</span></div>
    <div class="rep-row"><span>إجمالي الأرباح</span><span class="rep-val" style="color:#22c55e">${totalProfit.toFixed(2)} ج</span></div>
  `;

  const custEl = document.getElementById('rep-customers');
  const femaleCount = customers.filter(c => c.prefGender === 'حريمي').length;
  const maleCount = customers.filter(c => c.prefGender === 'رجالي').length;
  custEl.innerHTML = `
    <div class="rep-row"><span>إجمالي العملاء</span><span class="rep-val">${customers.length}</span></div>
    <div class="rep-row"><span>عملاء حريمي</span><span class="rep-val" style="color:#c084fc">${femaleCount}</span></div>
    <div class="rep-row"><span>عملاء رجالي</span><span class="rep-val" style="color:#60a5fa">${maleCount}</span></div>
  `;

  const perfSales = {};
  orders.filter(o => o.status === 'done').forEach(o => {
    if (!perfSales[o.perfumeName]) perfSales[o.perfumeName] = { count: 0, profit: 0 };
    perfSales[o.perfumeName].count++;
    perfSales[o.perfumeName].profit += o.profit;
  });
  const top = Object.entries(perfSales).sort((a, b) => b[1].count - a[1].count).slice(0, 5);
  const topEl = document.getElementById('rep-top');
  topEl.innerHTML = top.length ? top.map(([name, data]) =>
    `<div class="rep-row"><span>${name}</span><span class="rep-val">${data.count} طلب</span></div>`
  ).join('') : '<p class="empty-state">لا توجد مبيعات بعد</p>';
}

function exportReport() {
  const doneOrders = orders.filter(o => o.status === 'done');
  const totalProfit = doneOrders.reduce((s, o) => s + o.profit, 0);
  let content = `SCENTRA — تقرير\n${new Date().toLocaleDateString('ar-EG')}\n${'='.repeat(40)}\n\n`;
  content += `📦 الأصناف: ${inventory.length}\n💼 الطلبات: ${orders.length}\n👥 العملاء: ${customers.length}\n💰 الأرباح: ${totalProfit.toFixed(2)} ج\n`;

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `scentra-${new Date().toISOString().split('T')[0]}.txt`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('✓ تم تصدير التقرير');
}

// ═══════════════════════════════════════════════════
// BACKUP & RESTORE
// ═══════════════════════════════════════════════════

function exportBackup() {
  const backup = {
    version: '1.1',
    exportedAt: new Date().toISOString(),
    appName: 'Scentra Business',
    data: { inventory, bottles, customers, orders }
  };

  const json = JSON.stringify(backup, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `scentra-backup-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('✓ تم حفظ النسخة');
}

function importBackup(event) {
  const file = event.target.files[0];
  if (!file) return;

  if (!file.name.endsWith('.json')) {
    showToast('يجب أن يكون الملف .json', 'error');
    return;
  }

  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const backup = JSON.parse(e.target.result);
      if (!backup.data || backup.appName !== 'Scentra Business') {
        showToast('ملف غير صحيح', 'error');
        return;
      }

      const confirmed = confirm('هل تريد استعادة هذه النسخة؟\nسيتم استبدال البيانات الحالية');
      if (!confirmed) return;

      inventory = backup.data.inventory || [];
      bottles = backup.data.bottles || [];
      customers = backup.data.customers || [];
      orders = backup.data.orders || [];
      save();
      renderDashboard();
      showToast('✓ تمت الاستعادة');
    } catch (err) {
      showToast('خطأ في قراءة الملف', 'error');
    }
    event.target.value = '';
  };
  reader.readAsText(file);
}
