import { useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import { useCart } from '@/composables/useCart'
import type { CartItem } from '@/types/cart'

export function useCartPage() {
  const router = useRouter()
  const {
    items,
    isEmpty,
    subtotal,
    discountAmount,
    activePromoCode,
    estimatedTax,
    total,
    updateQuantity,
    removeFromCart,
    toggleWishlist,
    isWishlisted,
  } = useCart()

  function handleIncrement(item: CartItem): void {
    if (item.quantity >= item.product.stock) {
      toast.info(`Stok maksimum ${item.product.name} (${item.product.stock} unit) tercapai.`)
      return
    }
    updateQuantity(item.product.id, 1)
  }

  function handleDecrement(item: CartItem): void {
    const willRemove = item.quantity <= 1
    updateQuantity(item.product.id, -1)
    if (willRemove) {
      toast.info(`${item.product.name} dihapus dari keranjang.`)
    }
  }

  function handleRemove(item: CartItem): void {
    removeFromCart(item.product.id)
    toast.info(`${item.product.name} dihapus dari keranjang.`)
  }

  function handleToggleWishlist(item: CartItem): void {
    const added = toggleWishlist(item.product.id)
    toast.success(
      added
        ? `${item.product.name} disimpan ke favorit.`
        : `${item.product.name} dihapus dari favorit.`,
    )
  }

  function goToCheckout(): void {
    if (isEmpty.value) return
    void router.push({ name: 'checkout' })
  }

  function goToCatalog(): void {
    void router.push({ name: 'catalog' })
  }

  return {
    items,
    isEmpty,
    subtotal,
    discountAmount,
    activePromoCode,
    estimatedTax,
    total,
    handleIncrement,
    handleDecrement,
    handleRemove,
    handleToggleWishlist,
    isWishlisted,
    goToCheckout,
    goToCatalog,
  }
}
