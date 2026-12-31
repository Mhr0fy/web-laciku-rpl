# LaciKu - Testing Guide untuk Fitur Baru

## 🎯 3 Fitur Baru yang Ditambahkan

1. **Metode Pembayaran Cash/QRIS**
2. **Hapus Transaksi**
3. **Tampilkan Struk (Tidak Auto-Print)**

---

## 📋 Test Cases

### TEST 1: Metode Pembayaran CASH ✅

**Steps:**
1. Login sebagai kasir (kasir/kasir123)
2. Navigasi ke halaman "Kasir"
3. Tambahkan beberapa produk ke keranjang (misal: 2x Es Kelapa Muda)
4. Klik tombol "Bayar"
5. Modal pembayaran muncul dengan **Cash** sebagai default (tombol hijau)
6. Lihat "Pilih Nominal" - ada tombol "Uang Pas" dan nominal lainnya

**Sub-test A: Uang Pas**
- Klik tombol "Uang Pas"
- Input "Atau Masukkan Nominal" terisi otomatis sesuai total
- Kembalian = Rp 0
- Klik "Proses"
- Modal struk muncul ✅

**Sub-test B: Pilih Nominal 50rb**
- Total: Rp 24.000
- Klik tombol "50rb"
- Input terisi: 50000
- Kembalian: Rp 26.000
- Klik "Proses"
- Modal struk muncul ✅

**Sub-test C: Input Manual**
- Ketik manual: 30000
- Kembalian update otomatis: Rp 6.000
- Klik "Proses"
- Modal struk muncul ✅

**Sub-test D: Validasi - Uang Kurang**
- Ketik manual: 10000 (kurang dari total 24000)
- Klik "Proses"
- Alert muncul: "Uang yang diterima kurang dari total pembayaran" ❌

**Expected Result:**
- ✅ Semua sub-test A, B, C berhasil
- ✅ Transaksi tersimpan dengan `paymentMethod: "Cash"`
- ✅ Struk menampilkan "Bayar" dan "Kembali"

---

### TEST 2: Metode Pembayaran QRIS ✅

**Steps:**
1. Login sebagai kasir
2. Tambahkan produk ke keranjang
3. Klik "Bayar"
4. Klik tombol **"📱 QRIS"** (tombol berubah hijau)
5. Section Cash hilang (nominal buttons & input)
6. Muncul QR Code placeholder dengan icon QR besar
7. Text: "Scan QRIS untuk membayar"
8. Klik "Proses" langsung (tanpa input nominal)
9. Modal struk muncul

**Expected Result:**
- ✅ Toggle QRIS bekerja (section berganti)
- ✅ Transaksi tersimpan dengan `paymentMethod: "QRIS"`
- ✅ `cashReceived` = total (sama dengan yang dibayar)
- ✅ `change` = 0
- ✅ Struk **TIDAK** menampilkan "Bayar" dan "Kembali" (hanya total)

---

### TEST 3: Tampilkan Struk (Tidak Auto-Print) ✅

**Steps:**
1. Lakukan transaksi (Cash atau QRIS)
2. Setelah klik "Proses"
3. **TIDAK** ada print dialog otomatis ❌ (old behavior)
4. Modal struk muncul dengan:
   - Header: "✅ Pembayaran Berhasil"
   - Konten struk dalam border
   - 2 tombol: "🖨️ Cetak" (biru) & "Tutup" (hijau)

**Sub-test A: Review Struk**
- Cek header: "KIOS ADIBA 03"
- Cek alamat: "Jl. Sungguminasa - Takalar, Bontosunggu"
- Cek info: No nota, tanggal, waktu, kasir
- **Cek baru:** Metode pembayaran (Cash/QRIS)
- Cek items: nama produk, qty, harga, subtotal
- Cek total: Subtotal, diskon, TOTAL
- **Jika Cash:** Bayar & Kembali
- **Jika QRIS:** Tidak ada Bayar & Kembali
- Cek footer: "Terima kasih atas kunjungan Anda"

**Sub-test B: Cetak Manual (Optional)**
- Klik tombol "🖨️ Cetak"
- Print dialog browser muncul
- Preview struk tampil dengan format yang sama
- User bisa print atau cancel

**Sub-test C: Tutup Modal**
- Klik tombol "Tutup"
- Modal struk hilang
- Kembali ke halaman kasir
- Keranjang sudah kosong (reset)
- Menu produk masih tampil

**Expected Result:**
- ✅ TIDAK ada auto-print setelah transaksi
- ✅ Modal struk tampil dengan format benar
- ✅ Tombol cetak berfungsi (optional)
- ✅ Tombol tutup reset halaman kasir

---

### TEST 4: Hapus Transaksi ✅

