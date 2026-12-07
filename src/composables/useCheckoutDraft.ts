import { computed, ref } from 'vue'
import { useCart } from '@/composables/useCart'
import { useLocalStorage } from '@/composables/useLocalStorage'
import type {
  DeliveryMethod,
  OrderConfirmation,
  PaymentFormState,
  ShippingAddress,
} from '@/types/checkout'

const DEFAULT_SHIPPING: ShippingAddress = {
  firstName: '',
  lastName: '',
  address1: '',
  address2: '',
  postalCode: '',
  city: '',
  province: '',
  country: 'Indonesia',
  email: '',
  phone: '',
}

function createDefaultPayment(): PaymentFormState {
  return {
    billingCountry: 'Indonesia',
    method: 'card',
    cardNumber: '',
    expiry: '',
    cvv: '',
    consentAccepted: false,
  }
}

const deliveryMethod = ref<DeliveryMethod>('delivery')
const { state: shipping, reset: resetShippingStorage } = useLocalStorage<ShippingAddress>(
  'tulos_shipping_draft_v1',
  DEFAULT_SHIPPING,
)
// Data pembayaran sensitif hanya hidup di memori, tidak pernah ditulis ke localStorage
const payment = ref<PaymentFormState>(createDefaultPayment())
const isSubmitting = ref(false)
const submitError = ref<string | null>(null)

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const EXPIRY_PATTERN = /^(0[1-9]|1[0-2])\/\d{2}$/

export interface SubmitOrderOptions {
  delayMs?: number
  simulateError?: boolean
}

function validateShippingAddress(addr: ShippingAddress): Record<string, string> {
  const errors: Record<string, string> = {}

  if (!addr.firstName.trim()) errors.firstName = 'Nama depan wajib diisi.'
  if (!addr.lastName.trim()) errors.lastName = 'Nama belakang wajib diisi.'
  if (!addr.address1.trim()) errors.address1 = 'Alamat utama wajib diisi.'
  if (!addr.postalCode.trim()) errors.postalCode = 'Kode pos wajib diisi.'
  if (!addr.city.trim()) errors.city = 'Kota wajib diisi.'
  if (!addr.province.trim()) errors.province = 'Provinsi wajib dipilih.'
  if (!addr.country.trim()) errors.country = 'Negara wajib dipilih.'
  if (!addr.email.trim()) {
    errors.email = 'Email wajib diisi.'
  } else if (!EMAIL_PATTERN.test(addr.email.trim())) {
    errors.email = 'Format email tidak valid.'
  }
  if (!addr.phone.trim()) {
    errors.phone = 'Nomor telepon wajib diisi.'
  } else if (addr.phone.replace(/\D/g, '').length < 8) {
    errors.phone = 'Nomor telepon minimal 8 digit.'
  }

  return errors
}

function validatePaymentForm(form: PaymentFormState): Record<string, string> {
  const errors: Record<string, string> = {}

  if (!form.billingCountry.trim()) {
    errors.billingCountry = 'Negara tagihan wajib dipilih.'
  }

  if (form.method === 'card') {
    const digits = form.cardNumber.replace(/\D/g, '')
    if (digits.length !== 16) {
      errors.cardNumber = 'Nomor kartu harus terdiri dari 16 digit.'
    }
    if (!EXPIRY_PATTERN.test(form.expiry.trim())) {
      errors.expiry = 'Gunakan format MM/YY (contoh 12/28).'
    }
    const cvvDigits = form.cvv.replace(/\D/g, '')
    if (cvvDigits.length < 3 || cvvDigits.length > 4) {
      errors.cvv = 'CVV harus 3–4 digit.'
    }
  }

  if (!form.consentAccepted) {
    errors.consentAccepted = 'Anda harus menyetujui pernyataan privasi sebelum membayar.'
  }

  return errors
}

export function useCheckoutDraft() {
  const isShippingValid = computed(
    () => Object.keys(validateShippingAddress(shipping.value)).length === 0,
  )

  function validateShipping(): Record<string, string> {
    return validateShippingAddress(shipping.value)
  }

  function validatePayment(): Record<string, string> {
    return validatePaymentForm(payment.value)
  }

  async function submitOrder(
    options: SubmitOrderOptions = {},
  ): Promise<OrderConfirmation | null> {
    if (isSubmitting.value) return null

    const cart = useCart()
    if (cart.isEmpty.value) {
      submitError.value = 'Keranjang belanja kosong.'
      return null
    }

    const { delayMs = 800, simulateError = false } = options
    isSubmitting.value = true
    submitError.value = null

    try {
      if (delayMs > 0) {
        await new Promise((resolve) => setTimeout(resolve, delayMs))
      }

      if (simulateError) {
        throw new Error('Pembayaran gagal diproses. Silakan periksa data Anda dan coba lagi.')
      }

      const confirmation: OrderConfirmation = {
        orderNumber: `TLS-${String(Date.now()).slice(-6)}`,
        totalPaid: cart.total.value,
        deliveryMethod: deliveryMethod.value,
        paymentMethod: payment.value.method,
        estimatedArrival:
          deliveryMethod.value === 'cod'
            ? 'Estimasi Tiba 3–5 Hari Kerja (COD)'
            : 'Estimasi Tiba 2–4 Hari Kerja',
        itemCount: cart.totalItems.value,
      }

      cart.clearCart()
      payment.value = createDefaultPayment()

      return confirmation
    } catch (err) {
      submitError.value =
        err instanceof Error ? err.message : 'Terjadi kesalahan saat memproses pembayaran.'
      return null
    } finally {
      isSubmitting.value = false
    }
  }

  function resetDraft(): void {
    deliveryMethod.value = 'delivery'
    resetShippingStorage()
    payment.value = createDefaultPayment()
    isSubmitting.value = false
    submitError.value = null
  }

  return {
    deliveryMethod,
    shipping,
    payment,
    isSubmitting,
    submitError,
    isShippingValid,
    validateShipping,
    validatePayment,
    submitOrder,
    resetDraft,
  }
}
