<script setup lang="ts">
import { Lock } from 'lucide-vue-next'
import { Input } from '@/components/ui'
import type { PaymentFormState } from '@/types/checkout'

interface Props {
  payment: PaymentFormState
  errors: Record<string, string>
}

const props = defineProps<Props>()

const emit = defineEmits<{
  clearError: [field: string]
}>()

function formatCardNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 16)
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ')
}

function formatExpiry(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 4)
  if (digits.length <= 2) return digits
  return `${digits.slice(0, 2)}/${digits.slice(2)}`
}

function onCardNumberInput(value: string): void {
  props.payment.cardNumber = formatCardNumber(value)
  emit('clearError', 'cardNumber')
}

function onExpiryInput(value: string): void {
  props.payment.expiry = formatExpiry(value)
  emit('clearError', 'expiry')
}

function onCvvInput(value: string): void {
  props.payment.cvv = value.replace(/\D/g, '').slice(0, 4)
  emit('clearError', 'cvv')
}
</script>

<template>
  <div data-testid="credit-card-form" class="space-y-4">
    <div class="space-y-1.5">
      <label for="cardNumber" class="block text-sm font-medium text-neutral-500">
        Nomor Kartu
      </label>
      <Input
        id="cardNumber"
        :model-value="props.payment.cardNumber"
        placeholder="0000 0000 0000 0000"
        autocomplete="cc-number"
        :maxlength="19"
        :invalid="Boolean(props.errors.cardNumber)"
        @update:model-value="onCardNumberInput"
      >
        <template #suffix>
          <Lock class="h-4 w-4 text-neutral-500" />
        </template>
      </Input>
      <p v-if="props.errors.cardNumber" role="alert" class="px-3 text-xs text-red-600">
        {{ props.errors.cardNumber }}
      </p>
    </div>

    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div class="space-y-1.5">
        <label for="cardExpiry" class="block text-sm font-medium text-neutral-500">
          Tanggal Kedaluwarsa
        </label>
        <Input
          id="cardExpiry"
          :model-value="props.payment.expiry"
          placeholder="MM/YY"
          autocomplete="cc-exp"
          :maxlength="5"
          :invalid="Boolean(props.errors.expiry)"
          @update:model-value="onExpiryInput"
        />
        <p v-if="props.errors.expiry" role="alert" class="px-3 text-xs text-red-600">
          {{ props.errors.expiry }}
        </p>
      </div>

      <div class="space-y-1.5">
        <label for="cardCvv" class="block text-sm font-medium text-neutral-500">CVV</label>
        <Input
          id="cardCvv"
          type="password"
          :model-value="props.payment.cvv"
          placeholder="XXX"
          autocomplete="cc-csc"
          :maxlength="4"
          :invalid="Boolean(props.errors.cvv)"
          @update:model-value="onCvvInput"
        />
        <p v-if="props.errors.cvv" role="alert" class="px-3 text-xs text-red-600">
          {{ props.errors.cvv }}
        </p>
      </div>
    </div>
  </div>
</template>
