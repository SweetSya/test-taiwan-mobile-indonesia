import type { Product } from './product'

export interface CartItem {
  product: Product
  quantity: number
}

export interface PromoCodeRule {
  code: string
  discountRate: number
  label: string
}
