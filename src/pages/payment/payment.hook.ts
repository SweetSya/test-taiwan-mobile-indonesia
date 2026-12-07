import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import { COUNTRIES } from '@/data/regions'
import { useCart } from '@/composables/useCart'
import { useCheckoutDraft } from '@/composables/useCheckoutDraft'
import type { CartItem } from '@/types/cart'
import type { OrderConfirmation, PaymentMethod } from '@/types/checkout'

export function usePaymentPage() {
  const router = useRouter()
  const {
    items,
    subtotal,
    discountAmount,
    activePromoCode,
    estimatedTax,
    total,
    applyPromoCode,
    clearPromoCode,
  } = useCart()
  const { deliveryMethod, payment, isSubmitting, submitError, validatePayment, submitOrder } =
    useCheckoutDraft()

  const errors = ref<Record<string, string>>({})
  const promoInput = ref(activePromoCode.value ?? '')
  const promoFeedback = ref<{ ok: boolean; message: string } | null>(null)
  const orderConfirmation = ref<OrderConfirmation | null>(null)

  // Snapshot agar kolom Ringkasan tetap terbaca rapi saat dialog konfirmasi terbuka
  const completedSnapshot = ref<{
    items: CartItem[]
    subtotal: number
    discountAmount: number
    promoCode: string | null
    estimatedTax: number
    total: number
  } | null>(null)

  const summaryItems = computed(() => completedSnapshot.value?.items ?? items.value)
  const summarySubtotal = computed(() => completedSnapshot.value?.subtotal ?? subtotal.value)
  const summaryDiscount = computed(
    () => completedSnapshot.value?.discountAmount ?? discountAmount.value,
  )
  const summaryPromoCode = computed(
    () => completedSnapshot.value?.promoCode ?? activePromoCode.value,
  )
  const summaryTax = computed(() => completedSnapshot.value?.estimatedTax ?? estimatedTax.value)
  const summaryTotal = computed(() => completedSnapshot.value?.total ?? total.value)

  function clearFieldError(field: string): void {
    if (errors.value[field]) {
      const next = { ...errors.value }
      delete next[field]
      errors.value = next
    }
  }

  function setPaymentMethod(method: PaymentMethod): void {
    payment.value.method = method
    clearFieldError('cardNumber')
    clearFieldError('expiry')
    clearFieldError('cvv')
  }

  function handleApplyPromo(): void {
    const result = applyPromoCode(promoInput.value)
    promoFeedback.value = result
    if (result.ok) {
      toast.success(result.message)
    } else {
      toast.error(result.message)
    }
  }

  function handleRemovePromo(): void {
    clearPromoCode()
    promoInput.value = ''
    promoFeedback.value = null
    toast.info('Kode promo dihapus.')
  }

  async function handleSubmitPayment(): Promise<void> {
    if (isSubmitting.value) return

    const validationErrors = validatePayment()
    errors.value = validationErrors
    if (Object.keys(validationErrors).length > 0) {
      return
    }

    const snapshot = {
      items: items.value.map((item) => ({
        product: { ...item.product },
        quantity: item.quantity,
      })),
      subtotal: subtotal.value,
      discountAmount: discountAmount.value,
      promoCode: activePromoCode.value,
      estimatedTax: estimatedTax.value,
      total: total.value,
    }

    const result = await submitOrder({ delayMs: 800 })
    if (!result) {
      if (submitError.value) {
        toast.error(submitError.value)
      }
      return
    }

    completedSnapshot.value = snapshot
    orderConfirmation.value = result
    toast.success(`Pesanan ${result.orderNumber} berhasil dikonfirmasi!`)
  }

  function handleFinishOrder(): void {
    orderConfirmation.value = null
    completedSnapshot.value = null
    void router.push({ name: 'catalog' })
  }

  function goBackToCheckout(): void {
    void router.push({ name: 'checkout' })
  }

  return {
    deliveryMethod,
    payment,
    errors,
    promoInput,
    promoFeedback,
    countries: COUNTRIES,
    activePromoCode,
    summaryItems,
    summarySubtotal,
    summaryDiscount,
    summaryPromoCode,
    summaryTax,
    summaryTotal,
    isSubmitting,
    submitError,
    orderConfirmation,
    clearFieldError,
    setPaymentMethod,
    handleApplyPromo,
    handleRemovePromo,
    handleSubmitPayment,
    handleFinishOrder,
    goBackToCheckout,
  }
}
