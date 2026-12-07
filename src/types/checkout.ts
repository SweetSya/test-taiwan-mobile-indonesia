export type DeliveryMethod = 'delivery' | 'cod'
export type PaymentMethod = 'card' | 'transfer'

export interface ShippingAddress {
  firstName: string
  lastName: string
  address1: string
  address2: string
  postalCode: string
  city: string
  province: string
  country: string
  email: string
  phone: string
}

export interface PaymentFormState {
  billingCountry: string
  method: PaymentMethod
  cardNumber: string
  expiry: string
  cvv: string
  consentAccepted: boolean
}

export interface OrderConfirmation {
  orderNumber: string
  totalPaid: number
  deliveryMethod: DeliveryMethod
  paymentMethod: PaymentMethod
  estimatedArrival: string
  itemCount: number
}
