# Design Spec: Migrasi Marketplace Vue 3 (`updated-interface`)

**Tanggal:** 2026-12-07  
**Target Workspace:** `/Users/sultanherrysan/Documents/dev/learning/test/updated-interface`  
**Referensi Legacy:** [index.html](file:///Users/sultanherrysan/Documents/dev/learning/test/index.html) & [legacy-index-analysis.md](file:///Users/sultanherrysan/Documents/dev/learning/test/knowledge/legacy-index-analysis.md)  
**Referensi Visual:** `media0` (Katalog), `media1` (Keranjang), `media2` (Pengiriman & Alamat), `media3` (Pembayaran)  
**Direktori Aset Gambar Nanti:** [references](file:///Users/sultanherrysan/Documents/dev/learning/test/references)

---

## 1. Tujuan & Batasan Utama

Memigrasikan aplikasi single-file legacy `index.html` menjadi aplikasi marketplace modern di `updated-interface/` dengan standar arsitektur berikut:

- **Framework & Stack:** Vue `^3.5.42` (`<script setup lang="ts">`), Vue Router `^5.3.1`, TypeScript `~6.0.0` (`noUncheckedIndexedAccess: true`), Vite `^8.2.2`, Tailwind CSS v4 (`@tailwindcss/vite`), dan `shadcn-vue` (`reka-ui`, `lucide-vue-next`, `class-variance-authority`, `clsx`, `tailwind-merge`, `vue-sonner`).
- **State Management:** Murni Vue Composables (`src/composables/`) tanpa Pinia; data produk bersifat lokal, sedangkan data keranjang & favorit persisten melalui `localStorage`.
- **Bahasa & Mata Uang:** Seluruh antarmuka berbahasa Indonesia dengan format mata uang Rupiah (`IDR` / `Rp`, via `Intl.NumberFormat('id-ID')`).
- **Katalog Produk:** Menggunakan 8 produk elektronik dari `index.html` yang diterjemahkan ke Bahasa Indonesia dan diperkaya metadata (kategori, deskripsi singkat, varian, warna).
- **Strategi Gambar (Placeholder-First):** Karena gambar produk asli akan ditambahkan nanti ke folder `references/`, aplikasi menggunakan komponen `ProductImage.vue` dan pemetaan terpusat `src/data/productImages.ts` yang menampilkan placeholder monokrom minimalis rapi saat file gambar belum ada, dan otomatis menampilkan `<img>` begitu aset gambar dipetakan.
- **Ketuntasan Legacy:** Semua 16 masalah teranotasi (`問題1`–`問題16`) + dead code (`searchProducts`, `removeFromCart`) di `index.html` harus diselesaikan.
- **Testing:** Menggunakan `vitest`, `@vue/test-utils`, dan `happy-dom` untuk unit & integration testing composables, reusable components, dan router/page flow.

---

## 2. Sistem Visual & Identitas (Mengacu `media0`–`media3`)

Gaya visual mengikuti arah desain minimalis monokrom kontras tinggi dari 4 layar referensi:

- **Nama Brand:** `TULOS` (wordmark bold geometris di tengah navbar).
- **Palet Warna:**
  - Latar utama: `#FFFFFF` (`bg-white`)
  - Kartu gambar / permukaan sekunder: `#F3F3F3` (`bg-neutral-100`)
  - Aksen primer / pill aktif / CTA utama / banner promo: `#0A0A0A` (`bg-neutral-950 text-white`)
  - Teks utama: `#0A0A0A`, teks sekunder/muted: `#737373` (`text-neutral-500`)
  - Garis batas: `#E5E5E5` (`border-neutral-200`)
  - Error / destruktif: `#DC2626` (`text-red-600`)
- **Bentuk & Tipografi:**
  - Tombol CTA, tab kategori, toggle metode, dan input form berbentuk pill (`rounded-full`).
  - Kontainer gambar produk berbentuk `rounded-2xl` dengan rasio `aspect-[4/5]` di katalog dan `aspect-square` di keranjang/checkout.
  - Angka harga dan timer countdown menggunakan `tabular-nums` agar tidak bergeser saat berubah.
- **Responsivitas (Mobile-First):**
  - Grid produk: `grid-cols-1` (`<640px`), `sm:grid-cols-2`, `md:grid-cols-3`, `lg:grid-cols-4`.
  - Halaman Cart, Checkout, dan Payment: 1 kolom bertumpuk di mobile, 2 kolom (`lg:grid-cols-12`, kiri 7–8 kolom, kanan 4–5 kolom sticky summary) di desktop.

---

## 3. Struktur Folder (`updated-interface/src/`)

Seluruh kode disusun berdasarkan tanggung jawab dengan dua aturan struktur utama:
1. **Semua reusable UI components** (`Button`, `Input`, `InputDebounce`, `Select`, dll.) berada di **satu folder** `src/components/ui/` dengan satu barrel export `src/components/ui/index.ts`.
2. **Setiap halaman terisolasi** di `src/pages/<page>/` dengan pola `index.ts`, `<Page>Page.vue`, `<page>.hook.ts`, dan `components/`.

```text
updated-interface/
├── components.json                 # Konfigurasi shadcn-vue
├── vitest.config.ts                # Konfigurasi Vitest + happy-dom
└── src/
    ├── assets/
    │   ├── main.css                # Tailwind v4 + CSS variables tema shadcn-vue
    │   └── products/               # Lokasi aset gambar saat disalin dari ../references/
    ├── components/
    │   ├── ui/                     # SATU folder semua reusable components
    │   │   ├── badge/
    │   │   │   └── Badge.vue
    │   │   ├── button/
    │   │   │   ├── Button.vue
    │   │   │   └── index.ts
    │   │   ├── checkbox/
    │   │   │   └── Checkbox.vue
    │   │   ├── dialog/
    │   │   │   ├── Dialog.vue
    │   │   │   ├── DialogContent.vue
    │   │   │   ├── DialogDescription.vue
    │   │   │   ├── DialogFooter.vue
    │   │   │   ├── DialogHeader.vue
    │   │   │   ├── DialogTitle.vue
    │   │   │   └── index.ts
    │   │   ├── input/
    │   │   │   └── Input.vue
    │   │   ├── input-debounce/
    │   │   │   └── InputDebounce.vue
    │   │   ├── popover/
    │   │   │   ├── Popover.vue
    │   │   │   ├── PopoverContent.vue
    │   │   │   ├── PopoverTrigger.vue
    │   │   │   └── index.ts
    │   │   ├── select/
    │   │   │   ├── Select.vue
    │   │   │   ├── SelectContent.vue
    │   │   │   ├── SelectItem.vue
    │   │   │   ├── SelectTrigger.vue
    │   │   │   ├── SelectValue.vue
    │   │   │   └── index.ts
    │   │   ├── separator/
    │   │   │   └── Separator.vue
    │   │   ├── skeleton/
    │   │   │   └── Skeleton.vue
    │   │   ├── sonner/
    │   │   │   └── Sonner.vue
    │   │   ├── tooltip/
    │   │   │   ├── Tooltip.vue
    │   │   │   ├── TooltipContent.vue
    │   │   │   ├── TooltipProvider.vue
    │   │   │   ├── TooltipTrigger.vue
    │   │   │   └── index.ts
    │   │   └── index.ts            # Barrel export semua komponen reusable UI
    │   └── marketplace/            # Komponen domain shared lintas halaman
    │       ├── MarketplaceNavbar.vue
    │       ├── OrderArrivingItems.vue
    │       ├── OrderSummary.vue
    │       ├── ProductImage.vue
    │       └── PromoBanner.vue
    ├── composables/                # Global reusable composables
    │   ├── useCart.ts
    │   ├── useCheckoutDraft.ts
    │   ├── useCountdown.ts
    │   ├── useCurrency.ts
    │   ├── useDebounce.ts
    │   ├── useLocalStorage.ts
    │   └── useProducts.ts
    ├── data/
    │   ├── productImages.ts        # Peta key produk -> path gambar opsional (siap diisi dari references/)
    │   ├── products.ts             # 8 produk elektronik lokal (ID, IDR)
    │   └── regions.ts              # Opsi provinsi, negara, & kode promo lokal
    ├── layouts/
    │   └── MarketplaceLayout.vue
    ├── lib/
    │   └── utils.ts                # Helper cn() (clsx + tailwind-merge)
    ├── pages/
    │   ├── catalog/                # Route: / (media0)
    │   │   ├── index.ts
    │   │   ├── CatalogPage.vue
    │   │   ├── catalog.hook.ts
    │   │   └── components/
    │   │       ├── CategoryPills.vue
    │   │       ├── FilterSortPopover.vue
    │   │       ├── ProductCard.vue
    │   │       ├── ProductGrid.vue
    │   │       └── ProductSkeletonGrid.vue
    │   ├── cart/                   # Route: /cart (media1)
    │   │   ├── index.ts
    │   │   ├── CartPage.vue
    │   │   ├── cart.hook.ts
    │   │   └── components/
    │   │       ├── CartEmptyState.vue
    │   │       └── CartItemRow.vue
    │   ├── checkout/               # Route: /checkout (media2)
    │   │   ├── index.ts
    │   │   ├── CheckoutPage.vue
    │   │   ├── checkout.hook.ts
    │   │   └── components/
    │   │       ├── ContactInfoForm.vue
    │   │       ├── DeliveryMethodToggle.vue
    │   │       └── ShippingAddressForm.vue
    │   └── payment/                # Route: /checkout/payment (media3)
    │       ├── index.ts
    │       ├── PaymentPage.vue
    │       ├── payment.hook.ts
    │       └── components/
    │           ├── CreditCardForm.vue
    │           ├── OrderSuccessDialog.vue
    │           ├── PaymentMethodToggle.vue
    │           └── PromoCodeField.vue
    ├── router/
    │   └── index.ts
    ├── types/
    │   ├── cart.ts
    │   ├── checkout.ts
    │   └── product.ts
    ├── App.vue
    └── main.ts
```

---

## 4. Model Data & Katalog Lokal

### 4.1 TypeScript Types (`src/types/`)

```ts
// src/types/product.ts
export type ProductCategory =
  | 'Audio'
  | 'Wearable'
  | 'Periferal'
  | 'Aksesoris'
  | 'Penyimpanan'

export type CategoryFilter = 'Semua' | ProductCategory

export type ProductSortOption = 'featured' | 'price-asc' | 'price-desc' | 'name-asc'

export interface Product {
  id: number
  slug: string
  name: string
  shortDescription: string
  category: ProductCategory
  price: number // IDR integer
  variant: string
  color: string
  imageKey: string
  stock: number
}
```

```ts
// src/types/cart.ts
import type { Product } from './product'

export interface CartItem {
  product: Product
  quantity: number
}

export interface PromoCodeRule {
  code: string
  discountRate: number // mis. 0.25 untuk 25%
  label: string
}
```

```ts
// src/types/checkout.ts
export type DeliveryMethod = 'delivery' | 'cod'
export type PaymentMethod = 'card' | 'transfer'

export interface ShippingAddress {
  firstName: string
  lastName: string
  address1: string
  address2: string
  postalCode: string
  city: string
  province: string
  country: string
  email: string
  phone: string
}

export interface PaymentFormState {
  billingCountry: string
  method: PaymentMethod
  cardNumber: string
  expiry: string
  cvv: string
  consentAccepted: boolean
}

export interface OrderConfirmation {
  orderNumber: string
  totalPaid: number
  deliveryMethod: DeliveryMethod
  paymentMethod: PaymentMethod
  estimatedArrival: string
  itemCount: number
}
```

### 4.2 Data 8 Produk Elektronik (`src/data/products.ts`)

| ID | Nama Produk | Kategori | Harga (IDR) | Varian | Warna | `imageKey` |
|---:|---|---|---:|---|---|---|
| 1 | Earphone Bluetooth Nirkabel | `Audio` | `1499000` | Active Noise Cancelling | Hitam Matte | `earphones` |
| 2 | Smartwatch Pro | `Wearable` | `4499000` | 44mm Titanium | Abu-abu Grafit | `smartwatch` |
| 3 | Powerbank Portabel 20.000mAh | `Aksesoris` | `649000` | Fast Charge 65W | Perak | `powerbank` |
| 4 | Mouse Nirkabel Ergonomis | `Periferal` | `449000` | Dual Mode BT + 2.4G | Putih Gading | `mouse` |
| 5 | Keyboard Mekanikal Compact | `Periferal` | `1999000` | 75% Tactile Switch | Hitam Karbon | `keyboard` |
| 6 | Webcam HD 1080p | `Periferal` | `1099000` | Auto-Focus 60fps | Hitam Matte | `webcam` |
| 7 | Flashdisk USB-C 128GB | `Penyimpanan` | `299000` | USB 3.2 Gen 2 | Perak Metalik | `usb` |
| 8 | Speaker Desktop Stereo | `Audio` | `799000` | Dual Driver 20W | Abu-abu Gelap | `speaker` |

### 4.3 Kode Promo & Aturan Perhitungan (`src/data/regions.ts` & `useCart.ts`)
- Kode promo valid (case-insensitive, trim whitespace):
  - `HEMAT25` — Diskon `25%` dari subtotal
  - `TULOS10` — Diskon `10%` dari subtotal
- Pengiriman: `Gratis` (`0`) untuk semua pesanan.
- Estimasi Pajak (PPN 11%): `Math.round((subtotal - discountAmount) * 0.11)`.
- Total: `subtotal - discountAmount + estimatedTax`.

---

## 5. Kontrak Reusable Components (`src/components/ui/`)

- **`Button.vue`**: Menggunakan `class-variance-authority`. Variant: `default` (hitam teks putih), `outline` (putih border tipis), `ghost`, `secondary`, `destructive`, `pill` (`rounded-full` hitam), `pill-outline` (`rounded-full` border tipis). Size: `sm`, `default`, `lg`, `icon`. Mendukung `disabled` dan state loading eksplisit.
- **`Input.vue`**: Input `rounded-full` dengan border `border-neutral-300`, focus ring hitam, dukungan `aria-invalid` untuk border merah validasi, serta slot/prefix-suffix opsional (mis. ikon gembok di input nomor kartu).
- **`InputDebounce.vue`**: Membungkus `Input.vue` + `useDebounce`.
  - Props: `modelValue: string`, `delay?: number` (default `300`), `placeholder?: string`, `clearable?: boolean` (default `true`), `ariaLabel?: string`.
  - Emits: `update:modelValue` (dipicu setelah delay debounce) dan `immediate` (nilai mentah instan jika diperlukan).
  - Tombol clear (`×`) langsung mereset nilai tanpa menunggu delay.
- **`Select` (`Select.vue`, `SelectTrigger.vue`, `SelectValue.vue`, `SelectContent.vue`, `SelectItem.vue`)**: Berbasis `reka-ui`, styled `rounded-full` untuk trigger dan dropdown bersih untuk pilihan Provinsi, Negara, dan Negara Tagihan.
- **`Checkbox.vue`**, **`Badge.vue`**, **`Separator.vue`**, **`Skeleton.vue`**, **`Tooltip`**, **`Popover`**, **`Dialog`**, **`Sonner.vue`**: Primitif standar `shadcn-vue` yang diekspor dari `src/components/ui/index.ts`.

---

## 6. Global Composables & Aliran Data (`src/composables/`)

1. **`useLocalStorage<T>(key: string, initialValue: T)`**
   - Membaca nilai awal dari `localStorage.getItem(key)` dengan `try/catch` (fallback ke deep clone `initialValue` bila JSON rusak atau storage tidak tersedia).
   - Menulis ulang ke `localStorage` via `watch(..., { deep: true })`.
   - Mengekspor `{ state, reset }`.

2. **`useDebounce<T>(source: Ref<T>, delayMs = 300)`**
   - Mengembalikan `Ref<T>` yang baru diperbarui setelah `delayMs` tanpa perubahan baru.
   - Membersihkan `setTimeout` di `onScopeDispose` (mencegah timer bocor saat komponen unmount).

3. **`useCurrency()`**
   - Mengekspor `formatIDR(amount: number): string` -> contoh `1499000` menghasilkan `Rp 1.499.000` (dinormalisasi spasi reguler agar konsisten lintas runtime/test).

4. **`useCountdown(initialSeconds = 56737)`** *(15 jam 45 menit 37 detik ala banner referensi)*
   - Menjalankan `setInterval` 1 detik, berhenti saat `0`, membersihkan interval di `onUnmounted`.
   - Mengekspor `{ remainingSeconds, formatted }` (`15J : 45M : 37D`).

5. **`useProducts()`**
   - State: `products`, `isLoading`, `error`.
   - Method `loadProducts(options?: { delayMs?: number; simulateError?: boolean })`: menjalankan simulasi fetch async dari `LOCAL_PRODUCTS` dengan `try/catch`, mengeset `error` bila gagal, dan menyediakan `retry()`.
   - Cache in-memory agar navigasi bolak-balik antar halaman tidak memicu skeleton ulang kecuali diminta via `retry()`.

6. **`useCart()`** *(Singleton module-level state)*
   - Persisten di `localStorage` dengan key `tulos_cart_v1` (array `CartItem[]`) dan `tulos_wishlist_v1` (array `number[]`).
   - State promo: `activePromoCode` (`Ref<string | null>`).
   - Computed: `totalItems`, `subtotal`, `discountAmount`, `estimatedTax`, `total`, `isEmpty`, `activePromoRule`.
   - Actions:
     - `addToCart(product: Product, quantity = 1)` — menambah item baru atau menaikkan kuantitas (dibatasi `product.stock`).
     - `removeFromCart(productId: number)` — menghapus item langsung dari keranjang.
     - `updateQuantity(productId: number, delta: number)` — menambah/mengurangi; jika hasil `<= 0`, item dihapus otomatis.
     - `toggleWishlist(productId: number)` & `isWishlisted(productId: number)`.
     - `applyPromoCode(code: string): { ok: boolean; message: string }` & `clearPromoCode()`.
     - `clearCart()` — mengosongkan keranjang dan kode promo setelah checkout sukses.

7. **`useCheckoutDraft()`** *(Singleton module-level state)*
   - Menyimpan state lintas step `/checkout` -> `/checkout/payment`:
     - `deliveryMethod` (`'delivery' | 'cod'`)
     - `shipping` (`ShippingAddress`) — alamat non-sensitif disinkronkan ke `localStorage` (`tulos_shipping_draft_v1`) agar tidak hilang saat refresh.
     - `payment` (`PaymentFormState`) — **hanya di memori** (nomor kartu & CVV tidak pernah ditulis ke `localStorage`).
   - Validasi eksplisit `validateShipping()` dan `validatePayment()` yang mengembalikan peta error per field (`Record<string, string>`).
   - `submitOrder(options?: { delayMs?: number; simulateError?: boolean })`: mengelola `isSubmitting` (anti double-submit), menangani error tanpa `alert()`, mengembalikan `OrderConfirmation`, lalu memanggil `cart.clearCart()` dan mereset data kartu.

---

## 7. Routing, Halaman & Page Hooks (`src/router/` & `src/pages/`)

### 7.1 Definisi Route (`src/router/index.ts`)

| Path | Name | Page Module | Guard |
|---|---|---|---|
| `/` | `catalog` | `src/pages/catalog` (`index.ts`) | — |
| `/cart` | `cart` | `src/pages/cart` (`index.ts`) | — |
| `/checkout` | `checkout` | `src/pages/checkout` (`index.ts`) | Jika `cart.isEmpty` -> redirect `/cart` |
| `/checkout/payment` | `payment` | `src/pages/payment` (`index.ts`) | Jika `cart.isEmpty` -> redirect `/cart`; jika shipping belum valid -> redirect `/checkout` |
| `/:pathMatch(.*)*` | `not-found` | Redirect ke `/` | — |

### 7.2 Rincian Per Halaman

1. **Shell (`MarketplaceLayout.vue`):**
   - `PromoBanner`: bar hitam penuh di atas `"Diskon 25% Promo Elektronik Hari Ini! Kode: HEMAT25"` + timer countdown.
   - `MarketplaceNavbar`: kiri link kategori cepat (`Semua`, `Audio`, `Wearable`, `Periferal`, `Aksesoris`), tengah logo `TULOS` (klik kembali ke `/`), kanan tombol ikon Search (membuka bar `InputDebounce` yang menyinkronkan query `?q=...` di halaman katalog), ikon Keranjang dengan badge jumlah `totalItems` (menavigasi ke `/cart`), serta tombol `Masuk` (dialog info ringan bahwa checkout tersedia sebagai tamu).
   - `<Sonner />` global untuk toast notifikasi.

2. **Halaman Katalog (`src/pages/catalog/`, mengacu `media0`):**
   - `catalog.hook.ts`: membaca/menulis query URL (`?category=...&q=...&sort=...`), memuat produk lewat `useProducts()`, memfilter berdasarkan kategori + keyword debounced, mengurutkan (`featured`, `price-asc`, `price-desc`, `name-asc`), dan menangani `handleAddToCart(product)` + toast `"<Nama Produk> ditambahkan ke keranjang"`.
   - `CatalogPage.vue`: Hero judul besar `KOLEKSI ELEKTRONIK` + subjudul singkat, baris `CategoryPills` + tombol bulat `FilterSortPopover`, state loading (`ProductSkeletonGrid`), state error (pesan + tombol `Coba Lagi`), state hasil pencarian kosong (tombol `Reset Filter`), dan `ProductGrid` (`ProductCard` dengan `ProductImage`, judul, deskripsi singkat, harga IDR, tombol `+ Keranjang`).

3. **Halaman Keranjang (`src/pages/cart/`, mengacu `media1`):**
   - `cart.hook.ts`: membungkus aksi `useCart()` dengan konfirmasi toast saat item dihapus, navigasi ke `/checkout`, dan tombol `Lanjut Belanja` ke `/`.
   - `CartPage.vue`: Layout 2 kolom. Kiri: judul `Keranjang Anda` + daftar `CartItemRow` (thumbnail `ProductImage`, nama, harga, varian & warna, tombol hati favorit, tombol tempat sampah hapus, kontrol `- qty +`) atau `CartEmptyState`. Kanan: `OrderSummary` + tombol pill hitam `Checkout Sekarang` (disabled jika kosong) dan tombol pill outline `Lanjut Belanja`.

4. **Halaman Checkout (`src/pages/checkout/`, mengacu `media2`):**
   - `checkout.hook.ts`: mengelola `DeliveryMethodToggle`, binding form alamat & kontak ke `useCheckoutDraft()`, validasi per field saat submit, dan navigasi ke `/checkout/payment`.
   - `CheckoutPage.vue`: Layout 2 kolom. Kiri: judul `Bagaimana pesanan Anda ingin dikirim?`, toggle `Pengiriman` vs `Bayar di Tempat (COD)`, `ShippingAddressForm` (Nama Depan, Nama Belakang, Alamat 1, Alamat 2 opsional, Kode Pos, Kota, `Select` Provinsi, `Select` Negara), `ContactInfoForm` (Email, Nomor Telepon), tombol pill hitam `Lanjut ke Pembayaran`. Kanan: `OrderSummary` + `OrderArrivingItems`.

5. **Halaman Pembayaran (`src/pages/payment/`, mengacu `media3`):**
   - `payment.hook.ts`: mengelola `PromoCodeField` (`applyPromoCode` + feedback pesan sukses/error), `PaymentMethodToggle` (`Kartu Kredit` vs `Transfer / E-Wallet`), format input nomor kartu (`0000 0000 0000 0000`) & expiry (`MM/YY`), validasi consent checkbox, proses async `submitOrder()` dengan loading state & error handling, serta membuka `OrderSuccessDialog`.
   - `PaymentPage.vue`: Layout 2 kolom. Kiri: judul `Pembayaran`, `Select` Negara Tagihan + `PromoCodeField`, `PaymentMethodToggle`, `CreditCardForm` (tampil saat metode `card`) atau info ringkas virtual account/e-wallet (saat `transfer`), checkbox persetujuan, tombol pill hitam `Bayar Sekarang` (`disabled` saat loading). Kanan: `OrderSummary` (memperlihatkan baris diskon promo bila aktif) + `OrderArrivingItems`.

---

## 8. Pemetaan Ketuntasan 16 Masalah Legacy (`index.html`)

| Isu Legacy | Masalah Awal | Solusi di `updated-interface` |
|---|---|---|
| `問題1` | `.container` fixed `1200px` | Container fluida Tailwind (`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`) |
| `問題2` | `.cart-icon` memakai `float: right` | Flexbox header (`MarketplaceNavbar.vue`) responsif di semua ukuran |
| `問題3` | `.products-grid` tetap 4 kolom | Grid responsif `grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4` |
| `問題4` | Media query mobile kurang & sidebar 400px overflow | Breakpoint mobile-first penuh; keranjang menjadi halaman responsif `/cart` |
| `問題5` | CSS selector bersarang dalam & SVG placeholder miring | Utility Tailwind + komponen `ProductImage.vue` terisolasi |
| `問題6` | Polusi variabel global `var` | ES modules + Vue Composables (`src/composables/`) |
| `問題7` | Fetch produk tanpa error handling | `useProducts()` punya `isLoading`, `error`, dan aksi `retry()` |
| `問題8` | Manipulasi DOM manual & `innerHTML` (risiko XSS) | Declarative Vue templates dengan auto-escaping |
| `問題9` | `searchProducts` tanpa debounce & dead code | `InputDebounce.vue` + `useDebounce.ts` terhubung ke navbar & `catalog.hook.ts` |
| `問題10` | `addToCart` tanpa feedback pengguna | Toast notifikasi `vue-sonner` + update badge keranjang instan |
| `問題11` | `updateCartDisplay` query & rebuild DOM berulang | Computed reaktif Vue + keyed `v-for` |
| `問題12` | `checkout()` tanpa loading state, anti double-submit, & pakai `alert()` | `isSubmitting` disabled button + error banner/toast + `OrderSuccessDialog` |
| `問題13` | Inline `onclick="..."` tanpa event delegation | Event binding Vue (`@click`) yang terkelola oleh komponen |
| `問題14` | `window.resize` tanpa debounce | CSS media queries menggantikan resize listener; `useDebounce` tersedia untuk event berfrekuensi tinggi |
| `問題15` | `window.load` tanpa error handling | Lifecycle `onMounted` dengan async `try/catch` di `useProducts` |
| `問題16` | Event listener & timer tidak dibersihkan | Cleanup otomatis di `onUnmounted` / `onScopeDispose` (`useDebounce`, `useCountdown`) |
| *Tambahan* | `removeFromCart` dead code & cart hilang saat refresh | Tombol hapus di `CartItemRow.vue` + persistensi `localStorage` via `useLocalStorage` |

---

## 9. Rencana Verifikasi & Pengujian

- **Unit Tests (Vitest):**
  - `useLocalStorage`: baca/tulis, fallback jika JSON korup di `localStorage`, reset.
  - `useDebounce`: hanya emit nilai terakhir setelah delay, cleanup timer saat scope selesai.
  - `useCurrency`: format angka IDR (`0`, ribuan, jutaan).
  - `useProducts`: loading state, load 8 produk, error state & retry.
  - `useCart`: add/increment, stock clamp, updateQuantity `<= 0` hapus item, `removeFromCart`, persistensi `localStorage`, kalkulasi subtotal/diskon promo/PPN 11%/total, `clearCart`.
  - `useCheckoutDraft`: validasi shipping & payment, anti double-submit, kartu tidak disimpan di `localStorage`.
- **Component & Route Tests (`@vue/test-utils` + Vue Router):**
  - `InputDebounce.vue`: emit setelah delay, tombol clear reset instan.
  - `CatalogPage.vue`: filter kategori pill, pencarian debounced, sort harga, tambah ke keranjang.
  - `CartPage.vue`: ubah qty, hapus item, empty state.
  - Router guards: redirect `/checkout` & `/checkout/payment` saat keranjang kosong.
- **Build & Type Check:** `npm run type-check`, `npm run test:run`, dan `npm run build` di `updated-interface/` harus lulus tanpa error.
