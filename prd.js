// Penyesuaian PRD v1.2: menimpa fungsi lama, dimuat paling akhir
const get = k => JSON.parse(localStorage.getItem(k) || '[]');
const put = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const el = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const isAdmin = () => currentUser && currentUser.role === 'admin';
const menus = () => get('products').filter(p => !p.is_deleted);
const cartTotal = () => cart.reduce((s, i) => s + i.price * i.quantity, 0);

document.addEventListener('DOMContentLoaded', () => {
  const gambarBawaan = {
    'Kelapa Muda Original': 'images/es-kelapa-muda-original.jpg',
    'Es Kelapa Gula Merah': 'images/es-kelapa-gula-merah.jpg',
    'Es Kelapa Sirup': 'images/es-kelapa-sirup.jpg',
    'Air Kelapa Original / Gelas': 'images/air-kelapa-original.jpg'
  };
  const produkSaatIni = get('products');
  let adaPerubahanGambar = false;
  produkSaatIni.forEach(produk => {
    if (gambarBawaan[produk.name]) {
      produk.image = gambarBawaan[produk.name];
      adaPerubahanGambar = true;
    }
  });
  if (adaPerubahanGambar) put('products', produkSaatIni);

  if (!localStorage.getItem('prd12')) {
    put('products_lama', get('products'));
    put('products', [['Kelapa Muda Original', 12000, 25], ['Es Kelapa Gula Merah', 12000, 18], ['Es Kelapa Sirup', 10000, 8], ['Air Kelapa Original / Gelas', 5000, 30]]
      .map(([name, price, stock], i) => ({ id: i + 1, name, price, categoryId: 1, stock, image: gambarBawaan[name] })));
    localStorage.setItem('prd12', '1');
  }
  el('expenseCategory').required = true;
  el('expenseNote').required = true; el('expenseNote').minLength = 3; el('expenseNote').maxLength = 255; el('expenseNote').placeholder = 'Beli kelapa muda 30 butir';
  el('expenseAmount').min = 1;
  const bulan = el('monthFilter');
  if (bulan) {
    const namaBulan = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
    const sekarang = new Date();
    bulan.innerHTML = Array.from({length: 12}, (_, i) => {
      const d = new Date(sekarang.getFullYear(), sekarang.getMonth() - i, 1);
      const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      return `<option value="${value}">${namaBulan[d.getMonth()]} ${d.getFullYear()}</option>`;
    }).join('');
  }
  el('menuCategory').required = false; el('menuCategory').parentElement.hidden = true;
  el('menuCost').required = false;
  el('menuPrice').parentElement.insertAdjacentHTML('afterend', `<label class="block text-sm font-medium">Jumlah Stok
    <input type="number" id="menuStock" min="0" step="1" value="25" class="w-full px-4 py-2 border border-gray-300 rounded-lg mt-1" required>
  </label>
  <label class="block text-sm font-medium">Status<select id="menuStatus" class="w-full px-4 py-2 border rounded-lg mt-1"><option value="tersedia">Tersedia</option><option value="habis">Habis</option></select></label>`);
  el('menuStock').addEventListener('input', () => {
    el('menuStatus').value = Number(el('menuStock').value) <= 0 ? 'habis' : 'tersedia';
  });
  el('menuImage').accept = 'image/jpeg,image/png,image/webp';
});

const navLama = navigateTo;
navigateTo = page => {
  if (currentUser && !isAdmin() && ['dashboard', 'menu', 'laporan'].includes(page)) page = 'kasir';
  document.body.dataset.role = currentUser ? currentUser.role : '';
  navLama(page);
};

displayProducts = list => {
  const grid = el('menuGridKasir'); grid.innerHTML = '';
  const wadahKategori = el('categoryPills');
  if (wadahKategori) wadahKategori.hidden = true;
  list.filter(p => !p.is_deleted).forEach((p, i) => {
    const b = document.createElement('button');
    b.className = 'product-card masuk'; b.style.animationDelay = i * 40 + 'ms'; b.disabled = p.stock <= 0;
    b.innerHTML = `${p.image ? `<img src="${p.image}" alt="" class="w-full aspect-square object-cover">` : '<div class="aspect-square flex items-center justify-center bg-gray-100"><svg class="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 7h16v10H4zM7 7V5h10v2M8 12h8"></path></svg></div>'}
      <div class="p-3 text-left"><b class="text-sm">${esc(p.name)}</b><div class="font-bold text-primary">${formatCurrency(p.price)}</div><small class="${p.stock <= 0 ? 'text-red-600' : p.stock < 10 ? 'text-amber-700' : 'text-gray-500'}">${p.stock <= 0 ? 'Habis' : p.stock < 10 ? `Menipis: ${p.stock}` : `Stok: ${p.stock}`}</small></div>`;
    b.onclick = () => addToCart(p); grid.appendChild(b);
  });
};

