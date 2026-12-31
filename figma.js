// Penerapan desain Figma: navigasi, Pengaturan QRIS, Kelola Akun, periode & ekspor Excel
const QRIS_BAWAAN = 'images/qris-kios-adiba-03.png';
const qrisGambar = () => localStorage.getItem('qris_image') ?? QRIS_BAWAAN;
const merchant = () => localStorage.getItem('qris_merchant') || 'Kios Adiba 03';
const ikonSvg = {
  dashboard: '<svg class="mx-auto mb-1" width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l9-9 9 9M5 10v10h5v-6h4v6h5V10"></path></svg>',
  kasir: '<svg class="mx-auto mb-1" width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l2.7 10.3a2 2 0 002 1.5H17a2 2 0 001.9-1.4L21 6H6M9 20a1 1 0 100-2 1 1 0 000 2zm8 0a1 1 0 100-2 1 1 0 000 2z"></path></svg>',
  pengeluaran: '<svg class="mx-auto mb-1" width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2 7h20v12H2V7zm0 4h20M7 7V5h10v2m-7 9h6"></path></svg>',
  menu: '<svg class="mx-auto mb-1" width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 7h16v10H4V7zm3-4h10v4H7V3zm-3 10h16v4H4v-4zm4 2h2m4 0h2"></path></svg>',
  laporan: '<svg class="mx-auto mb-1" width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 20V10m5 10V4m6 16v-7m5 7H2"></path></svg>',
  riwayat: '<svg class="mx-auto mb-1" width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>',
  pengaturan: '<svg class="mx-auto mb-1" width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><circle cx="12" cy="12" r="3"></circle></svg>'
};
const ikon = [['dashboard', 'Dashboard'], ['kasir', 'Kasir'], ['pengeluaran', 'Pengeluaran'], ['menu', 'Menu & Stok'], ['laporan', 'Laporan'], ['riwayat', 'Riwayat Transaksi'], ['pengaturan', 'Pengaturan']];
const input = (id, label, extra = '') => `<label class="block text-sm font-semibold">${label}<input id="${id}" ${extra} class="w-full border rounded-lg p-3 mt-1 bg-white"></label>`;
const halaman = (id, judul, isi) => `<div id="${id}Page" class="page hidden"><div class="main-content"><header class="judul">${judul}<small>Kios Adiba 03</small></header><div class="container mx-auto p-4 grid md:grid-cols-2 gap-4">${isi}</div></div></div>`;

