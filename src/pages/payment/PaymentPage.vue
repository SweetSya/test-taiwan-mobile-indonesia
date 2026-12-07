<script setup lang="ts">
import { ArrowLeft, HelpCircle, Loader2 } from 'lucide-vue-next'
import {
  Button,
  Checkbox,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Separator,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui'
import OrderArrivingItems from '@/components/marketplace/OrderArrivingItems.vue'
import OrderSummary from '@/components/marketplace/OrderSummary.vue'
import CreditCardForm from './components/CreditCardForm.vue'
import OrderSuccessDialog from './components/OrderSuccessDialog.vue'
import PaymentMethodToggle from './components/PaymentMethodToggle.vue'
import PromoCodeField from './components/PromoCodeField.vue'
import { usePaymentPage } from './payment.hook'

const {
  deliveryMethod,
  payment,
  errors,
  promoInput,
  promoFeedback,
  countries,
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
} = usePaymentPage()
</script>

<template>
  <section class="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
    <!-- Left Column: Payment Form ala media3 -->
    <form class="space-y-7 lg:col-span-7" novalidate @submit.prevent="handleSubmitPayment">
      <div class="space-y-3">
        <button
          type="button"
          class="inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-neutral-500 transition-colors hover:text-neutral-950"
          @click="goBackToCheckout"
        >
          <ArrowLeft class="h-4 w-4" />
          <span>Kembali ke Pengiriman</span>
        </button>

        <h1 class="text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">Pembayaran</h1>
      </div>

      <!-- Billing Country & Promo Code -->
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div class="space-y-2">
          <div class="flex items-center gap-1.5 text-sm font-medium text-neutral-500">
            <label for="billingCountry">Negara / Wilayah Tagihan</label>
            <Tooltip>
              <TooltipTrigger>
                <button
                  type="button"
                  aria-label="Informasi negara tagihan"
                  class="inline-flex cursor-pointer text-neutral-400 hover:text-neutral-700"
                >
                  <HelpCircle class="h-4 w-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent>Negara penerbit metode pembayaran Anda.</TooltipContent>
            </Tooltip>
          </div>
          <Select
            :model-value="payment.billingCountry"
            @update:model-value="
              (val) => {
                payment.billingCountry = val
                clearFieldError('billingCountry')
              }
            "
          >
            <SelectTrigger
              id="billingCountry"
              aria-label="Negara Tagihan"
              :invalid="Boolean(errors.billingCountry)"
            >
              <SelectValue placeholder="Pilih Negara" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="country in countries" :key="country" :value="country">
                {{ country }}
              </SelectItem>
            </SelectContent>
          </Select>
          <p v-if="errors.billingCountry" role="alert" class="px-3 text-xs text-red-600">
            {{ errors.billingCountry }}
          </p>
        </div>

        <PromoCodeField
          :model-value="promoInput"
          :active-promo-code="activePromoCode"
          :feedback="promoFeedback"
          @update:model-value="promoInput = $event"
          @apply="handleApplyPromo"
          @remove="handleRemovePromo"
        />
      </div>

      <!-- Payment Method Toggle -->
      <PaymentMethodToggle
        :model-value="payment.method"
        @update:model-value="setPaymentMethod"
      />

      <!-- Credit Card or Transfer Instructions -->
      <CreditCardForm
        v-if="payment.method === 'card'"
        :payment="payment"
        :errors="errors"
        @clear-error="clearFieldError"
      />

      <div
        v-else
        class="rounded-2xl border border-neutral-200 bg-neutral-50 p-5 text-sm text-neutral-600"
      >
        <p class="font-semibold text-neutral-950">Virtual Account & E-Wallet (QRIS / GoPay / OVO)</p>
        <p class="mt-1 leading-relaxed">
          Nomor Virtual Account dan kode QRIS akan dibuat otomatis setelah Anda menekan tombol
          <strong>Bayar Sekarang</strong>.
        </p>
      </div>

      <!-- Consent Checkbox ala media3 -->
      <div class="space-y-1.5">
        <div class="flex items-start gap-3">
          <Checkbox
            id="privacy-consent"
            :model-value="payment.consentAccepted"
            class="mt-0.5"
            @update:model-value="
              (checked) => {
                payment.consentAccepted = checked
                clearFieldError('consentAccepted')
              }
            "
          />
          <label for="privacy-consent" class="cursor-pointer text-xs leading-relaxed text-neutral-500">
            Saya telah membaca dan menyetujui pemrosesan data pesanan sesuai
            <span class="underline">Kebijakan Privasi</span> dan
            <span class="underline">Kebijakan Cookie</span> TULOS Electronics.
          </label>
        </div>
        <p v-if="errors.consentAccepted" role="alert" class="px-8 text-xs text-red-600">
          {{ errors.consentAccepted }}
        </p>
      </div>

      <!-- Server / Submit Error Banner -->
      <div
        v-if="submitError"
        role="alert"
        class="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
      >
        {{ submitError }}
      </div>

      <!-- Submit CTA with loading state (fixes 問題12) -->
      <div class="pt-2">
        <Button
          type="submit"
          variant="pill"
          size="lg"
          class="w-full sm:w-auto sm:min-w-64"
          :disabled="isSubmitting"
        >
          <Loader2 v-if="isSubmitting" class="h-4 w-4 animate-spin" />
          <span>{{ isSubmitting ? 'Memproses Pembayaran...' : 'Bayar Sekarang' }}</span>
        </Button>
      </div>
    </form>

    <!-- Right Column: Sticky Summary + Arriving Items ala media3 -->
    <aside class="lg:col-span-5">
      <div class="space-y-6 lg:sticky lg:top-28">
        <OrderSummary
          :subtotal="summarySubtotal"
          :discount-amount="summaryDiscount"
          :promo-code="summaryPromoCode"
          :estimated-tax="summaryTax"
          :total="summaryTotal"
        />
        <Separator />
        <OrderArrivingItems
          :items="summaryItems"
          :arrival-range="
            deliveryMethod === 'cod'
              ? 'Estimasi Tiba 3–5 Hari Kerja (COD)'
              : 'Estimasi Tiba 2–4 Hari Kerja'
          "
        />
      </div>
    </aside>

    <!-- Confirmation Dialog -->
    <OrderSuccessDialog :confirmation="orderConfirmation" @finish="handleFinishOrder" />
  </section>
</template>