function filterKasirKategori(id) {
  document.querySelectorAll('#categoryPills .category-pill').forEach(b => b.classList.remove('active'));
  if (window.event) window.event.currentTarget.classList.add('active');
  displayProducts(id === null ? menus() : menus().filter(p => p.categoryId === id));
}

createNominalButtons = total => {
  const c = el('nominalButtons'); c.innerHTML = '';
  [total, 10000, 20000, 50000, 100000].forEach((n, i) => {
    const b = document.createElement('button'); b.type = 'button';
    b.className = 'py-3 border-2 rounded-lg text-sm font-bold';
    b.textContent = i ? n / 1000 + 'rb' : 'Uang Pas'; b.disabled = n < total;
    b.onclick = () => selectNominal(n); c.appendChild(b);
  });
};

const metodeLama = selectPaymentMethod;
selectPaymentMethod = m => {
  metodeLama(m);
  const tombol = document.querySelector('[onclick="processPayment()"]');
  if (tombol) {
    tombol.textContent = 'Proses Bayar';
    tombol.disabled = false;
  }
};

let sedangSimpan = false;
processPayment = () => {
  if (sedangSimpan || !cart.length) return;
  const daftar = menus();
  if (cart.some(i => { const p = daftar.find(x => x.id === i.id); return !p || p.price !== i.price || p.stock <= 0; })) {
    alert('Harga atau status menu berubah. Keranjang dimuat ulang.'); closePaymentModal(); return loadMenuKasir();
  }
  const subtotal = cartTotal();
  const pajakPersen = Number(localStorage.getItem('store_tax') || 0);
  const pajak = Math.round(subtotal * pajakPersen / 100);
  const total = subtotal + pajak;
  const tunai = !el('cashPaymentSection').classList.contains('hidden');
  const bayar = tunai ? Number(el('cashReceived').value) : total;
  if (bayar < total) return alert('Uang yang diterima kurang dari total');
  sedangSimpan = true;
  const semua = get('transactions'), date = todayWita();
  const no = `KA03-${date.replace(/-/g, '')}-${String(semua.filter(t => t.date === date).length + 1).padStart(4, '0')}`;
  const t = { id: Date.now(), no, date, time: new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Makassar' }).slice(0, 5),
    items: cart.map(({ name, price, quantity }) => ({ name, price, quantity })), subtotal, discount: 0, tax: pajak, taxPercent: pajakPersen, total,
    paymentMethod: tunai ? 'Tunai' : 'QRIS', cashReceived: bayar, change: bayar - total, cashier: currentUser.name };
  put('transactions', [...semua, t]);
  closePaymentModal(); showStrukModal(t); loadMenuKasir();
  setTimeout(() => sedangSimpan = false, 500);
};

showStrukModal = t => {
  const row = (a, b) => `<div style="display:flex;justify-content:space-between"><span>${a}</span><span>${b}</span></div>`;
  const rp = n => n.toLocaleString('id-ID'), hr = '<hr style="border-top:1px dashed #000;margin:6px 0">';
  const namaToko = localStorage.getItem('store_name') || 'KIOS ADIBA 03';
  const alamatToko = localStorage.getItem('store_address') || 'Bontosunggu, Bajeng, Gowa';
  const teleponToko = localStorage.getItem('store_phone') || '';
  const pajakPersen = Number(localStorage.getItem('store_tax') || 0);
  const pajak = Math.round(t.total * pajakPersen / (100 + pajakPersen));
  el('strukModalContent').innerHTML = `<div style="width:58mm;margin:auto;padding:8px 0;font:11px monospace">
    <center><b>${esc(namaToko.toUpperCase())}</b><br>${esc(alamatToko)}${teleponToko ? '<br>' + esc(teleponToko) : ''}</center>${hr}
    No: ${t.no}<br>Waktu: ${t.date.split('-').reverse().join('/')} ${t.time} WITA<br>Kasir: ${esc(t.cashier)}${hr}
    ${t.items.map(i => esc(i.name) + row(`&nbsp;${i.quantity} x ${rp(i.price)}`, rp(i.quantity * i.price))).join('')}${hr}
    ${pajakPersen ? row(`PPN (${pajakPersen}%)`, rp(pajak)) : ''}${row('<b>TOTAL</b>', rp(t.total))}${row('Metode', t.paymentMethod)}${t.paymentMethod === 'Tunai' ? row('Bayar', rp(t.cashReceived)) + row('Kembali', rp(t.change)) : ''}${hr}<center>Terima kasih</center></div>`;
  el('strukModal').classList.remove('hidden');
};

