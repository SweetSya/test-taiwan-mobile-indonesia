import { ref } from 'vue'
import { LOCAL_PRODUCTS } from '@/data/products'
import type { Product } from '@/types/product'

const products = ref<Product[]>([])
const isLoading = ref(false)
const error = ref<string | null>(null)
const hasLoaded = ref(false)

export interface LoadProductsOptions {
  delayMs?: number
  simulateError?: boolean
  force?: boolean
}

export function useProducts() {
  async function loadProducts(options: LoadProductsOptions = {}): Promise<void> {
    const { delayMs = 450, simulateError = false, force = false } = options

    if (hasLoaded.value && !force && !simulateError) {
      return
    }

    isLoading.value = true
    error.value = null

    try {
      if (delayMs > 0) {
        await new Promise((resolve) => setTimeout(resolve, delayMs))
      }

      if (simulateError) {
        throw new Error('Gagal memuat katalog produk. Silakan coba lagi.')
      }

      products.value = LOCAL_PRODUCTS.map((item) => ({ ...item }))
      hasLoaded.value = true
    } catch (err) {
      products.value = []
      hasLoaded.value = false
      error.value =
        err instanceof Error ? err.message : 'Gagal memuat katalog produk. Silakan coba lagi.'
    } finally {
      isLoading.value = false
    }
  }

  async function retry(): Promise<void> {
    await loadProducts({ force: true })
  }

  function resetProductsCache(): void {
    products.value = []
    isLoading.value = false
    error.value = null
    hasLoaded.value = false
  }

  return {
    products,
    isLoading,
    error,
    loadProducts,
    retry,
    resetProductsCache,
  }
}
