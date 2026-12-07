<script setup lang="ts">
import { CreditCard, Landmark } from 'lucide-vue-next'
import type { PaymentMethod } from '@/types/checkout'

interface Props {
  modelValue: PaymentMethod
}

const props = defineProps<Props>()

const emit = defineEmits<{
  'update:modelValue': [value: PaymentMethod]
}>()
</script>

<template>
  <div class="space-y-3">
    <p class="text-sm font-medium text-neutral-500">Pilih Metode Pembayaran</p>
    <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <button
        type="button"
        class="flex h-14 w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border text-sm font-semibold transition-all sm:text-base"
        :class="
          props.modelValue === 'card'
            ? 'border-neutral-950 bg-neutral-950 text-white'
            : 'border-neutral-300 bg-white text-neutral-900 hover:border-neutral-950'
        "
        @click="emit('update:modelValue', 'card')"
      >
        <CreditCard class="h-4 w-4" />
        <span>Kartu Kredit</span>
      </button>

      <button
        type="button"
        class="flex h-14 w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border text-sm font-semibold transition-all sm:text-base"
        :class="
          props.modelValue === 'transfer'
            ? 'border-neutral-950 bg-neutral-950 text-white'
            : 'border-neutral-300 bg-white text-neutral-900 hover:border-neutral-950'
        "
        @click="emit('update:modelValue', 'transfer')"
      >
        <Landmark class="h-4 w-4" />
        <span>Transfer / E-Wallet</span>
      </button>
    </div>
  </div>
</template>
