<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { Search, ShoppingBag, X } from 'lucide-vue-next'
import {
  Badge,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  InputDebounce,
} from '@/components/ui'
import { PRODUCT_CATEGORIES } from '@/data/products'
import { useCart } from '@/composables/useCart'
import type { CategoryFilter } from '@/types/product'

const router = useRouter()
const route = useRoute()
const { totalItems } = useCart()

const navCategories = PRODUCT_CATEGORIES.slice(0, 5)
const isSearchOpen = ref(false)
const isLoginDialogOpen = ref(false)
const searchText = ref(typeof route.query.q === 'string' ? route.query.q : '')

const activeCategory = computed<string>(() => {
  if (route.name !== 'catalog') return ''
  return typeof route.query.category === 'string' && route.query.category
    ? route.query.category
    : 'Semua'
})

watch(
  () => route.query.q,
  (nextQuery) => {
    const normalized = typeof nextQuery === 'string' ? nextQuery : ''
    if (normalized !== searchText.value) {
      searchText.value = normalized
    }
  },
)

function selectCategory(category: CategoryFilter): void {
  const nextQuery = { ...route.query }
  if (category === 'Semua') {
    delete nextQuery.category
  } else {
    nextQuery.category = category
  }
  router.push({ name: 'catalog', query: nextQuery })
}

function handleDebouncedSearch(keyword: string): void {
  searchText.value = keyword
  const trimmed = keyword.trim()
  const nextQuery = { ...route.query }
  if (trimmed) {
    nextQuery.q = trimmed
  } else {
    delete nextQuery.q
  }
  router.push({ name: 'catalog', query: nextQuery })
}

function toggleSearchBar(): void {
  isSearchOpen.value = !isSearchOpen.value
}
</script>

<template>
  <header class="sticky top-0 z-40 w-full border-b border-neutral-100 bg-white/95 backdrop-blur-sm">
    <div class="mx-auto grid h-16 max-w-7xl grid-cols-3 items-center px-4 sm:px-6 lg:h-20 lg:px-8">
      <!-- Left Category Nav -->
      <nav aria-label="Kategori utama" class="flex items-center gap-5">
        <button
          v-for="cat in navCategories"
          :key="cat"
          type="button"
          class="hidden cursor-pointer text-sm transition-colors hover:text-neutral-950 md:inline-block"
          :class="
            activeCategory === cat
              ? 'font-semibold text-neutral-950'
              : 'font-normal text-neutral-600'
          "
          @click="selectCategory(cat)"
        >
          {{ cat }}
        </button>
      </nav>

      <!-- Center Brand Wordmark -->
      <div class="flex justify-center">
        <RouterLink
          to="/"
          class="text-xl font-black tracking-[0.22em] text-neutral-950 uppercase transition-opacity hover:opacity-80 sm:text-2xl"
        >
          TULOS
        </RouterLink>
      </div>

      <!-- Right Actions -->
      <div class="flex items-center justify-end gap-2 sm:gap-4">
        <button
          type="button"
          aria-label="Cari produk"
          class="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-neutral-800 transition-colors hover:bg-neutral-100"
          @click="toggleSearchBar"
        >
          <X v-if="isSearchOpen" class="h-5 w-5" />
          <Search v-else class="h-5 w-5" />
        </button>

        <RouterLink
          to="/cart"
          aria-label="Buka keranjang belanja"
          class="relative flex h-10 w-10 items-center justify-center rounded-full text-neutral-800 transition-colors hover:bg-neutral-100"
        >
          <ShoppingBag class="h-5 w-5" />
          <Badge
            v-if="totalItems > 0"
            data-testid="cart-badge"
            class="absolute -top-0.5 -right-0.5 h-5 min-w-5 px-1 text-[11px]"
          >
            {{ totalItems }}
          </Badge>
        </RouterLink>

        <button
          type="button"
          class="hidden cursor-pointer text-sm font-medium text-neutral-800 transition-colors hover:text-neutral-950 sm:inline-block"
          @click="isLoginDialogOpen = true"
        >
          Masuk
        </button>
      </div>
    </div>

    <!-- Expandable Debounced Search Bar -->
    <div v-if="isSearchOpen" class="border-t border-neutral-100 bg-white">
      <div class="mx-auto max-w-2xl px-4 py-3 sm:px-6">
        <InputDebounce
          :model-value="searchText"
          :delay="300"
          placeholder="Cari earphone, smartwatch, keyboard, mouse..."
          aria-label="Cari produk di katalog"
          @update:model-value="handleDebouncedSearch"
        />
      </div>
    </div>

    <!-- Guest Checkout Info Dialog -->
    <Dialog :open="isLoginDialogOpen" @update:open="isLoginDialogOpen = $event">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Belanja Cepat Tanpa Login</DialogTitle>
          <DialogDescription>
            Anda dapat langsung berbelanja dan menyelesaikan pembayaran sebagai tamu. Keranjang
            belanja Anda tersimpan otomatis di perangkat ini.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="pill" @click="isLoginDialogOpen = false">Mengerti</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </header>
</template>