**Setup:**
1. Login sebagai admin (admin/admin123)
2. Buat transaksi dari kasir:
   - 2x Es Kelapa Muda (stok awal: 100, harga: 12000)
   - Total: Rp 24.000
   - Proses pembayaran (Cash)
   - Tutup modal struk
3. Navigasi ke Dashboard
4. Cek stok Es Kelapa Muda: **98** (100 - 2) ✅

**Test Hapus:**
1. Di Dashboard, bagian "Transaksi Terbaru"
2. Lihat transaksi dengan No. #[timestamp]
3. Ada kolom "Aksi" dengan tombol "Hapus" (merah)
4. Klik tombol "Hapus"
5. Konfirmasi dialog: "Yakin ingin menghapus transaksi ini?"
6. Klik "OK"

**Expected Result:**
- ✅ Transaksi hilang dari tabel
- ✅ Alert: "Transaksi berhasil dihapus dan stok dikembalikan"
- ✅ Stok Es Kelapa Muda kembali: **100** (restore)
- ✅ Statistik dashboard update:
  - Omzet hari ini: Rp 0 (jika hanya 1 transaksi)
  - Total transaksi: 0

**Verification:**
1. Navigasi ke "Menu & Stok"
2. Tab "Daftar Menu"
3. Cek produk "Es Kelapa Muda"
4. Stok: **100** ✅ (restored)

---

## 🔧 Technical Verification

### localStorage Check

Buka Browser Console (F12), jalankan:

```javascript
// Cek transaksi terakhir
const transactions = JSON.parse(localStorage.getItem('transactions') || '[]');
const lastTransaction = transactions[transactions.length - 1];
console.log('Last Transaction:', lastTransaction);

// Verifikasi field baru
console.log('Payment Method:', lastTransaction.paymentMethod); // "Cash" or "QRIS"

// Cek stok produk
const products = JSON.parse(localStorage.getItem('products') || '[]');
const kelapa = products.find(p => p.name.includes('Kelapa'));
console.log('Kelapa Stock:', kelapa.stock);
```

### Expected Console Output:

**After Cash Transaction:**
```json
{
  "id": 1735468800000,
  "date": "2026-12-29",
  "time": "14:30",
  "paymentMethod": "Cash",
  "cashReceived": 50000,
  "change": 26000,
  "total": 24000
}
```

**After QRIS Transaction:**
```json
{
  "id": 1735468800001,
  "date": "2026-12-29",
  "time": "14:35",
  "paymentMethod": "QRIS",
  "cashReceived": 24000,
  "change": 0,
  "total": 24000
}
```

---

## 📊 Regression Testing

Pastikan fitur lama tetap berfungsi:

### ✅ Checklist Fitur Existing
- [ ] Login admin & kasir
- [ ] Dashboard statistik
- [ ] Chart 7 hari
- [ ] Stok menipis
- [ ] Search menu di kasir
- [ ] Add to cart & update quantity
- [ ] Diskon
- [ ] Tombol nominal (Uang Pas + 5 pilihan)
- [ ] Tab Menu & Stok Bahan Baku
- [ ] Upload gambar produk
- [ ] Pengeluaran (CRUD)
- [ ] Laporan laba/rugi
- [ ] Export CSV
- [ ] Toggle password visibility di login

---

## 🐛 Known Issues / Limitations

1. **QRIS Payment:**
   - Masih placeholder (tidak integrate dengan payment gateway)
   - Untuk produksi, perlu integrate dengan Midtrans/Xendit/QRIS API
   - QR Code masih dummy icon

2. **Print Functionality:**
   - Print masih menggunakan browser print dialog
   - Untuk thermal printer, perlu driver khusus atau print library

3. **Delete Transaction:**
   - Hanya bisa hapus dari dashboard
   - Tidak ada undo setelah delete (permanent)
   - Consider: Tambah soft delete (status: 'deleted') untuk audit trail

---

## 🎉 Summary

**3 Fitur Berhasil Diimplementasikan:**

1. ✅ **Dual Payment Methods** (Cash/QRIS)
2. ✅ **Delete Transaction** (dengan restore stock)
3. ✅ **Struk Modal** (tidak auto-print, user-friendly)

**Files Modified:**
- `js/kasir.js` (5 perubahan major)
- `js/dashboard.js` (2 perubahan)
- `app.html` (3 perubahan)

**Production Ready:** ✅ (dengan catatan: QRIS masih placeholder)

---

## 📞 Support

Jika ada bug atau pertanyaan:
1. Cek browser console (F12) untuk error messages
2. Verifikasi localStorage data consistency
3. Test di browser lain (Chrome, Firefox, Edge)
4. Clear localStorage dan re-initialize jika corrupt

**Happy Testing! 🚀**
