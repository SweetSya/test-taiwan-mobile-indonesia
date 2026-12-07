# Vue 3 Marketplace (`updated-interface`) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Memigrasikan aplikasi e-commerce legacy `index.html` menjadi aplikasi marketplace Vue 3 + TypeScript + Vue Router + Composables + `shadcn-vue` bergaya minimalis monokrom (mengacu `media0`–`media3`) di dalam `updated-interface/` dengan 8 produk elektronik lokal berbahasa Indonesia (`IDR`), persistensi keranjang via `localStorage`, dan penyelesaian seluruh 16 isu legacy.

**Architecture:** Aplikasi menggunakan struktur modular berbasis fitur: seluruh komponen reusable UI (`Button`, `Input`, `InputDebounce`, `Select`, dll.) berada di satu folder `src/components/ui/` dengan satu barrel export; state global dikelola murni lewat Vue Composables (`src/composables/`) tanpa Pinia; dan tiap halaman terisolasi di `src/pages/<page>/` berisi `index.ts`, `<Page>Page.vue`, `<page>.hook.ts`, serta sub-folder `components/`. Gambar produk memakai komponen `ProductImage.vue` dengan strategi placeholder-first yang terhubung ke pemetaan terpusat `src/data/productImages.ts` agar siap diisi dari folder `../references/` nanti.

**Tech Stack:** Vue `^3.5.42`, Vue Router `^5.3.1`, TypeScript `~6.0.0`, Vite `^8.2.2`, Tailwind CSS v4 (`@tailwindcss/vite`), `shadcn-vue` (`reka-ui`, `lucide-vue-next`, `class-variance-authority`, `clsx`, `tailwind-merge`, `vue-sonner`), Vitest + `@vue/test-utils` + `happy-dom`.