loadMenuTable = () => {
  el('menuList').innerHTML = menus().map(p => `<tr class="border-b">
    <td class="p-4">${p.image ? `<img src="${p.image}" alt="" class="inline w-12 h-12 object-cover rounded mr-3">` : '<span class="inline-flex w-12 h-12 items-center justify-center rounded bg-gray-100 mr-3"><svg class="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 7h16v10H4zM7 7V5h10v2"></path></svg></span>'}<b>${esc(p.name)}</b></td>
    <td class="p-4 text-center"><span class="${p.stock < 10 ? 'text-red-600 font-bold' : 'text-primary font-semibold'}">${p.stock}</span> ${p.stock < 10 ? '• Menipis' : '• Tersedia'}</td>
    <td class="p-4 text-right">${formatCurrency(p.cost || 0)}</td>
    <td class="p-4 text-right">${formatCurrency(p.price)}</td>
    <td class="p-4 text-center"><button onclick="editProduct(${p.id})" class="mr-3 text-blue-600">Ubah</button><button onclick="deleteProduct(${p.id})" class="text-red-600">Hapus</button></td></tr>`).join('') || '<tr><td colspan="5" class="p-8 text-center">Belum ada produk</td></tr>';
  el('menuList').closest('table').querySelector('thead tr').innerHTML = '<th class="p-4 text-left">Produk</th><th class="p-4 text-center">Stok</th><th class="p-4 text-right">Harga Modal</th><th class="p-4 text-right">Harga Jual</th><th class="p-4 text-center">Aksi</th>';
};
const modalLama = showProductModal;
showProductModal = id => {
  modalLama(id);
  const p = menus().find(x => x.id === id);
  el('menuStatus').value = p && p.stock <= 0 ? 'habis' : 'tersedia';
  el('menuStock').value = p ? p.stock : 25;
};
showAddMenuModal = () => showProductModal();
saveProduct = () => {
  const id = Number(el('menuId').value) || 0, name = el('menuName').value.trim(), price = Number(el('menuPrice').value);
  if (!name || !Number.isInteger(price) || price <= 0) return alert('Nama wajib dan harga harus bilangan bulat di atas 0');
  if (menus().some(p => p.id !== id && p.name.toLowerCase() === name.toLowerCase())) return alert('Nama menu sudah dipakai');
  const img = el('previewImg'), semua = get('products');
  const lama = semua.find(p => p.id === id);
  const stokInput = Number(el('menuStock').value);
  if (!Number.isInteger(stokInput) || stokInput < 0) return alert('Jumlah stok harus bilangan bulat 0 atau lebih');
  const statusTersedia = el('menuStatus').value !== 'habis';
  const stok = statusTersedia ? stokInput : 0;
  const kategori = Number(el('menuCategory').value) || (lama && lama.categoryId) || 1;
  const modal = Number(el('menuCost').value) || (lama && lama.cost) || 0;
  const data = {
    id: id || Date.now(),
    name,
    price,
    cost: modal,
    categoryId: kategori,
    stock: stok,
    image: img.classList.contains('hidden') ? '' : img.src,
    promo: lama ? !!lama.promo : false,
    promoPrice: lama ? (lama.promoPrice || 0) : 0
  };
  const i = semua.findIndex(p => p.id === id);
  if (i < 0) semua.push(data); else semua[i] = data;
  put('products', semua); closeMenuModal(); loadMenuTable();
};
deleteProduct = id => { if (confirm('Hapus menu ini?')) { put('products', get('products').map(p => p.id === id ? { ...p, is_deleted: true } : p)); loadMenuTable(); } };

