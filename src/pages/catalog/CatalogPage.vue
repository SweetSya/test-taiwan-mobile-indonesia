<script setup lang="ts">
import { AlertCircle, SearchX } from 'lucide-vue-next'
import { Button, InputDebounce } from '@/components/ui'
import CategoryPills from './components/CategoryPills.vue'
import FilterSortPopover from './components/FilterSortPopover.vue'
import ProductGrid from './components/ProductGrid.vue'
import ProductSkeletonGrid from './components/ProductSkeletonGrid.vue'
import { useCatalogPage } from './catalog.hook'

const {
  filteredProducts,
  isLoading,
  error,
  categories,
  selectedCategory,
  searchQuery,
  sortOption,
  hasActiveFilters,
  setCategory,
  setSearchQuery,
  setSortOption,
  resetFilters,
  handleAddToCart,
  retry,
} = useCatalogPage()
</script>

<template>
  <section class="space-y-10">
    <!-- Hero Heading ala media0 -->
    <div class="mx-auto max-w-2xl space-y-3 text-center">
      <h1 class="text-3xl font-extrabold tracking-tight text-neutral-950 uppercase sm:text-5xl">
        Koleksi Elektronik
      </h1>
      <p class="text-sm leading-relaxed text-neutral-500 sm:text-base">
        Temukan perangkat elektronik minimalis untuk menunjang produktivitas dan gaya hidup harian
        Anda.
      </p>
    </div>

    <!-- Filter Pills + Sort + Inline Debounced Search -->
    <div class="space-y-5">
      <div class="flex flex-wrap items-center justify-center gap-3">
        <CategoryPills
          :categories="categories"
          :selected="selectedCategory"
          @select="setCategory"
        />
        <FilterSortPopover :model-value="sortOption" @update:model-value="setSortOption" />
      </div>

      <div class="mx-auto max-w-md">
        <InputDebounce
          :model-value="searchQuery"
          :delay="300"
          placeholder="Cari produk elektronik..."
          aria-label="Cari produk elektronik"
          @update:model-value="setSearchQuery"
        />
      </div>
    </div>

    <!-- Loading Skeleton -->
    <ProductSkeletonGrid v-if="isLoading" />

    <!-- Error State + Retry (fixes 問題7 & 問題15) -->
    <div
      v-else-if="error"
      role="alert"
      class="mx-auto flex max-w-md flex-col items-center space-y-4 rounded-3xl border border-neutral-200 bg-neutral-50 p-8 text-center"
    >
      <AlertCircle class="h-10 w-10 text-red-600" />
      <div class="space-y-1">
        <h2 class="text-base font-bold text-neutral-950">Gagal Memuat Katalog</h2>
        <p class="text-sm text-neutral-500">{{ error }}</p>
      </div>
      <Button variant="pill" @click="retry">Coba Lagi</Button>
    </div>

    <!-- Empty Filter / Search State -->
    <div
      v-else-if="filteredProducts.length === 0"
      class="mx-auto flex max-w-md flex-col items-center space-y-4 rounded-3xl border border-neutral-200 bg-neutral-50 p-10 text-center"
    >
      <SearchX class="h-10 w-10 text-neutral-400" />
      <div class="space-y-1">
        <h2 class="text-base font-bold text-neutral-950">Produk tidak ditemukan</h2>
        <p class="text-sm text-neutral-500">
          Tidak ada produk yang cocok dengan pencarian atau kategori yang dipilih.
        </p>
      </div>
      <Button v-if="hasActiveFilters" variant="pill" @click="resetFilters">Reset Filter</Button>
    </div>

    <!-- Product Grid -->
    <ProductGrid v-else :products="filteredProducts" @add-to-cart="handleAddToCart" />
  </section>
</template>