**Spec:** [2026-12-07-vue-marketplace-design.md](file:///Users/sultanherrysan/Documents/dev/learning/test/plans/2026-12-07-vue-marketplace-design.md)

## Global Constraints

- Semua perintah build, test, dan git commit dijalankan di direktori kerja `/Users/sultanherrysan/Documents/dev/learning/test/updated-interface`.
- Pertahankan `noUncheckedIndexedAccess: true` di `tsconfig.app.json` (jangan melonggarkan aturan TypeScript).
- State management murni Vue Composables + `localStorage` (tanpa Pinia).
- Seluruh UI berbahasa Indonesia dengan format mata uang Rupiah (`Rp` / `IDR`, `Intl.NumberFormat('id-ID')`), PPN `11%`, dan pengiriman `Gratis`.
- Semua reusable UI primitives & wrappers (`Button`, `Input`, `InputDebounce`, `Select`, `Checkbox`, `Badge`, `Separator`, `Skeleton`, `Tooltip`, `Popover`, `Dialog`, `Sonner`) wajib berada di satu folder `src/components/ui/` dan diekspor lewat `src/components/ui/index.ts`.
- Setiap halaman wajib berada di folder terpisah `src/pages/<page>/` dengan pola `index.ts`, `<Page>Page.vue`, `<page>.hook.ts`, dan `components/`.
- Gambar produk tidak boleh mengasumsikan file fisik sudah ada di `../references/`; `ProductImage.vue` wajib menampilkan placeholder monokrom rapi bila URL belum dipetakan atau gagal dimuat.
- Data sensitif pembayaran (`cardNumber`, `expiry`, `cvv`) tidak boleh pernah disimpan ke `localStorage`.

## Review Focus

1. **Corrupt atau unavailable `localStorage` saat inisialisasi** — `useLocalStorage` harus menangkap error parse/storage, fallback ke `initialValue`, dan tetap bekerja tanpa crash (diuji di Task 2).
2. **Pengetikan cepat, tombol clear, dan unmount sebelum timer `InputDebounce` selesai** — hanya emit nilai terakhir setelah delay, tombol clear mereset langsung tanpa delay, dan timer dibersihkan saat unmount tanpa update liar (diuji di Task 2 & Task 4).
3. **Batas kuantitas keranjang & stok produk** — `addToCart` meng-clamp kuantitas maksimal `product.stock` dan mengabaikan jumlah `<= 0`; `updateQuantity` dengan hasil `<= 0` menghapus item dari keranjang (diuji di Task 3).
4. **Double-submit checkout, kode promo tidak valid, & isolasi data kartu** — `submitOrder` mengabaikan pemanggilan ganda saat `isSubmitting === true`, promo invalid tidak mengubah total, dan `cardNumber`/`cvv` tidak pernah ditulis ke `localStorage` (diuji di Task 3 & Task 9).
5. **Akses URL langsung ke `/checkout` atau `/checkout/payment` dalam kondisi keranjang kosong atau alamat belum valid** — router navigation guard mengarahkan ke `/cart` atau `/checkout` secara tepat (diuji di Task 10).

---

### Task 1: Project Tooling, Tailwind v4, shadcn-vue Theme, Types & Local Data

**Files:**
- Modify: `package.json`, `vite.config.ts`, `tsconfig.app.json`
- Create: `vitest.config.ts`, `components.json`, `src/assets/main.css`, `src/lib/utils.ts`
- Create: `src/types/product.ts`, `src/types/cart.ts`, `src/types/checkout.ts`
- Create: `src/data/products.ts`, `src/data/productImages.ts`, `src/data/regions.ts`
- Test: `src/data/__tests__/products.spec.ts`

**Interfaces:**
- Consumes: Vue 3.5, Vite 8, TypeScript 6 setup in `updated-interface/`.
- Produces:
  - `cn(...inputs: ClassValue[]): string` (`src/lib/utils.ts`)
  - Types `ProductCategory`, `CategoryFilter`, `ProductSortOption`, `Product` (`src/types/product.ts`)
  - Types `CartItem`, `PromoCodeRule` (`src/types/cart.ts`)
  - Types `DeliveryMethod`, `PaymentMethod`, `ShippingAddress`, `PaymentFormState`, `OrderConfirmation` (`src/types/checkout.ts`)
  - `LOCAL_PRODUCTS: readonly Product[]`, `PRODUCT_CATEGORIES: readonly CategoryFilter[]` (`src/data/products.ts`)
  - `PRODUCT_IMAGES: Record<string, string | null>`, `getProductImageUrl(imageKey: string): string | null` (`src/data/productImages.ts`)
  - `INDONESIA_PROVINCES: readonly string[]`, `COUNTRIES: readonly string[]`, `PROMO_CODES: readonly PromoCodeRule[]`, `TAX_RATE = 0.11`, `findPromoCode(code: string): PromoCodeRule | undefined` (`src/data/regions.ts`)

- [ ] **Step 1: Install Tailwind v4, shadcn-vue dependencies, dan Vitest di `updated-interface/`**

Run:
```bash
npm install tailwindcss @tailwindcss/vite reka-ui lucide-vue-next class-variance-authority clsx tailwind-merge vue-sonner
npm install -D vitest @vue/test-utils happy-dom
```
Expected: Kedua perintah selesai dengan exit code 0 dan tercatat di `package.json`.

- [ ] **Step 2: Konfigurasi Vite, Vitest, npm scripts, shadcn-vue (`components.json`), dan Tailwind theme (`src/assets/main.css`)**

  - Tambahkan plugin `tailwindcss()` dari `@tailwindcss/vite` di `vite.config.ts` dengan alias `@` tetap menunjuk `./src`.
  - Buat `vitest.config.ts` me-merge `vite.config.ts` dengan `test: { environment: 'happy-dom', globals: true, include: ['src/**/__tests__/**/*.spec.ts'] }`.
  - Tambahkan scripts `"test": "vitest"` dan `"test:run": "vitest run"` di `package.json`.
  - Buat `components.json` standar `shadcn-vue` (`tailwind.css: "src/assets/main.css"`, `aliases.ui: "@/components/ui"`, `aliases.utils: "@/lib/utils"`).
  - Buat `src/assets/main.css` berisi `@import "tailwindcss";` dan token variabel tema monokrom TULOS (`--background: #ffffff`, `--foreground: #0a0a0a`, `--muted: #f3f3f3`, `--muted-foreground: #737373`, `--border: #e5e5e5`, `--destructive: #dc2626`, `tabular-nums` utility).

- [ ] **Step 3: Tulis test yang gagal di `src/data/__tests__/products.spec.ts`**

```ts
import { describe, expect, it } from 'vitest'
import { LOCAL_PRODUCTS, PRODUCT_CATEGORIES } from '@/data/products'
import { getProductImageUrl } from '@/data/productImages'
import { COUNTRIES, INDONESIA_PROVINCES, TAX_RATE, findPromoCode } from '@/data/regions'
import { cn } from '@/lib/utils'

describe('local catalog data & utils', () => {
  it('provides exactly 8 legacy electronics products with unique IDs 1..8 and IDR prices', () => {
    expect(LOCAL_PRODUCTS).toHaveLength(8)
    expect(LOCAL_PRODUCTS.map((p) => p.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8])
    for (const p of LOCAL_PRODUCTS) {
      expect(p.price).toBeGreaterThan(0)
      expect(p.stock).toBeGreaterThan(0)
      expect(PRODUCT_CATEGORIES).toContain(p.category)
    }
  })

  it('returns null image url by default while references folder is empty', () => {
    expect(getProductImageUrl('earphones')).toBeNull()
    expect(getProductImageUrl('non-existent')).toBeNull()
  })

  it('resolves promo codes case-insensitively and exposes 11% tax rate', () => {
    expect(TAX_RATE).toBe(0.11)
    expect(findPromoCode('  hemat25 ')?.discountRate).toBe(0.25)
    expect(findPromoCode('TULOS10')?.discountRate).toBe(0.1)
    expect(findPromoCode('INVALID')).toBeUndefined()
    expect(INDONESIA_PROVINCES.length).toBeGreaterThanOrEqual(10)
    expect(COUNTRIES).toContain('Indonesia')
  })

  it('merges tailwind classes cleanly with cn()', () => {
    expect(cn('px-2 py-1', 'px-4')).toBe('py-1 px-4')
  })
})
```

- [ ] **Step 4: Jalankan test untuk memastikan gagal**

Run: `npm run test:run -- src/data/__tests__/products.spec.ts`  
Expected: FAIL karena `@/data/products`, `@/data/productImages`, `@/data/regions`, dan `@/lib/utils` belum ada.

- [ ] **Step 5: Implementasikan `src/lib/utils.ts`, `src/types/*.ts`, dan `src/data/*.ts`**

  - `src/lib/utils.ts`: ekspor `cn(...inputs: ClassValue[]): string` memakai `twMerge(clsx(inputs))`.
  - `src/types/product.ts`, `src/types/cart.ts`, `src/types/checkout.ts`: definisikan seluruh tipe persis sesuai Spec Bagian 4.1.
  - `src/data/products.ts`: definisikan 8 produk elektronik persis sesuai tabel Spec Bagian 4.2 (ID 1–8, harga `1499000`..`799000`, `stock` positif, `shortDescription` singkat Bahasa Indonesia) dan `PRODUCT_CATEGORIES = ['Semua', 'Audio', 'Wearable', 'Periferal', 'Aksesoris', 'Penyimpanan'] as const`.
  - `src/data/productImages.ts`: peta `PRODUCT_IMAGES` untuk 8 `imageKey` bernilai `null` (dengan komentar cara memetakan gambar setelah disalin dari `../references/` ke `src/assets/products/`) dan `getProductImageUrl(imageKey: string): string | null`.
  - `src/data/regions.ts`: daftar `INDONESIA_PROVINCES`, `COUNTRIES`, `PROMO_CODES` (`HEMAT25` 25%, `TULOS10` 10%), `TAX_RATE = 0.11`, dan `findPromoCode(code: string)`.

- [ ] **Step 6: Jalankan test & type-check**

Run: `npm run test:run -- src/data/__tests__/products.spec.ts && npm run type-check`  
Expected: PASS seluruh test dan `vue-tsc --build` keluar dengan kode 0.

- [ ] **Step 7: Commit**

```bash
git add package.json package-lock.json vite.config.ts vitest.config.ts components.json src/assets/main.css src/lib/utils.ts src/types src/data
git commit -m "chore: setup tailwind v4, shadcn-vue theme, vitest, types, and local data"
```

---

### Task 2: Utility Composables (`useLocalStorage`, `useDebounce`, `useCurrency`, `useCountdown`)

**Files:**
- Create: `src/composables/useLocalStorage.ts`
- Create: `src/composables/useDebounce.ts`
- Create: `src/composables/useCurrency.ts`
- Create: `src/composables/useCountdown.ts`
- Test: `src/composables/__tests__/utilities.spec.ts`

**Interfaces:**
- Consumes: Vue 3 reactivity (`ref`, `watch`, `computed`, `onScopeDispose`, `onUnmounted`).
- Produces:
  - `useLocalStorage<T>(key: string, initialValue: T): { state: Ref<T>; reset: () => void }`
  - `useDebounce<T>(source: Ref<T>, delayMs?: number): Ref<T>`
  - `useCurrency(): { formatIDR: (amount: number) => string }`
  - `useCountdown(initialSeconds?: number): { remainingSeconds: Ref<number>; formatted: ComputedRef<string> }`

- [ ] **Step 1: Tulis test yang gagal di `src/composables/__tests__/utilities.spec.ts`**

```ts
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { effectScope, nextTick, ref } from 'vue'
import { mount } from '@vue/test-utils'
import { defineComponent } from 'vue'
import { useLocalStorage } from '@/composables/useLocalStorage'
import { useDebounce } from '@/composables/useDebounce'
import { useCurrency } from '@/composables/useCurrency'
import { useCountdown } from '@/composables/useCountdown'

describe('utility composables', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('useLocalStorage reads, writes, resets, and recovers from corrupt JSON', async () => {
    localStorage.setItem('broken_key', '{not-valid-json')
    const { state, reset } = useLocalStorage('broken_key', { count: 1 })
    expect(state.value).toEqual({ count: 1 })

    state.value.count = 5
    await nextTick()
    expect(JSON.parse(localStorage.getItem('broken_key') ?? '{}')).toEqual({ count: 5 })

    reset()
    await nextTick()
    expect(state.value).toEqual({ count: 1 })
  })

  it('useDebounce emits only latest value after delay and cancels timer on scope dispose', async () => {
    const scope = effectScope()
    const source = ref('')
    let debounced = ref('')

    scope.run(() => {
      debounced = useDebounce(source, 300)
    })

    source.value = 'ear'
    await nextTick()
    vi.advanceTimersByTime(200)
    source.value = 'earphone'
    await nextTick()
    vi.advanceTimersByTime(200)
    expect(debounced.value).toBe('')

    vi.advanceTimersByTime(100)
    expect(debounced.value).toBe('earphone')

    source.value = 'disposed'
    await nextTick()
    scope.stop()
    vi.advanceTimersByTime(500)
    expect(debounced.value).toBe('earphone')
  })

  it('useCurrency formats IDR with regular spaces and no decimals', () => {
    const { formatIDR } = useCurrency()
    expect(formatIDR(0)).toBe('Rp 0')
    expect(formatIDR(1499000)).toBe('Rp 1.499.000')
  })

  it('useCountdown ticks down to 0 and clears interval on unmount', () => {
    const Comp = defineComponent({
      setup() {
        return useCountdown(2)
      },
      template: '<span>{{ formatted }}</span>',
    })
    const wrapper = mount(Comp)
    expect(wrapper.text()).toBe('00J : 00M : 02D')
    vi.advanceTimersByTime(2000)
    expect(wrapper.vm.remainingSeconds).toBe(0)
    vi.advanceTimersByTime(3000)
    expect(wrapper.vm.remainingSeconds).toBe(0)
    wrapper.unmount()
  })
})
```

- [ ] **Step 2: Jalankan test untuk memastikan gagal**

Run: `npm run test:run -- src/composables/__tests__/utilities.spec.ts`  
Expected: FAIL karena file composables belum ada.

- [ ] **Step 3: Implementasikan 4 utility composables**

  - `src/composables/useLocalStorage.ts`: clone `initialValue` dengan `structuredClone` (fallback `JSON.parse(JSON.stringify(...))`); baca dalam `try/catch`; `watch(state, ..., { deep: true })` menulis ke `localStorage` dalam `try/catch`; `reset()` mengembalikan ke salinan awal.
  - `src/composables/useDebounce.ts`: `debounced = ref(source.value) as Ref<T>`, jadwalkan `setTimeout` pada `watch(source, ...)`, clear timeout sebelumnya di setiap perubahan dan di `onScopeDispose`.
  - `src/composables/useCurrency.ts`: gunakan `Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 })` dan ganti `\u00A0` (NBSP) menjadi spasi reguler `' '` agar konsisten.
  - `src/composables/useCountdown.ts`: default `initialSeconds = 56737`, `setInterval` per `1000ms` dengan stop saat `<= 0` dan `clearInterval` di `onUnmounted`; format `HHJ : MMM : SSD` dengan `padStart(2, '0')`.

- [ ] **Step 4: Jalankan test & type-check**

Run: `npm run test:run -- src/composables/__tests__/utilities.spec.ts && npm run type-check`  
Expected: PASS seluruh test dan type-check bersih.

- [ ] **Step 5: Commit**

```bash
git add src/composables/useLocalStorage.ts src/composables/useDebounce.ts src/composables/useCurrency.ts src/composables/useCountdown.ts src/composables/__tests__/utilities.spec.ts
git commit -m "feat: add utility composables (localStorage, debounce, currency, countdown)"
```

---

### Task 3: Domain Composables (`useProducts`, `useCart`, `useCheckoutDraft`)

**Files:**
- Create: `src/composables/useProducts.ts`
- Create: `src/composables/useCart.ts`
- Create: `src/composables/useCheckoutDraft.ts`
- Test: `src/composables/__tests__/domain.spec.ts`

**Interfaces:**
- Consumes: `LOCAL_PRODUCTS` (`src/data/products.ts`), `TAX_RATE`, `findPromoCode` (`src/data/regions.ts`), `useLocalStorage` (`src/composables/useLocalStorage.ts`), `src/types/*.ts`.
- Produces:
  - `useProducts()`: `{ products, isLoading, error, loadProducts, retry, resetProductsCache }`
  - `useCart()`: `{ items, wishlistIds, activePromoCode, activePromoRule, totalItems, subtotal, discountAmount, estimatedTax, total, isEmpty, addToCart, removeFromCart, updateQuantity, toggleWishlist, isWishlisted, applyPromoCode, clearPromoCode, clearCart }`
  - `useCheckoutDraft()`: `{ deliveryMethod, shipping, payment, isSubmitting, submitError, isShippingValid, validateShipping, validatePayment, submitOrder, resetDraft }`

- [ ] **Step 1: Tulis test yang gagal di `src/composables/__tests__/domain.spec.ts`**

```ts
import { beforeEach, describe, expect, it } from 'vitest'
import { LOCAL_PRODUCTS } from '@/data/products'
import { useProducts } from '@/composables/useProducts'
import { useCart } from '@/composables/useCart'
import { useCheckoutDraft } from '@/composables/useCheckoutDraft'

describe('domain composables', () => {
  beforeEach(() => {
    localStorage.clear()
    useProducts().resetProductsCache()
    useCart().clearCart()
    useCheckoutDraft().resetDraft()
  })

  it('useProducts loads 8 products, handles simulated error, and retries', async () => {
    const store = useProducts()
    await store.loadProducts({ delayMs: 0, simulateError: true })
    expect(store.error.value).toBeTruthy()
    expect(store.products.value).toHaveLength(0)

    await store.loadProducts({ delayMs: 0, force: true })
    expect(store.error.value).toBeNull()
    expect(store.products.value).toHaveLength(8)
  })

  it('useCart enforces stock clamp, removes item when qty <= 0, applies promo & 11% tax', () => {
    const cart = useCart()
    const earphones = LOCAL_PRODUCTS[0]!

    cart.addToCart(earphones, 0)
    expect(cart.totalItems.value).toBe(0)

    cart.addToCart(earphones, 999)
    expect(cart.items.value[0]?.quantity).toBe(earphones.stock)

    cart.updateQuantity(earphones.id, -(earphones.stock - 2))
    expect(cart.totalItems.value).toBe(2)
    expect(cart.subtotal.value).toBe(earphones.price * 2)

    expect(cart.applyPromoCode('INVALID').ok).toBe(false)
    expect(cart.discountAmount.value).toBe(0)

    expect(cart.applyPromoCode('HEMAT25').ok).toBe(true)
    const expectedDiscount = Math.round(earphones.price * 2 * 0.25)
    const expectedTax = Math.round((earphones.price * 2 - expectedDiscount) * 0.11)
    expect(cart.discountAmount.value).toBe(expectedDiscount)
    expect(cart.estimatedTax.value).toBe(expectedTax)
    expect(cart.total.value).toBe(earphones.price * 2 - expectedDiscount + expectedTax)

    cart.updateQuantity(earphones.id, -2)
    expect(cart.isEmpty.value).toBe(true)
  })

  it('useCheckoutDraft validates shipping/payment, prevents double submit, and never stores card details', async () => {
    const cart = useCart()
    const draft = useCheckoutDraft()
    cart.addToCart(LOCAL_PRODUCTS[0]!, 1)

    expect(Object.keys(draft.validateShipping()).length).toBeGreaterThan(0)
    expect(draft.isShippingValid.value).toBe(false)

    Object.assign(draft.shipping.value, {
      firstName: 'Budi',
      lastName: 'Santoso',
      address1: 'Jl. Sudirman No. 10',
      address2: '',
      postalCode: '10220',
      city: 'Jakarta Pusat',
      province: 'DKI Jakarta',
      country: 'Indonesia',
      email: 'budi@example.com',
      phone: '081234567890',
    })
    expect(draft.validateShipping()).toEqual({})
    expect(draft.isShippingValid.value).toBe(true)

    draft.payment.value.method = 'card'
    draft.payment.value.cardNumber = '4111 1111 1111 1111'
    draft.payment.value.expiry = '12/28'
    draft.payment.value.cvv = '123'
    draft.payment.value.consentAccepted = true
    expect(draft.validatePayment()).toEqual({})

    // Verify card data is NEVER written to localStorage
    const allStoredValues = Array.from(
      { length: localStorage.length },
      (_, i) => localStorage.getItem(localStorage.key(i)!) ?? '',
    ).join(' ')
    expect(allStoredValues).not.toContain('4111')
    expect(allStoredValues).not.toContain('123')

    const [first, second] = await Promise.all([
      draft.submitOrder({ delayMs: 20 }),
      draft.submitOrder({ delayMs: 20 }),
    ])
    expect(first).not.toBeNull()
    expect(second).toBeNull()
    expect(cart.isEmpty.value).toBe(true)
    expect(draft.payment.value.cardNumber).toBe('')
  })
})
```

- [ ] **Step 2: Jalankan test untuk memastikan gagal**

Run: `npm run test:run -- src/composables/__tests__/domain.spec.ts`  
Expected: FAIL karena file domain composables belum ada.

- [ ] **Step 3: Implementasikan `useProducts.ts`, `useCart.ts`, dan `useCheckoutDraft.ts`**

  - `useProducts.ts`: singleton `products`, `isLoading`, `error`, `hasLoaded`. `loadProducts({ delayMs = 600, simulateError = false, force = false })` melewati fetch jika sudah `hasLoaded && !force`; jika `simulateError` throw error dan isi `error.value = 'Gagal memuat katalog produk. Silakan coba lagi.'`; `retry()` memanggil `loadProducts({ force: true })`; `resetProductsCache()` mengosongkan state untuk keperluan testing.
  - `useCart.ts`: singleton menggunakan `useLocalStorage<CartItem[]>('tulos_cart_v1', [])` dan `useLocalStorage<number[]>('tulos_wishlist_v1', [])`, `activePromoCode = ref<string | null>(null)`. Implementasikan seluruh computed (`totalItems`, `subtotal`, `discountAmount`, `estimatedTax`, `total`, `isEmpty`) dan aksi (`addToCart` dengan guard `quantity > 0` & clamp `product.stock`, `removeFromCart`, `updateQuantity` hapus jika `<= 0`, `toggleWishlist`, `isWishlisted`, `applyPromoCode`, `clearPromoCode`, `clearCart`).
  - `useCheckoutDraft.ts`: singleton dengan `deliveryMethod = ref<DeliveryMethod>('delivery')`, `shipping` menggunakan `useLocalStorage<ShippingAddress>('tulos_shipping_draft_v1', defaultShipping)`, dan `payment = ref<PaymentFormState>(defaultPayment)` murni in-memory (tidak pernah menyentuh `localStorage`). Implementasikan `validateShipping()`, `validatePayment()` (jika `method === 'card'`, wajib 16 digit kartu, format `MM/YY`, 3–4 digit CVV; selalu wajib `consentAccepted === true`), `submitOrder({ delayMs = 800, simulateError = false })` yang langsung mengembalikan `null` bila `isSubmitting.value` sudah `true`, menghasilkan `OrderConfirmation` dengan nomor pesanan `TLS-<timestamp6>`, mengosongkan keranjang, dan mereset field sensitif `payment`.

- [ ] **Step 4: Jalankan test & type-check**

Run: `npm run test:run -- src/composables/__tests__/domain.spec.ts && npm run type-check`  
Expected: PASS seluruh test dan type-check bersih.

- [ ] **Step 5: Commit**

```bash
git add src/composables/useProducts.ts src/composables/useCart.ts src/composables/useCheckoutDraft.ts src/composables/__tests__/domain.spec.ts
git commit -m "feat: add domain composables for products, persistent cart, and checkout draft"
```

---

### Task 4: Unified Reusable UI Components (`src/components/ui/`)

**Files:**
- Create: `src/components/ui/button/{Button.vue,index.ts}`
- Create: `src/components/ui/input/Input.vue`
- Create: `src/components/ui/input-debounce/InputDebounce.vue`
- Create: `src/components/ui/select/{Select.vue,SelectTrigger.vue,SelectValue.vue,SelectContent.vue,SelectItem.vue,index.ts}`
- Create: `src/components/ui/checkbox/Checkbox.vue`
- Create: `src/components/ui/badge/Badge.vue`
- Create: `src/components/ui/separator/Separator.vue`
- Create: `src/components/ui/skeleton/Skeleton.vue`
- Create: `src/components/ui/tooltip/{TooltipProvider.vue,Tooltip.vue,TooltipTrigger.vue,TooltipContent.vue,index.ts}`
- Create: `src/components/ui/popover/{Popover.vue,PopoverTrigger.vue,PopoverContent.vue,index.ts}`
- Create: `src/components/ui/dialog/{Dialog.vue,DialogContent.vue,DialogHeader.vue,DialogTitle.vue,DialogDescription.vue,DialogFooter.vue,index.ts}`
- Create: `src/components/ui/sonner/Sonner.vue`
- Create: `src/components/ui/index.ts`
- Test: `src/components/ui/__tests__/reusable-ui.spec.ts`

**Interfaces:**
- Consumes: `cn` (`src/lib/utils.ts`), `useDebounce` (`src/composables/useDebounce.ts`), `reka-ui`, `lucide-vue-next`, `class-variance-authority`, `vue-sonner`.
- Produces: Satu barrel export `src/components/ui/index.ts` mengekspor `Button`, `Input`, `InputDebounce`, `Select`, `SelectTrigger`, `SelectValue`, `SelectContent`, `SelectItem`, `Checkbox`, `Badge`, `Separator`, `Skeleton`, `TooltipProvider`, `Tooltip`, `TooltipTrigger`, `TooltipContent`, `Popover`, `PopoverTrigger`, `PopoverContent`, `Dialog`, `DialogContent`, `DialogHeader`, `DialogTitle`, `DialogDescription`, `DialogFooter`, `Sonner`.

- [ ] **Step 1: Tulis test yang gagal di `src/components/ui/__tests__/reusable-ui.spec.ts`**

```ts
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { Button, Input, InputDebounce, Badge, Skeleton, Separator } from '@/components/ui'

describe('reusable UI components in src/components/ui', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('InputDebounce emits update:modelValue only after delay and clears immediately on clear click', async () => {
    const wrapper = mount(InputDebounce, {
      props: { modelValue: '', delay: 300, placeholder: 'Cari produk...' },
    })

    const input = wrapper.find('input')
    await input.setValue('key')
    vi.advanceTimersByTime(150)
    await input.setValue('keyboard')
    vi.advanceTimersByTime(299)
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    vi.advanceTimersByTime(1)
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['keyboard'])

    const clearBtn = wrapper.find('button[aria-label="Hapus pencarian"]')
    expect(clearBtn.exists()).toBe(true)
    await clearBtn.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[1]).toEqual([''])
  })

  it('InputDebounce cancels pending emit on unmount', async () => {
    const wrapper = mount(InputDebounce, {
      props: { modelValue: '', delay: 300 },
    })
    await wrapper.find('input').setValue('mouse')
    wrapper.unmount()
    vi.advanceTimersByTime(500)
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('Button, Input, Badge, Skeleton, Separator render with expected accessibility & styling attributes', () => {
    const btn = mount(Button, { props: { variant: 'pill', disabled: true }, slots: { default: 'Checkout' } })
    expect(btn.attributes('disabled')).toBeDefined()
    expect(btn.classes()).toContain('rounded-full')

    const inp = mount(Input, { props: { modelValue: 'abc', invalid: true } })
    expect(inp.find('input').attributes('aria-invalid')).toBe('true')

    expect(mount(Badge, { slots: { default: '3' } }).text()).toBe('3')
    expect(mount(Skeleton).exists()).toBe(true)
    expect(mount(Separator).exists()).toBe(true)
  })
})
```

- [ ] **Step 2: Jalankan test untuk memastikan gagal**

Run: `npm run test:run -- src/components/ui/__tests__/reusable-ui.spec.ts`  
Expected: FAIL karena `src/components/ui` belum dibuat.

- [ ] **Step 3: Implementasikan seluruh komponen reusable di `src/components/ui/` dan barrel `index.ts`**

  - `Button.vue` + `button/index.ts`: CVA variants (`default`, `outline`, `ghost`, `secondary`, `destructive`, `pill`, `pill-outline`) dan sizes (`sm`, `default`, `lg`, `icon`), mendukung `type` default `'button'`.
  - `Input.vue`: props `modelValue?: string | number`, `type?: string`, `placeholder?: string`, `invalid?: boolean`, `disabled?: boolean`, `id?: string`, `autocomplete?: string`, `class?: HTMLAttributes['class']`; emit `update:modelValue`; mendukung slot `#suffix` untuk ikon gembok/clear; styling `rounded-full border border-neutral-300 px-4 py-2.5 text-sm`.
  - `InputDebounce.vue`: membungkus `Input.vue` + `useDebounce(localValue, props.delay)` (default `300ms`), menyinkronkan perubahan eksternal `props.modelValue`, menonaktifkan debounce saat tombol `aria-label="Hapus pencarian"` diklik (langsung emit `''`), dan membersihkan timer otomatis lewat `useDebounce`.
  - `Select`, `Checkbox`, `Tooltip`, `Popover`, `Dialog`: implementasi tipis standar `shadcn-vue` memakai `reka-ui` dengan gaya monokrom `rounded-full` pada trigger `Select` dan `rounded-2xl` pada konten popover/dialog.
  - `Badge.vue`, `Separator.vue`, `Skeleton.vue`, `Sonner.vue` (membungkus `<Toaster position="bottom-right" rich-colors />` dari `vue-sonner`).
  - `src/components/ui/index.ts`: re-export seluruh komponen di atas dalam satu pintu.

- [ ] **Step 4: Jalankan test & type-check**

Run: `npm run test:run -- src/components/ui/__tests__/reusable-ui.spec.ts && npm run type-check`  
Expected: PASS seluruh test dan type-check bersih.

- [ ] **Step 5: Commit**

```bash
git add src/components/ui
git commit -m "feat: add unified shadcn-vue reusable UI components including InputDebounce"
```

---

### Task 5: Shared Marketplace Components & Layout Shell

**Files:**
- Create: `src/components/marketplace/ProductImage.vue`
- Create: `src/components/marketplace/PromoBanner.vue`
- Create: `src/components/marketplace/MarketplaceNavbar.vue`
- Create: `src/components/marketplace/OrderSummary.vue`
- Create: `src/components/marketplace/OrderArrivingItems.vue`
- Create: `src/layouts/MarketplaceLayout.vue`
- Test: `src/components/marketplace/__tests__/marketplace-shared.spec.ts`

**Interfaces:**
- Consumes: `src/components/ui`, `getProductImageUrl` (`src/data/productImages.ts`), `PRODUCT_CATEGORIES` (`src/data/products.ts`), `useCart`, `useCurrency`, `useCountdown`, `vue-router`.
- Produces:
  - `ProductImage.vue`: props `{ imageKey: string; name: string; category: ProductCategory; aspect?: 'catalog' | 'square' }`
  - `PromoBanner.vue`: bar promo hitam dengan countdown live `useCountdown()`
  - `MarketplaceNavbar.vue`: navigasi kategori cepat (kiri), logo `TULOS` (tengah), search toggle `InputDebounce` + badge keranjang + tombol Masuk (kanan)
  - `OrderSummary.vue`: props `{ subtotal: number; discountAmount: number; promoCode?: string | null; estimatedTax: number; total: number }`, slot `#actions`
  - `OrderArrivingItems.vue`: props `{ items: readonly CartItem[]; arrivalRange?: string }`
  - `MarketplaceLayout.vue`: shell persisten (`PromoBanner` + `MarketplaceNavbar` + `<main><slot /></main>` + `<Sonner />`)

- [ ] **Step 1: Tulis test yang gagal di `src/components/marketplace/__tests__/marketplace-shared.spec.ts`**

```ts
import { beforeEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import { LOCAL_PRODUCTS } from '@/data/products'
import { useCart } from '@/composables/useCart'
import ProductImage from '@/components/marketplace/ProductImage.vue'
import OrderSummary from '@/components/marketplace/OrderSummary.vue'
import MarketplaceNavbar from '@/components/marketplace/MarketplaceNavbar.vue'

function makeTestRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'catalog', component: { template: '<div />' } },
      { path: '/cart', name: 'cart', component: { template: '<div />' } },
    ],
  })
}

describe('shared marketplace components', () => {
  beforeEach(() => {
    localStorage.clear()
    useCart().clearCart()
  })

  it('ProductImage renders minimalist monochrome placeholder when no asset is mapped', () => {
    const wrapper = mount(ProductImage, {
      props: { imageKey: 'earphones', name: 'Earphone Bluetooth Nirkabel', category: 'Audio' },
    })
    expect(wrapper.find('img').exists()).toBe(false)
    expect(wrapper.text()).toContain('Audio')
  })

  it('OrderSummary renders subtotal, free shipping, optional promo discount, tax, and total in IDR', () => {
    const wrapper = mount(OrderSummary, {
      props: {
        subtotal: 2000000,
        discountAmount: 500000,
        promoCode: 'HEMAT25',
        estimatedTax: 165000,
        total: 1665000,
      },
    })
    expect(wrapper.text()).toContain('Rp 2.000.000')
    expect(wrapper.text()).toContain('Gratis')
    expect(wrapper.text()).toContain('HEMAT25')
    expect(wrapper.text()).toContain('-Rp 500.000')
    expect(wrapper.text()).toContain('Rp 165.000')
    expect(wrapper.text()).toContain('Rp 1.665.000')
  })

  it('MarketplaceNavbar displays live cart count badge and toggles debounced search bar', async () => {
    const router = makeTestRouter()
    await router.push('/')
    await router.isReady()

    useCart().addToCart(LOCAL_PRODUCTS[0]!, 3)

    const wrapper = mount(MarketplaceNavbar, { global: { plugins: [router] } })
    expect(wrapper.find('[data-testid="cart-badge"]').text()).toBe('3')

    await wrapper.find('button[aria-label="Cari produk"]').trigger('click')
    expect(wrapper.find('input[placeholder*="Cari"]').exists()).toBe(true)
  })
})
```

- [ ] **Step 2: Jalankan test untuk memastikan gagal**

Run: `npm run test:run -- src/components/marketplace/__tests__/marketplace-shared.spec.ts`  
Expected: FAIL karena komponen marketplace belum ada.

- [ ] **Step 3: Implementasikan 5 komponen marketplace dan `MarketplaceLayout.vue`**

  - `ProductImage.vue`: cek `getProductImageUrl(props.imageKey)`. Jika tersedia dan `!hasError`, render `<img>` (`object-cover w-full h-full`) dengan `@error="hasError = true"`; jika `null` atau error, render kontainer `bg-neutral-100 rounded-2xl` dengan ikon Lucide sesuai kategori (`Headphones`, `Watch`, `Keyboard`, `BatteryCharging`, `HardDrive`) + label kategori halus.
  - `PromoBanner.vue`: bar `bg-neutral-950 text-white text-xs py-2.5 text-center` menampilkan `"Diskon 25% Promo Elektronik Hari Ini! Kode: HEMAT25"` dan timer `formatted` (`tabular-nums`).
  - `MarketplaceNavbar.vue`: header sticky `bg-white/95 backdrop-blur border-b border-neutral-100`. Kiri: tombol/link kategori (navigasi ke `{ name: 'catalog', query: { category } }` — tersembunyi di layar kecil dan tampil rapi di `md:flex`). Tengah: `<RouterLink to="/">TULOS</RouterLink>` (`font-black tracking-tight text-xl`). Kanan: tombol Search (`aria-label="Cari produk"`) yang men-toggle baris `InputDebounce` dan menyinkronkan `?q=...` ke route `catalog`; tombol Cart (`<RouterLink to="/cart">` + `<Badge data-testid="cart-badge">` saat `totalItems > 0` atau angka `totalItems`); tombol `Masuk` yang membuka `Dialog` info singkat mode tamu.
  - `OrderSummary.vue`: menampilkan `Ringkasan`, baris `Subtotal` + `Tooltip` info, `Estimasi Pengiriman` (`Gratis`), baris `Diskon (<promoCode>)` bernilai `-${formatIDR(discountAmount)}` hanya jika `discountAmount > 0`, `Estimasi Pajak (PPN 11%)` + `Tooltip`, `Separator`, `Total` bold, dan `<slot name="actions" />`.
  - `OrderArrivingItems.vue`: menampilkan heading estimasi tiba (default `'Estimasi Tiba 2–4 Hari Kerja'`) dan daftar item ringkas (thumbnail `ProductImage` square 64px, nama, `Jumlah: N`, `Varian`, `Warna`).
  - `MarketplaceLayout.vue`: membungkus `TooltipProvider` -> `PromoBanner`, `MarketplaceNavbar`, `<main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"><slot /></main>`, dan `<Sonner />`.

- [ ] **Step 4: Jalankan test & type-check**

Run: `npm run test:run -- src/components/marketplace/__tests__/marketplace-shared.spec.ts && npm run type-check`  
Expected: PASS seluruh test dan type-check bersih.

- [ ] **Step 5: Commit**

```bash
git add src/components/marketplace src/layouts/MarketplaceLayout.vue
git commit -m "feat: add shared marketplace layout, navbar, order summary, and placeholder ProductImage"
```

---

### Task 6: Catalog Page (`src/pages/catalog/` — mengacu `media0`)

**Files:**
- Create: `src/pages/catalog/index.ts`
- Create: `src/pages/catalog/CatalogPage.vue`
- Create: `src/pages/catalog/catalog.hook.ts`
- Create: `src/pages/catalog/components/CategoryPills.vue`
- Create: `src/pages/catalog/components/FilterSortPopover.vue`
- Create: `src/pages/catalog/components/ProductCard.vue`
- Create: `src/pages/catalog/components/ProductGrid.vue`
- Create: `src/pages/catalog/components/ProductSkeletonGrid.vue`
- Test: `src/pages/catalog/__tests__/catalog.spec.ts`

**Interfaces:**
- Consumes: `src/components/ui`, `ProductImage.vue`, `PRODUCT_CATEGORIES`, `useProducts`, `useCart`, `useCurrency`, `vue-router`, `vue-sonner` (`toast`).
- Produces:
  - `src/pages/catalog/index.ts` (default export `CatalogPage.vue`, named export `useCatalogPage`)
  - `useCatalogPage()`: `{ products, filteredProducts, isLoading, error, selectedCategory, searchQuery, sortOption, categories, setCategory, setSearchQuery, setSortOption, resetFilters, handleAddToCart, retry }`

- [ ] **Step 1: Tulis test yang gagal di `src/pages/catalog/__tests__/catalog.spec.ts`**

```ts
import { beforeEach, describe, expect, it } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import CatalogPage from '@/pages/catalog'
import { useProducts } from '@/composables/useProducts'
import { useCart } from '@/composables/useCart'

function makeRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/', name: 'catalog', component: CatalogPage }],
  })
}

describe('CatalogPage (media0)', () => {
  beforeEach(async () => {
    localStorage.clear()
    useCart().clearCart()
    useProducts().resetProductsCache()
    await useProducts().loadProducts({ delayMs: 0 })
  })

  it('renders 8 products, filters by category pill & search query, and adds to cart', async () => {
    const router = makeRouter()
    await router.push('/')
    await router.isReady()

    const wrapper = mount(CatalogPage, { global: { plugins: [router] } })
    await flushPromises()

    expect(wrapper.findAll('[data-testid="product-card"]')).toHaveLength(8)

    // Filter by Audio category pill (2 products: Earphone & Speaker)
    const audioBtn = wrapper.findAll('button').find((b) => b.text().trim() === 'Audio')
    expect(audioBtn).toBeDefined()
    await audioBtn!.trigger('click')
    await flushPromises()
    expect(wrapper.findAll('[data-testid="product-card"]')).toHaveLength(2)

    // Add first filtered product to cart
    await wrapper.find('[data-testid="add-to-cart-btn"]').trigger('click')
    expect(useCart().totalItems.value).toBe(1)
  })

  it('shows empty state with reset filter button when search yields no matches', async () => {
    const router = makeRouter()
    await router.push({ path: '/', query: { q: 'tidak-ada-produk' } })
    await router.isReady()

    const wrapper = mount(CatalogPage, { global: { plugins: [router] } })
    await flushPromises()

    expect(wrapper.findAll('[data-testid="product-card"]')).toHaveLength(0)
    const resetBtn = wrapper.findAll('button').find((b) => b.text().includes('Reset Filter'))
    expect(resetBtn).toBeDefined()
    await resetBtn!.trigger('click')
    await flushPromises()
    expect(wrapper.findAll('[data-testid="product-card"]')).toHaveLength(8)
  })
})
```

- [ ] **Step 2: Jalankan test untuk memastikan gagal**

Run: `npm run test:run -- src/pages/catalog/__tests__/catalog.spec.ts`  
Expected: FAIL karena `src/pages/catalog` belum ada.

- [ ] **Step 3: Implementasikan modul halaman `src/pages/catalog/`**

  - `catalog.hook.ts`: sinkronisasi `selectedCategory`, `searchQuery`, dan `sortOption` dengan `route.query` (`category`, `q`, `sort`); panggil `loadProducts()` di `onMounted`; `filteredProducts` computed menyaring kategori, mencocokkan nama/deskripsi/varian (case-insensitive), lalu mengurutkan (`featured`, `price-asc`, `price-desc`, `name-asc`); `handleAddToCart(product)` memanggil `useCart().addToCart(product, 1)` + `toast.success(`${product.name} ditambahkan ke keranjang`)`.
  - `CategoryPills.vue`: baris horizontal pill kategori terpusat (pill aktif `bg-neutral-950 text-white`, tidak aktif `border border-neutral-300 bg-white text-neutral-900`) seperti `media0`.
  - `FilterSortPopover.vue`: tombol bulat ikon `SlidersHorizontal` di sebelah kanan `CategoryPills` membuka `Popover` opsi urutan (`Unggulan`, `Harga: Rendah ke Tinggi`, `Harga: Tinggi ke Rendah`, `Nama: A–Z`).
  - `ProductCard.vue` (`data-testid="product-card"`): `ProductImage` (`aspect="catalog"`), nama bold, `shortDescription` 1 baris muted, harga IDR bold, dan tombol `+ Keranjang` (`data-testid="add-to-cart-btn"`, `variant="pill-outline"` hover hitam).
  - `ProductGrid.vue`: grid responsif `grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6`.
  - `ProductSkeletonGrid.vue`: 8 kartu `Skeleton` saat `isLoading`.
  - `CatalogPage.vue`: Hero judul `KOLEKSI ELEKTRONIK` + subtitle, inline `InputDebounce` (terlihat juga di mobile agar mudah dicari) + `CategoryPills` + `FilterSortPopover`, error banner dengan tombol `Coba Lagi`, empty state dengan tombol `Reset Filter`, serta `ProductGrid`.
  - `index.ts`: ekspor default `CatalogPage.vue` dan named `useCatalogPage`.

- [ ] **Step 4: Jalankan test & type-check**

Run: `npm run test:run -- src/pages/catalog/__tests__/catalog.spec.ts && npm run type-check`  
Expected: PASS seluruh test dan type-check bersih.

- [ ] **Step 5: Commit**

```bash
git add src/pages/catalog
git commit -m "feat: add catalog page with category pills, debounced search, sort popover, and product grid"
```

---

### Task 7: Cart Page (`src/pages/cart/` — mengacu `media1`)

**Files:**
- Create: `src/pages/cart/index.ts`
- Create: `src/pages/cart/CartPage.vue`
- Create: `src/pages/cart/cart.hook.ts`
- Create: `src/pages/cart/components/CartItemRow.vue`
- Create: `src/pages/cart/components/CartEmptyState.vue`
- Test: `src/pages/cart/__tests__/cart.spec.ts`

**Interfaces:**
- Consumes: `src/components/ui`, `ProductImage.vue`, `OrderSummary.vue`, `useCart`, `useCurrency`, `vue-router`, `vue-sonner`.
- Produces:
  - `src/pages/cart/index.ts` (default export `CartPage.vue`, named export `useCartPage`)
  - `useCartPage()`: `{ items, isEmpty, subtotal, discountAmount, activePromoCode, estimatedTax, total, handleIncrement, handleDecrement, handleRemove, handleToggleWishlist, isWishlisted, goToCheckout, goToCatalog }`

- [ ] **Step 1: Tulis test yang gagal di `src/pages/cart/__tests__/cart.spec.ts`**

```ts
import { beforeEach, describe, expect, it } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import { LOCAL_PRODUCTS } from '@/data/products'
import { useCart } from '@/composables/useCart'
import CartPage from '@/pages/cart'

function makeRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'catalog', component: { template: '<div />' } },
      { path: '/cart', name: 'cart', component: CartPage },
      { path: '/checkout', name: 'checkout', component: { template: '<div />' } },
    ],
  })
}

describe('CartPage (media1)', () => {
  beforeEach(() => {
    localStorage.clear()
    useCart().clearCart()
  })

  it('displays empty state when cart has no items', async () => {
    const router = makeRouter()
    await router.push('/cart')
    await router.isReady()

    const wrapper = mount(CartPage, { global: { plugins: [router] } })
    expect(wrapper.text()).toContain('Keranjang Anda masih kosong')
  })

  it('updates item quantity, removes item via delete button, and navigates to /checkout', async () => {
    const router = makeRouter()
    await router.push('/cart')
    await router.isReady()

    const cart = useCart()
    cart.addToCart(LOCAL_PRODUCTS[0]!, 1)
    cart.addToCart(LOCAL_PRODUCTS[1]!, 1)

    const wrapper = mount(CartPage, { global: { plugins: [router] } })
    expect(wrapper.findAll('[data-testid="cart-item-row"]')).toHaveLength(2)

    await wrapper.find('[data-testid="qty-increase"]').trigger('click')
    expect(cart.items.value[0]?.quantity).toBe(2)

    await wrapper.find('[data-testid="remove-item-btn"]').trigger('click')
    expect(wrapper.findAll('[data-testid="cart-item-row"]')).toHaveLength(1)

    await wrapper.find('[data-testid="checkout-now-btn"]').trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.name).toBe('checkout')
  })
})
```

- [ ] **Step 2: Jalankan test untuk memastikan gagal**

Run: `npm run test:run -- src/pages/cart/__tests__/cart.spec.ts`  
Expected: FAIL karena `src/pages/cart` belum ada.

- [ ] **Step 3: Implementasikan modul halaman `src/pages/cart/`**

  - `cart.hook.ts`: membungkus `useCart()` + `toast.info` saat item dihapus, `goToCheckout()` -> `router.push({ name: 'checkout' })`, `goToCatalog()` -> `router.push({ name: 'catalog' })`.
  - `CartItemRow.vue` (`data-testid="cart-item-row"`): mengacu `media1` — kiri thumbnail `ProductImage` (`aspect="square"`, 112px), tengah judul + metadata (`Varian`, `Warna`, `Kategori`), kanan harga subtotal item; baris aksi bawah: kiri tombol `Heart` (favorit) & `Trash2` (`data-testid="remove-item-btn"`, menyelesaikan dead code `removeFromCart`), kanan kontrol lingkaran `-` (`data-testid="qty-decrease"`), angka kuantitas, `+` (`data-testid="qty-increase"`).
  - `CartEmptyState.vue`: ilustrasi ikon tas belanja, pesan `'Keranjang Anda masih kosong'`, tombol pill hitam `Mulai Belanja`.
  - `CartPage.vue`: grid `lg:grid-cols-12 gap-10`; kiri (`lg:col-span-8`) judul `Keranjang Anda` + daftar `CartItemRow` / `CartEmptyState`; kanan (`lg:col-span-4`) sticky `OrderSummary` dengan slot `#actions` berisi tombol pill hitam `Checkout Sekarang` (`data-testid="checkout-now-btn"`, disabled jika `isEmpty`) dan tombol pill outline `Lanjut Belanja`.
  - `index.ts`: ekspor default `CartPage.vue` dan named `useCartPage`.

- [ ] **Step 4: Jalankan test & type-check**

Run: `npm run test:run -- src/pages/cart/__tests__/cart.spec.ts && npm run type-check`  
Expected: PASS seluruh test dan type-check bersih.

- [ ] **Step 5: Commit**

```bash
git add src/pages/cart
git commit -m "feat: add cart page with quantity controls, item removal, wishlist, and order summary"
```

---

### Task 8: Checkout Shipping & Address Page (`src/pages/checkout/` — mengacu `media2`)

**Files:**
- Create: `src/pages/checkout/index.ts`
- Create: `src/pages/checkout/CheckoutPage.vue`
- Create: `src/pages/checkout/checkout.hook.ts`
- Create: `src/pages/checkout/components/DeliveryMethodToggle.vue`
- Create: `src/pages/checkout/components/ShippingAddressForm.vue`
- Create: `src/pages/checkout/components/ContactInfoForm.vue`
- Test: `src/pages/checkout/__tests__/checkout.spec.ts`

**Interfaces:**
- Consumes: `src/components/ui` (`Button`, `Input`, `Select`), `OrderSummary.vue`, `OrderArrivingItems.vue`, `INDONESIA_PROVINCES`, `COUNTRIES`, `useCart`, `useCheckoutDraft`, `vue-router`.
- Produces:
  - `src/pages/checkout/index.ts` (default export `CheckoutPage.vue`, named export `useCheckoutPage`)
  - `useCheckoutPage()`: `{ deliveryMethod, shipping, errors, provinces, countries, items, subtotal, discountAmount, activePromoCode, estimatedTax, total, setDeliveryMethod, handleContinueToPayment }`

- [ ] **Step 1: Tulis test yang gagal di `src/pages/checkout/__tests__/checkout.spec.ts`**

```ts
import { beforeEach, describe, expect, it } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import { LOCAL_PRODUCTS } from '@/data/products'
import { useCart } from '@/composables/useCart'
import { useCheckoutDraft } from '@/composables/useCheckoutDraft'
import CheckoutPage from '@/pages/checkout'

function makeRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/checkout', name: 'checkout', component: CheckoutPage },
      { path: '/checkout/payment', name: 'payment', component: { template: '<div />' } },
    ],
  })
}

describe('CheckoutPage (media2)', () => {
  beforeEach(() => {
    localStorage.clear()
    useCart().clearCart()
    useCheckoutDraft().resetDraft()
    useCart().addToCart(LOCAL_PRODUCTS[0]!, 1)
  })

  it('blocks navigation and shows validation errors when required fields are empty', async () => {
    const router = makeRouter()
    await router.push('/checkout')
    await router.isReady()

    const wrapper = mount(CheckoutPage, { global: { plugins: [router] } })
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(router.currentRoute.value.name).toBe('checkout')
    expect(wrapper.findAll('[role="alert"]').length).toBeGreaterThan(0)
  })

  it('toggles delivery method and navigates to /checkout/payment when form is valid', async () => {
    const router = makeRouter()
    await router.push('/checkout')
    await router.isReady()

    const draft = useCheckoutDraft()
    Object.assign(draft.shipping.value, {
      firstName: 'Siti',
      lastName: 'Rahma',
      address1: 'Jl. Merdeka No. 8',
      address2: '',
      postalCode: '40111',
      city: 'Bandung',
      province: 'Jawa Barat',
      country: 'Indonesia',
      email: 'siti@example.com',
      phone: '081298765432',
    })

    const wrapper = mount(CheckoutPage, { global: { plugins: [router] } })
    const codBtn = wrapper.findAll('button').find((b) => b.text().includes('Bayar di Tempat'))
    await codBtn!.trigger('click')
    expect(draft.deliveryMethod.value).toBe('cod')

    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(router.currentRoute.value.name).toBe('payment')
  })
})
```

- [ ] **Step 2: Jalankan test untuk memastikan gagal**

Run: `npm run test:run -- src/pages/checkout/__tests__/checkout.spec.ts`  
Expected: FAIL karena `src/pages/checkout` belum ada.

- [ ] **Step 3: Implementasikan modul halaman `src/pages/checkout/`**

  - `checkout.hook.ts`: menghubungkan `useCheckoutDraft()` dan `useCart()`, menyimpan `errors = ref<Record<string, string>>({})`, memvalidasi saat `handleContinueToPayment()` lalu `router.push({ name: 'payment' })`.
  - `DeliveryMethodToggle.vue`: 2 tombol pill besar (`Pengiriman` vs `Bayar di Tempat (COD)`) persis komposisi `media2`.
  - `ShippingAddressForm.vue`: grid 2 kolom (`Nama Depan` + `Nama Belakang` dengan helper text, `Alamat 1`, `Alamat 2 (Opsional)`, `Kode Pos` + `Kota`, `Select` `Provinsi` + `Select` `Negara`), menampilkan pesan error `role="alert"` per field bila tidak valid.
  - `ContactInfoForm.vue`: heading `Informasi Kontak`, input `Email` & `Nomor Telepon` dengan pesan error `role="alert"`.
  - `CheckoutPage.vue`: 2 kolom (`lg:grid-cols-12 gap-10`); kiri `<form @submit.prevent="handleContinueToPayment">` berisi heading `Bagaimana pesanan Anda ingin dikirim?`, `DeliveryMethodToggle`, `ShippingAddressForm`, `ContactInfoForm`, dan tombol pill hitam `Lanjut ke Pembayaran`; kanan sticky `OrderSummary` + `OrderArrivingItems`.
  - `index.ts`: ekspor default `CheckoutPage.vue` dan named `useCheckoutPage`.

- [ ] **Step 4: Jalankan test & type-check**

Run: `npm run test:run -- src/pages/checkout/__tests__/checkout.spec.ts && npm run type-check`  
Expected: PASS seluruh test dan type-check bersih.

- [ ] **Step 5: Commit**

```bash
git add src/pages/checkout
git commit -m "feat: add checkout shipping and address page with form validation"
```

---

### Task 9: Checkout Payment Page (`src/pages/payment/` — mengacu `media3`)

**Files:**
- Create: `src/pages/payment/index.ts`
- Create: `src/pages/payment/PaymentPage.vue`
- Create: `src/pages/payment/payment.hook.ts`
- Create: `src/pages/payment/components/PaymentMethodToggle.vue`
- Create: `src/pages/payment/components/PromoCodeField.vue`
- Create: `src/pages/payment/components/CreditCardForm.vue`
- Create: `src/pages/payment/components/OrderSuccessDialog.vue`
- Test: `src/pages/payment/__tests__/payment.spec.ts`

**Interfaces:**
- Consumes: `src/components/ui` (`Button`, `Input`, `Select`, `Checkbox`, `Dialog`), `OrderSummary.vue`, `OrderArrivingItems.vue`, `COUNTRIES`, `useCart`, `useCheckoutDraft`, `vue-router`, `vue-sonner`.
- Produces:
  - `src/pages/payment/index.ts` (default export `PaymentPage.vue`, named export `usePaymentPage`)
  - `usePaymentPage()`: `{ payment, errors, promoInput, promoFeedback, countries, items, subtotal, discountAmount, activePromoCode, estimatedTax, total, isSubmitting, submitError, orderConfirmation, handleApplyPromo, handleRemovePromo, handleSubmitPayment, handleFinishOrder }`

- [ ] **Step 1: Tulis test yang gagal di `src/pages/payment/__tests__/payment.spec.ts`**

```ts
import { beforeEach, describe, expect, it } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import { LOCAL_PRODUCTS } from '@/data/products'
import { useCart } from '@/composables/useCart'
import { useCheckoutDraft } from '@/composables/useCheckoutDraft'
import PaymentPage from '@/pages/payment'

function makeRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'catalog', component: { template: '<div />' } },
      { path: '/checkout/payment', name: 'payment', component: PaymentPage },
    ],
  })
}

describe('PaymentPage (media3)', () => {
  beforeEach(() => {
    localStorage.clear()
    useCart().clearCart()
    useCheckoutDraft().resetDraft()
    useCart().addToCart(LOCAL_PRODUCTS[0]!, 1)
  })

  it('applies valid promo code HEMAT25 and rejects invalid promo code', async () => {
    const router = makeRouter()
    await router.push('/checkout/payment')
    await router.isReady()

    const wrapper = mount(PaymentPage, { global: { plugins: [router] } })

    const promoInput = wrapper.find('[data-testid="promo-input"] input')
    await promoInput.setValue('SALAH')
    await wrapper.find('[data-testid="apply-promo-btn"]').trigger('click')
    expect(useCart().discountAmount.value).toBe(0)
    expect(wrapper.text()).toContain('tidak valid')

    await promoInput.setValue('HEMAT25')
    await wrapper.find('[data-testid="apply-promo-btn"]').trigger('click')
    expect(useCart().activePromoCode.value).toBe('HEMAT25')
    expect(useCart().discountAmount.value).toBeGreaterThan(0)
  })

  it('toggles Credit Card vs Transfer form and completes order with confirmation dialog', async () => {
    const router = makeRouter()
    await router.push('/checkout/payment')
    await router.isReady()

    const wrapper = mount(PaymentPage, { global: { plugins: [router] } })
    expect(wrapper.find('[data-testid="credit-card-form"]').exists()).toBe(true)

    const transferBtn = wrapper.findAll('button').find((b) => b.text().includes('Transfer'))
    await transferBtn!.trigger('click')
    expect(wrapper.find('[data-testid="credit-card-form"]').exists()).toBe(false)

    // Accept consent and submit
    useCheckoutDraft().payment.value.consentAccepted = true
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(useCart().isEmpty.value).toBe(true)
    expect(wrapper.find('[data-testid="order-success-dialog"]').exists()).toBe(true)
  })
})
```

- [ ] **Step 2: Jalankan test untuk memastikan gagal**

Run: `npm run test:run -- src/pages/payment/__tests__/payment.spec.ts`  
Expected: FAIL karena `src/pages/payment` belum ada.

- [ ] **Step 3: Implementasikan modul halaman `src/pages/payment/`**

  - `payment.hook.ts`: mengelola `promoInput`, `promoFeedback`, `errors`, `orderConfirmation`; `handleApplyPromo()` memanggil `useCart().applyPromoCode(promoInput.value)`; `handleSubmitPayment(delayMs?)` memvalidasi via `useCheckoutDraft().validatePayment()`, memanggil `submitOrder({ delayMs: import.meta.env.MODE === 'test' ? 0 : 800 })`, menyimpan hasil ke `orderConfirmation` (membuka dialog sukses), dan memicu toast error bila gagal; `handleFinishOrder()` menutup dialog dan `router.push({ name: 'catalog' })`.
  - `PromoCodeField.vue`: input `data-testid="promo-input"` (placeholder `'HEMAT25'`) + tombol `Terapkan` (`data-testid="apply-promo-btn"`) + pesan feedback atau chip kode aktif dengan tombol hapus.
  - `PaymentMethodToggle.vue`: 2 tombol pill besar (`Kartu Kredit` vs `Transfer / E-Wallet`) mengacu `media3`.
  - `CreditCardForm.vue` (`data-testid="credit-card-form"`): input `Nomor Kartu` dengan ikon gembok (`Lock` dari `lucide-vue-next`), auto-format spasi tiap 4 digit, `Tanggal Kedaluwarsa (MM/YY)`, `CVV (XXX)`, dan pesan error `role="alert"`.
  - `OrderSuccessDialog.vue` (`data-testid="order-success-dialog"`): `Dialog` konfirmasi pesanan berhasil menampilkan nomor pesanan, total dibayar, estimasi tiba, dan tombol `Kembali ke Katalog`.
  - `PaymentPage.vue`: 2 kolom (`lg:grid-cols-12 gap-10`); kiri judul `Pembayaran`, baris 2 kolom (`Select` `Negara/Wilayah Tagihan` + `PromoCodeField`), `PaymentMethodToggle`, `CreditCardForm` (bila `method === 'card'`) atau ringkasan instruksi Virtual Account/E-Wallet (bila `method === 'transfer'`), `Checkbox` persetujuan privasi, tombol pill hitam `Bayar Sekarang` (`:disabled="isSubmitting"`, menampilkan teks `'Memproses Pembayaran...'` saat loading); kanan sticky `OrderSummary` + `OrderArrivingItems` (mempertahankan ringkasan pesanan terakhir saat dialog sukses terbuka).
  - `index.ts`: ekspor default `PaymentPage.vue` dan named `usePaymentPage`.

- [ ] **Step 4: Jalankan test & type-check**

Run: `npm run test:run -- src/pages/payment/__tests__/payment.spec.ts && npm run type-check`  
Expected: PASS seluruh test dan type-check bersih.

- [ ] **Step 5: Commit**

```bash
git add src/pages/payment
git commit -m "feat: add payment page with promo codes, payment methods, loading state, and confirmation dialog"
```

---

### Task 10: Vue Router, Navigation Guards, Entry Wiring & Final Verification

**Files:**
- Modify: `src/router/index.ts`, `src/App.vue`, `src/main.ts`, `index.html`
- Test: `src/router/__tests__/router.spec.ts`

**Interfaces:**
- Consumes: `MarketplaceLayout.vue`, `src/pages/{catalog,cart,checkout,payment}/index.ts`, `useCart`, `useCheckoutDraft`, `src/assets/main.css`.
- Produces:
  - `createAppRouter(history?: RouterHistory)` + default export `router` (`src/router/index.ts`) dengan 4 named routes (`catalog`, `cart`, `checkout`, `payment`), fallback wildcard ke `/`, dan `beforeEach` guard.

- [ ] **Step 1: Tulis test yang gagal di `src/router/__tests__/router.spec.ts`**

```ts
import { beforeEach, describe, expect, it } from 'vitest'
import { createMemoryHistory } from 'vue-router'
import { LOCAL_PRODUCTS } from '@/data/products'
import { useCart } from '@/composables/useCart'
import { useCheckoutDraft } from '@/composables/useCheckoutDraft'
import { createAppRouter } from '@/router'

describe('application router & navigation guards', () => {
  beforeEach(() => {
    localStorage.clear()
    useCart().clearCart()
    useCheckoutDraft().resetDraft()
  })

  it('redirects /checkout and /checkout/payment to /cart when cart is empty', async () => {
    const router = createAppRouter(createMemoryHistory())
    await router.push('/checkout')
    expect(router.currentRoute.value.name).toBe('cart')

    await router.push('/checkout/payment')
    expect(router.currentRoute.value.name).toBe('cart')
  })

  it('redirects /checkout/payment to /checkout when cart has items but shipping is invalid', async () => {
    useCart().addToCart(LOCAL_PRODUCTS[0]!, 1)
    const router = createAppRouter(createMemoryHistory())

    await router.push('/checkout/payment')
    expect(router.currentRoute.value.name).toBe('checkout')
  })

  it('allows /checkout/payment when cart has items and shipping is valid, and redirects unknown paths to /', async () => {
    useCart().addToCart(LOCAL_PRODUCTS[0]!, 1)
    Object.assign(useCheckoutDraft().shipping.value, {
      firstName: 'Andi',
      lastName: 'Wijaya',
      address1: 'Jl. Asia Afrika No. 1',
      address2: '',
      postalCode: '40111',
      city: 'Bandung',
      province: 'Jawa Barat',
      country: 'Indonesia',
      email: 'andi@example.com',
      phone: '08123456789',
    })

    const router = createAppRouter(createMemoryHistory())
    await router.push('/checkout/payment')
    expect(router.currentRoute.value.name).toBe('payment')

    await router.push('/halaman-tidak-dikenal')
    expect(router.currentRoute.value.name).toBe('catalog')
  })
})
```

- [ ] **Step 2: Jalankan test untuk memastikan gagal**

Run: `npm run test:run -- src/router/__tests__/router.spec.ts`  
Expected: FAIL karena `createAppRouter` belum diekspor dari `src/router/index.ts`.

- [ ] **Step 3: Implementasikan `src/router/index.ts`, `src/App.vue`, `src/main.ts`, dan `index.html`**

  - `src/router/index.ts`: ekspor `createAppRouter(history = createWebHistory(import.meta.env.BASE_URL))` dengan lazy-loaded routes mengimpor dari `@/pages/catalog`, `@/pages/cart`, `@/pages/checkout`, `@/pages/payment`, plus catch-all redirect `{ path: '/:pathMatch(.*)*', redirect: '/' }`. Pasang `beforeEach` guard memeriksa `useCart().isEmpty.value` dan `useCheckoutDraft().isShippingValid.value` (dengan catatan: jangan memblokir jika pengguna baru saja menyelesaikan order dan dialog konfirmasi sedang tampil di route `payment` yang sama).
  - `src/App.vue`: bungkus `<RouterView />` di dalam `<MarketplaceLayout>`.
  - `src/main.ts`: impor `./assets/main.css` sebelum mount app.
  - `index.html`: set `<html lang="id">` dan `<title>TULOS — Koleksi Elektronik</title>`.

- [ ] **Step 4: Jalankan seluruh suite test, type-check, dan production build**

Run:
```bash
npm run test:run && npm run type-check && npm run build
```
Expected: Semua file test PASS, `vue-tsc --build` 0 error, dan `vite build` sukses menghasilkan bundle di `dist/`.

- [ ] **Step 5: Commit**

```bash
git add src/router src/App.vue src/main.ts index.html
git commit -m "feat: wire Vue Router with checkout guards and MarketplaceLayout shell"
```
