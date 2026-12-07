import { computed, ref } from 'vue'
import { TAX_RATE, findPromoCode } from '@/data/regions'
import { useLocalStorage } from '@/composables/useLocalStorage'
import type { CartItem, PromoCodeRule } from '@/types/cart'
import type { Product } from '@/types/product'

const { state: items, reset: resetCartStorage } = useLocalStorage<CartItem[]>('tulos_cart_v1', [])
const { state: wishlistIds } = useLocalStorage<number[]>('tulos_wishlist_v1', [])
const activePromoCode = ref<string | null>(null)

export function useCart() {
  const activePromoRule = computed<PromoCodeRule | undefined>(() => {
    if (!activePromoCode.value) return undefined
    return findPromoCode(activePromoCode.value)
  })

  const totalItems = computed(() =>
    items.value.reduce((acc, item) => acc + Math.max(0, item.quantity), 0),
  )

  const subtotal = computed(() =>
    items.value.reduce((acc, item) => acc + item.product.price * item.quantity, 0),
  )

  const discountAmount = computed(() => {
    const rule = activePromoRule.value
    if (!rule || subtotal.value <= 0) return 0
    return Math.round(subtotal.value * rule.discountRate)
  })

  const estimatedTax = computed(() => {
    const taxable = Math.max(0, subtotal.value - discountAmount.value)
    return Math.round(taxable * TAX_RATE)
  })

  const total = computed(() =>
    Math.max(0, subtotal.value - discountAmount.value + estimatedTax.value),
  )

  const isEmpty = computed(() => items.value.length === 0)

  function addToCart(product: Product, quantity = 1): void {
    const qty = Math.floor(quantity)
    if (qty <= 0 || product.stock <= 0) return

    const existing = items.value.find((item) => item.product.id === product.id)
    if (existing) {
      existing.quantity = Math.min(product.stock, existing.quantity + qty)
      return
    }

    items.value.push({
      product: { ...product },
      quantity: Math.min(product.stock, qty),
    })
  }

  function removeFromCart(productId: number): void {
    items.value = items.value.filter((item) => item.product.id !== productId)
    if (items.value.length === 0) {
      activePromoCode.value = null
    }
  }

  function updateQuantity(productId: number, delta: number): void {
    const target = items.value.find((item) => item.product.id === productId)
    if (!target) return

    const nextQty = target.quantity + delta
    if (nextQty <= 0) {
      removeFromCart(productId)
      return
    }

    target.quantity = Math.min(target.product.stock, nextQty)
  }

  function toggleWishlist(productId: number): boolean {
    const exists = wishlistIds.value.includes(productId)
    if (exists) {
      wishlistIds.value = wishlistIds.value.filter((id) => id !== productId)
      return false
    }
    wishlistIds.value = [...wishlistIds.value, productId]
    return true
  }

  function isWishlisted(productId: number): boolean {
    return wishlistIds.value.includes(productId)
  }

  function applyPromoCode(code: string): { ok: boolean; message: string } {
    const rule = findPromoCode(code)
    if (!rule) {
      return {
        ok: false,
        message: 'Kode promo tidak valid. Coba HEMAT25 atau TULOS10.',
      }
    }
    activePromoCode.value = rule.code
    return {
      ok: true,
      message: `${rule.label} (${rule.code}) berhasil diterapkan.`,
    }
  }

  function clearPromoCode(): void {
    activePromoCode.value = null
  }

  function clearCart(): void {
    resetCartStorage()
    activePromoCode.value = null
  }

  return {
    items,
    wishlistIds,
    activePromoCode,
    activePromoRule,
    totalItems,
    subtotal,
    discountAmount,
    estimatedTax,
    total,
    isEmpty,
    addToCart,
    removeFromCart,
    updateQuantity,
    toggleWishlist,
    isWishlisted,
    applyPromoCode,
    clearPromoCode,
    clearCart,
  }
}
