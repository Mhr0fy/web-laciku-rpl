# Struktur JavaScript - LaciKu

Aplikasi LaciKu telah dipisahkan menjadi modul-modul JavaScript yang terorganisir untuk kemudahan maintenance dan pengembangan.

## 📁 Struktur File

```
js/
├── app.js          # Main initialization & global exports
├── state.js        # State management & demo data initialization
├── auth.js         # Authentication (login, logout, checkAuth)
├── navigation.js   # Navigation & routing between pages
├── utils.js        # Utility functions (formatCurrency, formatDate)
├── dashboard.js    # Dashboard logic & charts
├── kasir.js        # POS/Kasir functionality & cart management
├── menu.js         # Product/Menu CRUD operations
├── expenses.js     # Expenses management
└── laporan.js      # Reports & export functionality
```

## 🔄 Urutan Loading

File-file dimuat dalam urutan berikut di `app.html`:

1. **utils.js** - Utility functions yang digunakan semua modul
2. **state.js** - State global dan inisialisasi data
3. **auth.js** - Autentikasi pengguna
4. **navigation.js** - Navigasi halaman
5. **dashboard.js** - Dashboard dan grafik
6. **kasir.js** - Sistem kasir/POS
7. **menu.js** - Manajemen produk
8. **expenses.js** - Manajemen pengeluaran
9. **laporan.js** - Laporan dan export
10. **app.js** - Inisialisasi aplikasi & export global

## 📝 Deskripsi Modul

### app.js
File utama yang menginisialisasi aplikasi saat `DOMContentLoaded` dan meng-export fungsi-fungsi ke `window` object agar bisa diakses dari HTML.

### state.js
Mengelola state global aplikasi:
- `currentUser` - User yang sedang login
- `cart` - Keranjang belanja
- `currentPage` - Halaman aktif
- `initializeDemoData()` - Membuat data demo awal

### auth.js
Menangani autentikasi:
- `login()` - Proses login
- `logout()` - Proses logout
- `checkAuth()` - Cek status login

### navigation.js
Menangani navigasi:
- `navigateTo(page)` - Pindah ke halaman tertentu
- `toggleSidebar()` - Toggle sidebar mobile

### utils.js
Fungsi utilitas:
- `formatCurrency(amount)` - Format angka ke Rupiah
- `formatDate(dateStr)` - Format tanggal ke Indonesia

### dashboard.js
Menampilkan dashboard:
- `loadDashboard()` - Load statistik hari ini
- `loadSalesChart()` - Grafik penjualan 7 hari
- `loadTopProductsChart()` - Grafik produk terlaris

### kasir.js
Sistem Point of Sale:
- `loadMenuKasir()` - Tampilkan daftar produk
- `addToCart(product)` - Tambah ke keranjang
- `updateCartQuantity()` - Update jumlah item
- `processPayment()` - Proses pembayaran
- `updateCartDisplay()` - Update tampilan keranjang

### menu.js
Manajemen produk:
- `loadMenuList()` - Tampilkan daftar produk
- `showProductModal()` - Tampilkan form produk
- `saveProduct()` - Simpan produk baru/edit
- `editProduct()` - Edit produk
- `deleteProduct()` - Hapus produk

### expenses.js
Manajemen pengeluaran:
- `loadExpenses()` - Tampilkan daftar pengeluaran
- `showExpenseModal()` - Tampilkan form pengeluaran
- `saveExpense()` - Simpan pengeluaran
- `deleteExpense()` - Hapus pengeluaran

### laporan.js
Laporan dan export:
- `loadLaporan()` - Generate laporan berdasarkan periode
- `exportToExcel()` - Export laporan ke CSV

## 🔧 Menambah Fitur Baru

### 1. Menambah Fungsi ke Modul yang Ada
Edit file modul yang sesuai, misalnya menambah fungsi baru di `kasir.js`:

```javascript
function applyDiscount(discountPercent) {
    // implementasi diskon
}
```

### 2. Membuat Modul Baru
Jika menambah halaman/fitur besar:

1. Buat file baru, contoh: `js/inventory.js`
2. Tulis fungsi-fungsi yang dibutuhkan
3. Tambahkan ke `app.html` sebelum `app.js`:
   ```html
   <script src="js/inventory.js"></script>
   ```
4. Export fungsi yang perlu diakses HTML di `app.js`:
   ```javascript
   window.loadInventory = loadInventory;
   ```

## ⚠️ Catatan Penting

1. **Urutan Loading Penting**: File `utils.js` dan `state.js` harus dimuat lebih dulu karena modul lain bergantung padanya.

2. **Global Exports**: Fungsi yang dipanggil dari HTML (`onclick`, dll) harus di-export ke `window` object di `app.js`.

3. **Dependencies**: 
   - Semua modul menggunakan `formatCurrency()` dan `formatDate()` dari `utils.js`
   - Semua modul mengakses global state dari `state.js`

4. **LocalStorage**: Data disimpan di browser localStorage dengan key:
   - `users`, `categories`, `products`, `materials`
   - `transactions`, `expenses`
   - `currentUser`, `initialized`

## 🚀 Pengembangan Selanjutnya

Rekomendasi untuk pengembangan lebih lanjut:

1. **Gunakan ES6 Modules**: Gunakan `import/export` alih-alih global variables
2. **Bundler**: Pertimbangkan webpack/vite untuk bundling
3. **Framework**: Migrasi ke React/Vue untuk aplikasi yang lebih kompleks
4. **Backend**: Integrasikan dengan API backend untuk data persistence yang lebih baik
5. **State Management**: Gunakan Redux/Vuex untuk state management yang lebih robust

## 📄 Backup

File original tersimpan sebagai `app.js.backup` di root folder.
