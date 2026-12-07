<script setup lang="ts">
import { HelpCircle } from 'lucide-vue-next'
import { Separator, Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui'
import { useCurrency } from '@/composables/useCurrency'

interface Props {
  subtotal: number
  discountAmount: number
  promoCode?: string | null
  estimatedTax: number
  total: number
}

const props = withDefaults(defineProps<Props>(), {
  promoCode: null,
})

const { formatIDR } = useCurrency()
</script>

<template>
  <section class="w-full space-y-5">
    <h2 class="text-2xl font-bold tracking-tight text-neutral-950">Ringkasan</h2>

    <div class="space-y-3.5 text-sm">
      <div class="flex items-center justify-between gap-4">
        <div class="flex items-center gap-1.5 text-neutral-700">
          <span>Subtotal</span>
          <Tooltip>
            <TooltipTrigger>
              <button
                type="button"
                aria-label="Informasi subtotal"
                class="inline-flex cursor-pointer text-neutral-400 hover:text-neutral-700"
              >
                <HelpCircle class="h-4 w-4" />
              </button>
            </TooltipTrigger>
            <TooltipContent>
              Total harga seluruh produk di keranjang sebelum diskon dan pajak.
            </TooltipContent>
          </Tooltip>
        </div>
        <span class="font-medium text-neutral-950 tabular-nums">
          {{ formatIDR(props.subtotal) }}
        </span>
      </div>

      <div class="flex items-center justify-between gap-4">
        <span class="text-neutral-700">Estimasi Pengiriman</span>
        <span class="font-medium text-neutral-950">Gratis</span>
      </div>

      <div v-if="props.discountAmount > 0" class="flex items-center justify-between gap-4">
        <span class="text-neutral-700">
          Diskon
          <span v-if="props.promoCode" class="font-semibold text-neutral-950">
            ({{ props.promoCode }})
          </span>
        </span>
        <span class="font-medium text-emerald-700 tabular-nums">
          -{{ formatIDR(props.discountAmount) }}
        </span>
      </div>

      <div class="flex items-center justify-between gap-4">
        <div class="flex items-center gap-1.5 text-neutral-700">
          <span>Estimasi Pajak (PPN 11%)</span>
          <Tooltip>
            <TooltipTrigger>
              <button
                type="button"
                aria-label="Informasi pajak"
                class="inline-flex cursor-pointer text-neutral-400 hover:text-neutral-700"
              >
                <HelpCircle class="h-4 w-4" />
              </button>
            </TooltipTrigger>
            <TooltipContent>
              Estimasi PPN 11% dihitung dari subtotal setelah dikurangi promo.
            </TooltipContent>
          </Tooltip>
        </div>
        <span class="font-medium text-neutral-950 tabular-nums">
          {{ formatIDR(props.estimatedTax) }}
        </span>
      </div>
    </div>

    <Separator />

    <div class="flex items-center justify-between text-base font-bold text-neutral-950">
      <span>Total</span>
      <span class="text-xl tabular-nums">{{ formatIDR(props.total) }}</span>
    </div>

    <div v-if="$slots.actions" class="space-y-3 pt-2">
      <slot name="actions" />
    </div>
  </section>
</template>