let editBiaya = null;
loadExpenses = () => {
  const f = el('monthFilter'); f.value = f.value || todayWita().slice(0, 7);
  const list = get('expenses').filter(e => e.date.startsWith(f.value)).sort((a, b) => b.date.localeCompare(a.date));
  el('expensesList').innerHTML = list.map(e => `<tr class="border-b masuk"><td class="p-4">${formatDate(e.date)}</td><td class="p-4">${esc(e.category || '-')}</td><td class="p-4">${esc(e.description || '-')}</td><td class="p-4 text-right">${formatCurrency(e.amount)}</td>
    <td class="p-4 text-center">${isAdmin() ? `<button onclick="showExpenseModal(${e.id})" class="mr-3 text-blue-600">Edit</button><button onclick="deleteExpense(${e.id})" class="text-red-600">Hapus</button>` : '-'}</td></tr>`).join('') || '<tr><td colspan="5" class="p-8 text-center">Belum ada pengeluaran</td></tr>';
  el('expensesList').closest('table').querySelector('thead tr').innerHTML = '<th class="p-4 text-left">Tanggal</th><th class="p-4 text-left">Kategori</th><th class="p-4 text-left">Keterangan</th><th class="p-4 text-right">Nominal</th><th class="p-4 text-center">Aksi</th>';
  el('monthTotal').textContent = formatCurrency(list.reduce((s, e) => s + e.amount, 0));
};
showExpenseModal = id => {
  el('expenseForm').reset(); editBiaya = isAdmin() && id ? id : null;
  const e = get('expenses').find(x => x.id === editBiaya);
  el('expenseDate').max = todayWita(); el('expenseDate').value = e ? e.date : todayWita();
  if (e) { el('expenseCategory').value = e.category || ''; el('expenseNote').value = e.description; el('expenseAmount').value = e.amount; }
  el('expenseModal').classList.remove('hidden');
};
showAddExpenseModal = () => showExpenseModal();
saveExpense = () => {
  const date = el('expenseDate').value, category = el('expenseCategory').value, description = el('expenseNote').value.trim(), amount = Number(el('expenseAmount').value);
  if (!date || date > todayWita() || !category || description.length < 3 || !Number.isInteger(amount) || amount <= 0) return alert('Periksa tanggal, kategori, keterangan (min. 3 huruf), dan nominal');
  const semua = get('expenses');
  if (editBiaya) Object.assign(semua.find(e => e.id === editBiaya), { date, category, description, amount, updated_by: currentUser.id, updated_at: new Date().toISOString() });
  else semua.push({ id: Date.now(), date, category, description, amount, id_user: currentUser.id });
  put('expenses', semua); closeExpenseModal(); loadExpenses();
};
deleteExpense = id => {
  if (!isAdmin() || !confirm('Hapus pengeluaran ini?')) return;
  const semua = get('expenses');
  put('expenses_terhapus', [...get('expenses_terhapus'), { ...semua.find(e => e.id === id), deleted_by: currentUser.id, deleted_at: new Date().toISOString() }]);
  put('expenses', semua.filter(e => e.id !== id)); loadExpenses();
};

const laporanLama = generateReport;
generateReport = () => {
  laporanLama();
  const list = get('transactions').filter(t => t.date >= el('startDate').value && t.date <= el('endDate').value);
  const jumlah = m => list.filter(t => (t.paymentMethod === 'QRIS') === (m === 'QRIS')).reduce((s, t) => s + t.total, 0);
  const porsi = {}; list.forEach(t => t.items.forEach(i => porsi[i.name] = (porsi[i.name] || 0) + i.quantity));
  const produk = get('products');
  const hpp = list.reduce((sum, t) => sum + t.items.reduce((itemSum, i) => {
    const p = produk.find(x => x.name === i.name);
    return itemSum + (Number(p?.cost) || 0) * i.quantity;
  }, 0), 0);
  const pengeluaran = get('expenses').filter(e => e.date >= el('startDate').value && e.date <= el('endDate').value).reduce((s, e) => s + e.amount, 0);
  const profit = list.reduce((s, t) => s + t.total, 0) - hpp - pengeluaran;
  el('netProfit').textContent = formatCurrency(profit); el('netProfit').style.color = profit < 0 ? '#C62828' : '';
  el('categoryChart').closest('.grid').innerHTML = `<div class="bg-white rounded-xl p-6 lg:col-span-2 masuk"><canvas id="categoryChart" hidden></canvas>
    <p>Tunai: <b>${formatCurrency(jumlah('Tunai'))}</b> · QRIS: <b>${formatCurrency(jumlah('QRIS'))}</b></p><h3 class="font-bold mt-4">Menu Terlaris</h3>
    ${Object.entries(porsi).sort((a, b) => b[1] - a[1]).map(([n, q]) => `<p>${esc(n)}: ${q} porsi</p>`).join('') || '<p>Belum ada data</p>'}</div>`;
};