document.addEventListener('DOMContentLoaded', () => {
  document.body.insertAdjacentHTML('beforeend',
    halaman('pengaturan', 'Pengaturan', `
      <aside class="kartu pengaturan-list md:sticky md:top-4 self-start">
        <button type="button" class="pengaturan-item aktif" data-setting="qris" onclick="bukaPengaturan('qris')">
          <span><b>Pengaturan QRIS</b><small>Gambar dan nama merchant</small></span><span aria-hidden="true">›</span>
        </button>
        <button type="button" class="pengaturan-item" data-setting="akun" onclick="bukaPengaturan('akun')">
          <span><b>Kelola Akun</b><small>Tambah, ubah, dan hapus akun</small></span><span aria-hidden="true">›</span>
        </button>
        <button type="button" class="pengaturan-item" data-setting="toko" onclick="bukaPengaturan('toko')">
          <span><b>Info Toko</b><small>Nama, alamat, dan telepon</small></span><span aria-hidden="true">›</span>
        </button>
        <button type="button" class="pengaturan-item" data-setting="pajak" onclick="bukaPengaturan('pajak')">
          <span><b>Pengaturan Pajak</b><small>Persentase PPN transaksi</small></span><span aria-hidden="true">›</span>
        </button>
        <button type="button" class="pengaturan-item" data-setting="backup" onclick="bukaPengaturan('backup')">
          <span><b>Backup & Restore</b><small>Simpan atau pulihkan data aplikasi</small></span><span aria-hidden="true">›</span>
        </button>
      </aside>
      <div class="pengaturan-panel">
        <section id="setting-qris" class="kartu setting-panel space-y-4">
          <div><h2 class="text-lg font-bold">Pengaturan QRIS</h2><p class="text-sm text-gray-600">Atur kode QRIS yang digunakan saat pembayaran.</p></div>
          <div class="text-center"><img id="qrisAktif" alt="Preview QRIS" class="mx-auto max-h-80"><p id="qrisKosong">Belum ada gambar QRIS</p></div>
          <form id="qrisForm" class="space-y-3">${input('qrisNama', 'Nama merchant', 'required')}${input('qrisFile', 'Berkas JPG/PNG (maks. 2 MB)', 'type="file" accept="image/jpeg,image/png"')}
          <button class="tombol">Simpan QRIS</button><button type="button" id="qrisHapus" class="tombol garis">Hapus QRIS</button></form>
        </section>
        <section id="setting-akun" class="kartu setting-panel space-y-4 hidden">
          <div><h2 class="text-lg font-bold">Kelola Akun</h2><p class="text-sm text-gray-600">Tambah atau ubah akun kasir dan admin.</p></div>
          <div id="akunList" class="space-y-2"></div>
          <h3 id="akunJudul" class="text-lg font-bold border-t pt-4">Tambah Akun Baru</h3>
          <form id="akunForm" class="space-y-3"><input type="hidden" id="akunId">
          ${input('akunNama', 'Nama', 'required')}${input('akunUser', 'Username', 'required')}${input('akunSandi', 'Kata sandi (kosongkan jika tetap)', 'type="password" minlength="6"')}
          <label class="block text-sm font-semibold">Peran<select id="akunPeran" class="w-full border rounded-lg p-3 mt-1"><option value="kasir">Kasir</option><option value="admin">Admin / Owner</option></select></label>
          <button class="tombol">Simpan Akun</button></form>
        </section>
        <section id="setting-toko" class="kartu setting-panel space-y-4 hidden">
          <div><h2 class="text-lg font-bold">Info Toko</h2><p class="text-sm text-gray-600">Informasi toko yang dicetak pada struk transaksi.</p></div>
          <form id="tokoForm" class="space-y-3">
            ${input('tokoNama', 'Nama toko', 'required')}
            ${input('tokoAlamat', 'Alamat toko', 'required')}
            ${input('tokoTelepon', 'Nomor telepon', 'required')}
            <button class="tombol">Simpan Info Toko</button>
          </form>
        </section>
        <section id="setting-pajak" class="kartu setting-panel space-y-4 hidden">
          <div><h2 class="text-lg font-bold">Pengaturan Pajak</h2><p class="text-sm text-gray-600">Atur persentase PPN untuk perhitungan transaksi.</p></div>
          <form id="pajakForm" class="space-y-3">
            ${input('tokoPajak', 'Persentase PPN (%)', 'type="number" min="0" max="100" step="0.01" required')}
            <button class="tombol">Simpan Pengaturan Pajak</button>
          </form>
        </section>
        <section id="setting-backup" class="kartu setting-panel space-y-4 hidden">
          <div><h2 class="text-lg font-bold">Backup & Restore Data</h2><p class="text-sm text-gray-600">Cadangkan semua menu, transaksi, akun, pengeluaran, dan pengaturan.</p></div>
          <button type="button" class="tombol" onclick="backupData()">Unduh Backup Data</button>
          <label class="block text-sm font-semibold">Pulihkan dari file backup
            <input id="restoreFile" type="file" accept="application/json,.json" class="w-full border rounded-lg p-3 mt-1 bg-white" onchange="restoreData(this.files[0])">
          </label>
        </section>
      </div>`) +
    halaman('riwayat', 'Riwayat Transaksi', `<div class="kartu md:col-span-2">
      <div class="grid md:grid-cols-[1fr_auto_auto] gap-3 mb-4 no-print">
        <input id="riwayatCari" type="text" placeholder="Cari nomor nota atau kasir" class="w-full border rounded-lg p-3" oninput="tampilRiwayat()">
        <input id="riwayatMulai" type="date" class="border rounded-lg p-3" onchange="tampilRiwayat()">
        <input id="riwayatSelesai" type="date" class="border rounded-lg p-3" onchange="tampilRiwayat()">
      </div>
      <div class="overflow-x-auto"><table class="w-full"><thead><tr class="border-b"><th class="p-3 text-left">No. Nota</th><th class="p-3 text-left">Waktu</th><th class="p-3 text-left">Kasir</th><th class="p-3 text-left">Metode</th><th class="p-3 text-right">Total</th><th class="p-3 text-center">Aksi</th></tr></thead><tbody id="riwayatList"></tbody></table></div>
    </div>`) +
    `<nav id="bawah" class="no-print">${ikon.map(([p, n]) => `<button data-p="${p}" onclick="navigateTo('${p}')">${ikonSvg[p]}${n}</button>`).join('')}<button class="kasir-saja" onclick="logout()">Keluar</button></nav>`);
  el('sidebar').querySelector('nav').insertAdjacentHTML('beforeend', `<a onclick="navigateTo('pengaturan')" id="menu-pengaturan" class="menu-item flex items-center gap-3 px-4 py-3 text-white rounded-lg cursor-pointer mb-2">
    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
    <span class="font-semibold">Pengaturan</span>
  </a>
  <a onclick="navigateTo('riwayat')" id="menu-riwayat" class="menu-item flex items-center gap-3 px-4 py-3 text-white rounded-lg cursor-pointer mb-2">
    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
    <span class="font-semibold">Riwayat Transaksi</span>
  </a>`);
  el('dashboardPage').querySelector('.container').insertAdjacentHTML('beforeend', `<div class="admin-hp"><button class="tombol garis" onclick="navigateTo('pengaturan')">Pengaturan</button><button class="tombol garis" onclick="logout()">Keluar</button></div>`);
  el('startDate').closest('.grid').insertAdjacentHTML('beforebegin', `<div class="flex gap-2 mb-3">${[['Harian', 1], ['Mingguan', 7], ['Bulanan', 0]].map(([n, h]) => `<button class="tombol garis" onclick="periode(${h})">${n}</button>`).join('')}</div>`);
  document.querySelector('[onclick="window.print()"].flex-1').lastChild.textContent = ' Ekspor PDF';
  const h1 = document.querySelector('#loginPage h1'); h1.textContent = 'Kios Adiba 03'; h1.nextElementSibling.textContent = 'Kasir & Pembukuan';
  document.querySelector('#loginPage .bg-blue-50').hidden = true;
  el('qrisForm').onsubmit = simpanQris;
  el('qrisHapus').onclick = () => { if (isAdmin() && confirm('Hapus gambar QRIS?')) { localStorage.setItem('qris_image', ''); tampilQris(); } };
  el('akunForm').onsubmit = simpanAkun;
  el('tokoForm').onsubmit = simpanToko;
  el('pajakForm').onsubmit = simpanPajak;
  sinkronAlamatToko();
});

