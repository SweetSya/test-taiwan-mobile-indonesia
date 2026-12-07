import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { COUNTRIES, INDONESIA_PROVINCES } from '@/data/regions'
import { useCart } from '@/composables/useCart'
import { useCheckoutDraft } from '@/composables/useCheckoutDraft'
import type { DeliveryMethod } from '@/types/checkout'

export function useCheckoutPage() {
  const router = useRouter()
  const { items, subtotal, discountAmount, activePromoCode, estimatedTax, total } = useCart()
  const { deliveryMethod, shipping, validateShipping } = useCheckoutDraft()

  const errors = ref<Record<string, string>>({})

  function setDeliveryMethod(method: DeliveryMethod): void {
    deliveryMethod.value = method
  }

  function clearFieldError(field: string): void {
    if (errors.value[field]) {
      const next = { ...errors.value }
      delete next[field]
      errors.value = next
    }
  }

  function handleContinueToPayment(): void {
    const validationErrors = validateShipping()
    errors.value = validationErrors
    if (Object.keys(validationErrors).length > 0) {
      return
    }
    void router.push({ name: 'payment' })
  }

  function goBackToCart(): void {
    void router.push({ name: 'cart' })
  }

  return {
    deliveryMethod,
    shipping,
    errors,
    provinces: INDONESIA_PROVINCES,
    countries: COUNTRIES,
    items,
    subtotal,
    discountAmount,
    activePromoCode,
    estimatedTax,
    total,
    setDeliveryMethod,
    clearFieldError,
    handleContinueToPayment,
    goBackToCart,
  }
}
