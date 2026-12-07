<script setup lang="ts">
import { ArrowLeft } from 'lucide-vue-next'
import { Button, Separator } from '@/components/ui'
import OrderArrivingItems from '@/components/marketplace/OrderArrivingItems.vue'
import OrderSummary from '@/components/marketplace/OrderSummary.vue'
import ContactInfoForm from './components/ContactInfoForm.vue'
import DeliveryMethodToggle from './components/DeliveryMethodToggle.vue'
import ShippingAddressForm from './components/ShippingAddressForm.vue'
import { useCheckoutPage } from './checkout.hook'

const {
  deliveryMethod,
  shipping,
  errors,
  provinces,
  countries,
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
} = useCheckoutPage()
</script>

<template>
  <section class="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
    <!-- Left Column: Delivery & Shipping Form ala media2 -->
    <form class="space-y-8 lg:col-span-7" novalidate @submit.prevent="handleContinueToPayment">
      <div class="space-y-5">
        <button
          type="button"
          class="inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-neutral-500 transition-colors hover:text-neutral-950"
          @click="goBackToCart"
        >
          <ArrowLeft class="h-4 w-4" />
          <span>Kembali ke Keranjang</span>
        </button>

        <h1 class="text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">
          Bagaimana pesanan Anda ingin dikirim?
        </h1>

        <DeliveryMethodToggle
          :model-value="deliveryMethod"
          @update:model-value="setDeliveryMethod"
        />
      </div>

      <ShippingAddressForm
        :shipping="shipping"
        :errors="errors"
        :provinces="provinces"
        :countries="countries"
        @clear-error="clearFieldError"
      />

      <ContactInfoForm
        :shipping="shipping"
        :errors="errors"
        @clear-error="clearFieldError"
      />

      <div class="pt-2">
        <Button type="submit" variant="pill" size="lg" class="w-full sm:w-auto sm:min-w-64">
          Lanjut ke Pembayaran
        </Button>
      </div>
    </form>

    <!-- Right Column: Sticky Summary + Arriving Items ala media2 -->
    <aside class="lg:col-span-5">
      <div class="space-y-6 lg:sticky lg:top-28">
        <OrderSummary
          :subtotal="subtotal"
          :discount-amount="discountAmount"
          :promo-code="activePromoCode"
          :estimated-tax="estimatedTax"
          :total="total"
        />
        <Separator />
        <OrderArrivingItems
          :items="items"
          :arrival-range="
            deliveryMethod === 'cod'
              ? 'Estimasi Tiba 3–5 Hari Kerja (COD)'
              : 'Estimasi Tiba 2–4 Hari Kerja'
          "
        />
      </div>
    </aside>
  </section>
</template>