function sinkronAlamatToko() {
  const nama = localStorage.getItem('store_name') || 'Kios Adiba 03';
  const alamat = localStorage.getItem('store_address') || 'Jl. Sungguminasa - Takalar, Bontosunggu';
  document.querySelectorAll('.sidebar p.text-white.text-opacity-60').forEach(p => p.textContent = nama);
  document.querySelectorAll('#loginPage p.text-xs.text-gray-500').forEach(p => p.textContent = alamat);
  const laporanNama = document.querySelector('#laporanPage #reportContent h1');
  const laporanAlamat = document.querySelector('#laporanPage #reportContent h1 + p');
  if (laporanNama) laporanNama.textContent = nama.toUpperCase();
  if (laporanAlamat) laporanAlamat.textContent = alamat;
}

function tampilToko() {
  el('tokoNama').value = localStorage.getItem('store_name') || 'Kios Adiba 03';
  el('tokoAlamat').value = localStorage.getItem('store_address') || 'Bontosunggu, Bajeng, Gowa';
  el('tokoTelepon').value = localStorage.getItem('store_phone') || '';
  el('tokoPajak').value = localStorage.getItem('store_tax') || '0';
}
function bukaPengaturan(nama) {
  document.querySelectorAll('.pengaturan-item').forEach(item => {
    item.classList.toggle('aktif', item.dataset.setting === nama);
  });
  document.querySelectorAll('.setting-panel').forEach(panel => panel.classList.add('hidden'));
  const panel = el(`setting-${nama}`);
  if (panel) panel.classList.remove('hidden');
  if (nama === 'qris') tampilQris();
  if (nama === 'akun') tampilAkun();
  if (nama === 'toko') tampilToko();
  if (nama === 'pajak') el('tokoPajak').value = localStorage.getItem('store_tax') || '0';
}
function simpanToko(e) {
  e.preventDefault();
  if (!isAdmin()) return;
  localStorage.setItem('store_name', el('tokoNama').value.trim());
  localStorage.setItem('store_address', el('tokoAlamat').value.trim());
  localStorage.setItem('store_phone', el('tokoTelepon').value.trim());
  alert('Pengaturan toko disimpan');
  sinkronAlamatToko();
}
function simpanPajak(e) {
  e.preventDefault();
  if (!isAdmin()) return;
  const pajak = Number(el('tokoPajak').value);
  if (!Number.isFinite(pajak) || pajak < 0 || pajak > 100) return alert('Persentase PPN harus antara 0 sampai 100');
  localStorage.setItem('store_tax', String(pajak));
  alert('Pengaturan pajak disimpan');
  if (typeof updateCartDisplay === 'function') updateCartDisplay();
}

