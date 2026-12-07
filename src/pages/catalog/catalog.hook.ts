import { computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import { PRODUCT_CATEGORIES } from '@/data/products'
import { useCart } from '@/composables/useCart'
import { useProducts } from '@/composables/useProducts'
import type { CategoryFilter, Product, ProductSortOption } from '@/types/product'

const VALID_SORTS: readonly ProductSortOption[] = [
  'featured',
  'price-asc',
  'price-desc',
  'name-asc',
] as const

function isCategoryFilter(value: string): value is CategoryFilter {
  return (PRODUCT_CATEGORIES as readonly string[]).includes(value)
}

function isSortOption(value: string): value is ProductSortOption {
  return (VALID_SORTS as readonly string[]).includes(value)
}

export function useCatalogPage() {
  const route = useRoute()
  const router = useRouter()
  const { products, isLoading, error, loadProducts, retry } = useProducts()
  const { addToCart } = useCart()

  onMounted(() => {
    void loadProducts()
  })

  const selectedCategory = computed<CategoryFilter>(() => {
    const raw = typeof route.query.category === 'string' ? route.query.category : ''
    return isCategoryFilter(raw) ? raw : 'Semua'
  })

  const searchQuery = computed<string>(() =>
    typeof route.query.q === 'string' ? route.query.q : '',
  )

  const sortOption = computed<ProductSortOption>(() => {
    const raw = typeof route.query.sort === 'string' ? route.query.sort : ''
    return isSortOption(raw) ? raw : 'featured'
  })

  const filteredProducts = computed<Product[]>(() => {
    const keyword = searchQuery.value.trim().toLowerCase()
    const list = products.value.filter((product) => {
      const matchesCategory =
        selectedCategory.value === 'Semua' || product.category === selectedCategory.value
      if (!matchesCategory) return false
      if (!keyword) return true
      return (
        product.name.toLowerCase().includes(keyword) ||
        product.shortDescription.toLowerCase().includes(keyword) ||
        product.variant.toLowerCase().includes(keyword) ||
        product.category.toLowerCase().includes(keyword)
      )
    })

    const sorted = [...list]
    switch (sortOption.value) {
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price)
        break
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price)
        break
      case 'name-asc':
        sorted.sort((a, b) => a.name.localeCompare(b.name, 'id-ID'))
        break
      default:
        break
    }

    return sorted
  })

  const hasActiveFilters = computed(
    () =>
      selectedCategory.value !== 'Semua' ||
      searchQuery.value.trim().length > 0 ||
      sortOption.value !== 'featured',
  )

  function updateQuery(patch: Record<string, string | undefined>): void {
    const nextQuery: Record<string, string> = {}
    for (const [key, val] of Object.entries(route.query)) {
      if (typeof val === 'string' && val.length > 0) {
        nextQuery[key] = val
      }
    }
    for (const [key, val] of Object.entries(patch)) {
      if (!val) {
        delete nextQuery[key]
      } else {
        nextQuery[key] = val
      }
    }
    void router.replace({ name: 'catalog', query: nextQuery })
  }

  function setCategory(category: CategoryFilter): void {
    updateQuery({ category: category === 'Semua' ? undefined : category })
  }

  function setSearchQuery(keyword: string): void {
    updateQuery({ q: keyword.trim() || undefined })
  }

  function setSortOption(option: ProductSortOption): void {
    updateQuery({ sort: option === 'featured' ? undefined : option })
  }

  function resetFilters(): void {
    void router.replace({ name: 'catalog', query: {} })
  }

  function handleAddToCart(product: Product): void {
    addToCart(product, 1)
    toast.success(`${product.name} ditambahkan ke keranjang`)
  }

  return {
    products,
    filteredProducts,
    isLoading,
    error,
    categories: PRODUCT_CATEGORIES,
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
  }
}
