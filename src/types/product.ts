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
  price: number
  variant: string
  color: string
  imageKey: string
  stock: number
}
