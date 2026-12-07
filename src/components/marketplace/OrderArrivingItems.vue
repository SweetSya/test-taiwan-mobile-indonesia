<script setup lang="ts">
import ProductImage from '@/components/marketplace/ProductImage.vue'
import { useCurrency } from '@/composables/useCurrency'
import type { CartItem } from '@/types/cart'

interface Props {
  items: readonly CartItem[]
  arrivalRange?: string
}

const props = withDefaults(defineProps<Props>(), {
  arrivalRange: 'Estimasi Tiba 2–4 Hari Kerja',
})

const { formatIDR } = useCurrency()
</script>

<template>
  <section v-if="props.items.length > 0" class="space-y-4 pt-6">
    <h3 class="text-base font-bold tracking-tight text-neutral-950">
      {{ props.arrivalRange }}
    </h3>

    <ul class="space-y-4">
      <li
        v-for="item in props.items"
        :key="item.product.id"
        class="flex items-start gap-4"
      >
        <div class="w-20 shrink-0">
          <ProductImage
            :image-key="item.product.imageKey"
            :name="item.product.name"
            :category="item.product.category"
            aspect="square"
            class="rounded-xl"
          />
        </div>

        <div class="min-w-0 flex-1 space-y-0.5 text-xs text-neutral-500">
          <p class="truncate text-sm font-semibold text-neutral-950">
            {{ item.product.name }}
          </p>
          <p>Jumlah: {{ item.quantity }}</p>
          <p>Varian: {{ item.product.variant }}</p>
          <p>Warna: {{ item.product.color }}</p>
          <p class="pt-0.5 font-medium text-neutral-900 tabular-nums">
            {{ formatIDR(item.product.price * item.quantity) }}
          </p>
        </div>
      </li>
    </ul>
  </section>
</template>
