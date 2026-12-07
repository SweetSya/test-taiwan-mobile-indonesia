# Knowledge Base: Legacy `index.html` & Target Vue Workspace

Dokumen ini merangkum hasil analisis mendalam terhadap [index.html](file:///Users/sultanherrysan/Documents/dev/learning/test/index.html) (aplikasi e-commerce legacy single-file) serta kondisi awal workspace target [updated-interface](file:///Users/sultanherrysan/Documents/dev/learning/test/updated-interface).

---

## 1. Ringkasan Aplikasi Legacy (`index.html`)

- **Jenis Aplikasi:** Single-file static HTML/CSS/Vanilla JS storefront (`533` baris).
- **Bahasa & Brand:** Traditional Chinese (`lang="zh-TW"`), judul halaman `商品展示頁面`, nama toko `精品商店`, mata uang `NT$`.
- **Fitur yang Ada:**
  1. **Header & Cart Trigger:** Menampilkan judul toko dan badge jumlah item keranjang (`#cartCount`).
  2. **Async Product Listing:** Simulasi fetch API (`setTimeout` 1500ms) dengan indikator teks `載入中...` lalu merender grid 8 produk elektronik.
  3. **Shopping Cart Sidebar:** Drawer kanan (`400px`) berisi daftar item, kontrol tambah/kurang kuantitas (`+` / `-`), total harga, dan tombol checkout; bisa ditutup lewat tombol `×` atau klik di luar sidebar.
  4. **Checkout Flow:** Validasi keranjang kosong (`alert`), simulasi proses checkout 2 detik (`setTimeout`), lalu mengosongkan keranjang dan menutup sidebar.
  5. **Dead/Unwired Functions:**
     - `searchProducts(keyword)` & `renderFilteredProducts()` sudah ditulis, tetapi tidak ada input pencarian di DOM.
     - `removeFromCart(productId)` sudah ditulis, tetapi tidak ada tombol hapus di item keranjang (item hanya terhapus jika kuantitas dikurangi sampai `<= 0`).

---

## 2. Model Data Legacy

### Product
```ts
interface LegacyProduct {
  id: number
  name: string
  price: number // dalam NT$
  image: string // nama file placeholder, aset fisik tidak tersedia
}
```

### Katalog Produk Awal (8 Item)
| ID | Nama (`zh-TW`) | Harga (NT$) | Image Ref |
|---:|---|---:|---|
| 1 | 無線藍牙耳機 (Wireless Bluetooth Earphones) | 2,999 | `earphones.jpg` |
| 2 | 智慧手錶 (Smartwatch) | 8,999 | `smartwatch.jpg` |
| 3 | 便攜式充電器 (Portable Powerbank) | 1,299 | `powerbank.jpg` |
| 4 | 無線滑鼠 (Wireless Mouse) | 899 | `mouse.jpg` |
| 5 | 機械鍵盤 (Mechanical Keyboard) | 3,999 | `keyboard.jpg` |
| 6 | 網路攝影機 (Webcam) | 2,199 | `webcam.jpg` |
| 7 | USB隨身碟 (USB Flash Drive) | 599 | `usb.jpg` |
| 8 | 桌面擴音器 (Desktop Speaker) | 1,599 | `speaker.jpg` |

### Cart Item
```ts
interface LegacyCartItem {
  product: LegacyProduct
  quantity: number
}
```

---

## 3. Daftar 16 Masalah Teranotasi (`問題1` – `問題16`)

### Layout, CSS & Responsiveness
1. **問題1 (L19):** `.container` memakai fixed `width: 1200px`, tidak responsif di layar menengah/kecil.
2. **問題2 (L38):** `.cart-icon` memakai `float: right`, rentan tumpang tindih/patah di layar kecil.
3. **問題3 (L64):** `.products-grid` memakai `grid-template-columns: repeat(4, 1fr)` tanpa breakpoint bertahap.
4. **問題4 (L251):** Media query mobile tidak lengkap (hanya `max-width: 768px` untuk container & grid; `.cart-sidebar` tetap `width: 400px` sehingga overflow di HP).
5. **問題5 (L264):** Selector CSS terlalu dalam (`.container .products-grid .product-card .product-image`), sulit dipelihara; inline SVG placeholder juga tidak terpusat rapi.

### Arsitektur JS, State & Performa
6. **問題6 (L305):** Polusi global scope (`var products`, `var cart`, `var isLoading`), tanpa modularisasi.
7. **問題7 (L310):** `loadProducts()` tidak punya error handling maupun mekanisme retry.
8. **問題8 (L334):** Manipulasi DOM tidak efisien (`innerHTML = ''` berulang, string concatenation HTML yang rawan XSS).
9. **問題9 (L353):** `searchProducts()` tidak memiliki debounce/throttle, menduplikasi logic render, dan belum dihubungkan ke UI.
10. **問題10 (L414):** `addToCart()` tidak memberikan feedback ke pengguna (tidak ada toast/notifikasi/status).
11. **問題11 (L440):** `updateCartDisplay()` melakukan query DOM berulang dan me-rebuild seluruh DOM keranjang tiap perubahan.
12. **問題12 (L486):** `checkout()` tidak memiliki loading state / disable button (rawan double submit), tidak ada error handling, dan memakai `alert()` yang memblokir UI.
13. **問題13 (L502):** Tidak memakai event delegation; mengandalkan inline `onclick="..."` di string HTML.
14. **問題14 (L503):** `window.resize` listener tidak memakai debounce (hanya `console.log`).
15. **問題15 (L509):** `window.load` tidak memiliki error handling.
16. **問題16 (L514):** Event listener (`resize`, `load`, `document.click`) tidak pernah dibersihkan (potensi memory leak).

---

## 4. Temuan Tambahan (Di Luar Anotasi Komentar)

- **State tidak persisten:** Keranjang hilang saat halaman di-refresh (`localStorage` belum digunakan).
- **Aset gambar tidak ada:** Field `image` tidak pernah dipakai di `<img>`; semua kartu menampilkan teks `"圖片載入中..."`.
- **Aksesibilitas (a11y) rendah:** Trigger cart menggunakan `<div onclick>`, tidak ada `aria-label`, tidak ada backdrop/focus trap di drawer, dan tombol `Escape` tidak menutup cart.
- **Belum ada routing/multi-page:** Tidak ada halaman detail produk, halaman checkout khusus, pencarian berbasis URL query, maupun fallback 404.
- **Duplikasi logic & dead code:** `renderProducts()` vs `renderFilteredProducts()` identik; `removeFromCart()` tidak pernah dipanggil.

---

## 5. Kondisi Awal Target Workspace (`updated-interface/`)

- **Stack terpasang:**
  - `vue`: `^3.5.42`
  - `vue-router`: `^5.3.1` (`createWebHistory`, `routes: []` masih kosong)
  - `vite`: `^8.2.2` + `@vitejs/plugin-vue` + `vite-plugin-vue-devtools`
  - `typescript`: `~6.0.0` + `vue-tsc` `^3.3.11`
- **Konfigurasi penting:**
  - Path alias `@/* -> ./src/*` sudah dikonfigurasi di [vite.config.ts](file:///Users/sultanherrysan/Documents/dev/learning/test/updated-interface/vite.config.ts) dan [tsconfig.app.json](file:///Users/sultanherrysan/Documents/dev/learning/test/updated-interface/tsconfig.app.json).
  - `noUncheckedIndexedAccess: true` aktif di `tsconfig.app.json` (penting diperhatikan saat mengakses array/map index di TypeScript).
- **Yang belum terpasang (perlu disiapkan saat implementasi):**
  - Tailwind CSS & `shadcn-vue` (beserta `lucide-vue-next` / `reka-ui` / `class-variance-authority` / `clsx` / `tailwind-merge` sesuai setup `shadcn-vue`).
  - Test runner (`vitest`, `@vue/test-utils`, `happy-dom`/`jsdom`) untuk unit & component testing composables dan views.