function backupData() {
  const cadangan = { app: 'LaciKu', versi: 1, exportedAt: new Date().toISOString(), data: {} };
  for (let i = 0; i < localStorage.length; i++) {
    const kunci = localStorage.key(i);
    if (!kunci || kunci === 'currentUser') continue;
    cadangan.data[kunci] = localStorage.getItem(kunci);
  }
  const blob = new Blob([JSON.stringify(cadangan, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `laciku_backup_${todayWita()}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

async function restoreData(file) {
  if (!file || !isAdmin()) return;
  try {
    const cadangan = JSON.parse(await file.text());
    if (cadangan.app !== 'LaciKu' || !cadangan.data || typeof cadangan.data !== 'object') {
      throw new Error('Format backup tidak valid');
    }
    if (!confirm('Pulihkan data dari backup? Data saat ini akan diganti.')) return;
    const janganHapus = new Set(['currentUser']);
    Object.keys(localStorage).forEach(kunci => {
      if (!janganHapus.has(kunci)) localStorage.removeItem(kunci);
    });
    Object.entries(cadangan.data).forEach(([kunci, nilai]) => {
      if (typeof nilai === 'string') localStorage.setItem(kunci, nilai);
    });
    alert('Backup berhasil dipulihkan. Halaman akan dimuat ulang.');
    location.reload();
  } catch (error) {
    alert(error.message || 'Gagal memulihkan backup');
  }
}

function tampilQris() {
  const g = qrisGambar(); el('qrisAktif').hidden = !g; el('qrisKosong').hidden = !!g; if (g) el('qrisAktif').src = g;
  el('qrisNama').value = merchant(); el('qrisFile').value = '';
}
async function simpanQris(e) {
  e.preventDefault(); if (!isAdmin()) return;
  const f = el('qrisFile').files[0];
  if (f) {
    const b = new Uint8Array(await f.slice(0, 4).arrayBuffer());
    const sah = (b[0] === 0xFF && b[1] === 0xD8) || (b[0] === 0x89 && b[1] === 0x50);
    if (!sah || f.size > 2 * 1024 * 1024) return alert('Berkas ditolak. Gunakan JPG/PNG maksimal 2 MB');
    const data = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(f); });
    try { localStorage.setItem('qris_image', data); } catch { return alert('Penyimpanan browser penuh, gunakan gambar lebih kecil'); }
  }
  localStorage.setItem('qris_merchant', el('qrisNama').value.trim()); tampilQris(); alert('QRIS disimpan');
}

function tampilAkun() {
  el('akunForm').reset(); el('akunId').value = '';
  el('akunJudul').textContent = 'Tambah Akun Baru';
  el('akunList').innerHTML = get('users').map(u => `<div class="kartu flex items-center justify-between gap-3"><div><b>${esc(u.name)}</b><br><small>${esc(u.username)} • ${u.role === 'admin' ? 'Admin' : 'Kasir'}</small></div><div class="flex gap-2"><button type="button" class="tombol garis px-3" onclick="ubahAkun(${u.id})">Ubah</button><button type="button" class="tombol garis px-3 text-red-600" onclick="hapusAkun(${u.id})">Hapus</button></div></div>`).join('');
}
function ubahAkun(id) { const u = get('users').find(x => x.id === id); el('akunId').value = id; el('akunNama').value = u.name; el('akunUser').value = u.username; el('akunPeran').value = u.role; el('akunSandi').value = ''; el('akunJudul').textContent = `Edit Akun: ${u.name}`; el('akunNama').focus(); }
function hapusAkun(id) {
  if (!isAdmin()) return;
  const users = get('users'), u = users.find(x => x.id === id);
  if (!u) return;
  if (u.role === 'admin' && users.filter(x => x.role === 'admin').length < 2) return alert('Harus ada minimal satu Admin');
  if (users.length <= 1) return alert('Minimal harus ada satu akun');
  if (confirm(`Hapus akun ${u.name}?`)) {
    put('users', users.filter(x => x.id !== id)); tampilAkun();
  }
}
function simpanAkun(e) {
  e.preventDefault(); if (!isAdmin()) return;
  const users = get('users'), id = Number(el('akunId').value), lama = users.find(u => u.id === id);
  const name = el('akunNama').value.trim(), username = el('akunUser').value.trim(), role = el('akunPeran').value, password = el('akunSandi').value;
  if (!name || !username || (!lama && !password)) return alert('Nama, username, dan kata sandi wajib diisi');
  if (users.some(u => u.id !== id && u.username.toLowerCase() === username.toLowerCase())) return alert('Username sudah dipakai');
  if (lama && lama.role === 'admin' && role !== 'admin' && users.filter(u => u.role === 'admin').length < 2) return alert('Harus ada minimal satu Admin');
  const data = { id: id || Date.now(), name, username, role };
  if (password) data.passwordHash = btoa(`laciku:${password}`);
  else if (lama?.passwordHash) data.passwordHash = lama.passwordHash;
  put('users', lama ? users.map(u => u.id === id ? data : u) : [...users, data]); tampilAkun();
}

function tampilRiwayat() {
  const cari = (el('riwayatCari')?.value || '').toLowerCase();
  const mulai = el('riwayatMulai')?.value || '';
  const selesai = el('riwayatSelesai')?.value || '';
  const transaksi = get('transactions').filter(t => {
    const cocokCari = `${t.no || ''} ${t.cashier || ''} ${t.paymentMethod || ''}`.toLowerCase().includes(cari);
    const cocokMulai = !mulai || t.date >= mulai;
    const cocokSelesai = !selesai || t.date <= selesai;
    return cocokCari && cocokMulai && cocokSelesai;
  }).sort((a, b) => (b.date + (b.time || '')).localeCompare(a.date + (a.time || '')));
  el('riwayatList').innerHTML = transaksi.map(t => `<tr class="border-b">
    <td class="p-3 font-mono">${esc(t.no || '#' + t.id)}</td>
    <td class="p-3">${esc(t.date)} ${esc(t.time || '')}</td>
    <td class="p-3">${esc(t.cashier || 'Kasir')}</td>
    <td class="p-3">${esc(t.paymentMethod || '-')}</td>
    <td class="p-3 text-right font-bold">${formatCurrency(t.total || 0)}</td>
    <td class="p-3 text-center whitespace-nowrap">
      <button class="text-primary font-semibold mr-3" onclick="cetakRiwayat(${t.id})">Cetak Struk</button>
      <button class="text-red-600 font-semibold" onclick="deleteTransaction(${t.id})">Hapus</button>
    </td>
  </tr>`).join('') || '<tr><td colspan="6" class="p-8 text-center text-gray-500">Belum ada transaksi</td></tr>';
}
function cetakRiwayat(id) {
  const transaksi = get('transactions').find(t => t.id === id);
  if (transaksi) showStrukModal(transaksi);
}

function periode(hari) {
  const akhir = todayWita();
  el('startDate').value = hari ? todayWita(new Date(Date.now() - (hari - 1) * 864e5)) : akhir.slice(0, 8) + '01';
  el('endDate').value = akhir; generateReport();
}
exportToExcel = () => {
  if (!window.XLSX) return alert('Pustaka Excel belum termuat, periksa koneksi internet');
  const dalam = x => x.date >= el('startDate').value && x.date <= el('endDate').value;
  const wb = XLSX.utils.book_new();
  const lembar = (n, rows) => XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), n);
  lembar('Penjualan', get('transactions').filter(dalam).map(t => ({ No: t.no || t.id, Tanggal: t.date, Waktu: t.time, Item: t.items.map(i => `${i.name} (${i.quantity}x)`).join('; '), Metode: t.paymentMethod, Total: t.total, Kasir: t.cashier })));
  lembar('Pengeluaran', get('expenses').filter(dalam).map(x => ({ Tanggal: x.date, Keterangan: x.description, Nominal: x.amount })));
  XLSX.writeFile(wb, `laporan_${el('startDate').value}_${el('endDate').value}.xlsx`);
};

const navPrd = navigateTo;
navigateTo = page => {
  if (['qris', 'akun'].includes(page)) page = 'pengaturan';
  if (currentUser && !isAdmin() && ['pengaturan'].includes(page)) page = 'kasir';
  navPrd(page);
  const aktif = currentPage === 'login' ? 'login' : (currentUser && !isAdmin() && ['dashboard', 'menu', 'laporan'].includes(page) ? 'kasir' : page);
  document.body.dataset.page = aktif;
  el('sidebar').classList.remove('open'); el('sidebarOverlay').classList.remove('active');
  document.querySelectorAll('#bawah [data-p]').forEach(b => b.classList.toggle('aktif', b.dataset.p === aktif));
  if (aktif === 'pengaturan') {
    tampilQris();
    tampilAkun();
    tampilToko();
    const aktifPengaturan = document.querySelector('.pengaturan-item.aktif');
    if (aktifPengaturan) bukaPengaturan(aktifPengaturan.dataset.setting);
  }
  if (aktif === 'riwayat') tampilRiwayat();
};
const bayarPrd = showPaymentModal;
showPaymentModal = () => {
  bayarPrd();
  const pajakPersen = Number(localStorage.getItem('store_tax') || 0);
  const pajak = Math.round(cartTotal() * pajakPersen / 100);
  el('totalPayment').value = formatCurrency(cartTotal() + pajak);
  const img = el('qrisPaymentSection').querySelector('img'); if (qrisGambar()) img.src = qrisGambar();
  el('qrisPaymentSection').querySelector('p').textContent = merchant();
  el('qrisBtn').disabled = !qrisGambar();
};
