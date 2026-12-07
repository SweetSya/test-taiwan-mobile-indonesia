<script setup lang="ts">
import { Heart, Minus, Plus, Trash2 } from 'lucide-vue-next'
import ProductImage from '@/components/marketplace/ProductImage.vue'
import { useCurrency } from '@/composables/useCurrency'
import type { CartItem } from '@/types/cart'

interface Props {
  item: CartItem
  wishlisted: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  increment: [item: CartItem]
  decrement: [item: CartItem]
  remove: [item: CartItem]
  toggleWishlist: [item: CartItem]
}>()

const { formatIDR } = useCurrency()
</script>

<template>
  <article
    data-testid="cart-item-row"
    class="flex flex-col gap-4 border-b border-neutral-200 py-6 first:pt-0 sm:flex-row sm:items-stretch sm:gap-6"
  >
    <div class="w-28 shrink-0 sm:w-32">
      <ProductImage
        :image-key="props.item.product.imageKey"
        :name="props.item.product.name"
        :category="props.item.product.category"
        aspect="square"
      />
    </div>

    <div class="flex flex-1 flex-col justify-between gap-4">
      <div class="flex items-start justify-between gap-4">
        <div class="space-y-1">
          <h3 class="text-base font-bold text-neutral-950 sm:text-lg">
            {{ props.item.product.name }}
          </h3>
          <p class="text-xs text-neutral-500 sm:text-sm">
            Varian : {{ props.item.product.variant }}
          </p>
          <p class="text-xs text-neutral-500 sm:text-sm">
            Kategori : {{ props.item.product.category }}
          </p>
          <p class="text-xs text-neutral-500 sm:text-sm">
            Warna : {{ props.item.product.color }}
          </p>
        </div>

        <p class="shrink-0 text-base font-bold text-neutral-950 tabular-nums sm:text-lg">
          {{ formatIDR(props.item.product.price * props.item.quantity) }}
        </p>
      </div>

      <div class="flex items-center justify-between pt-1">
        <!-- Wishlist & Delete -->
        <div class="flex items-center gap-2">
          <button
            type="button"
            :aria-label="props.wishlisted ? 'Hapus dari favorit' : 'Simpan ke favorit'"
            class="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-950"
            @click="emit('toggleWishlist', props.item)"
          >
            <Heart
              class="h-4 w-4"
              :class="props.wishlisted && 'fill-neutral-950 text-neutral-950'"
            />
          </button>

          <button
            type="button"
            data-testid="remove-item-btn"
            aria-label="Hapus item dari keranjang"
            class="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-neutral-600 transition-colors hover:bg-red-50 hover:text-red-600"
            @click="emit('remove', props.item)"
          >
            <Trash2 class="h-4 w-4" />
          </button>
        </div>

        <!-- Quantity Stepper ala media1 -->
        <div class="flex items-center gap-3">
          <button
            type="button"
            data-testid="qty-decrease"
            aria-label="Kurangi jumlah"
            class="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-neutral-300 text-neutral-700 transition-colors hover:border-neutral-950 hover:text-neutral-950"
            @click="emit('decrement', props.item)"
          >
            <Minus class="h-3.5 w-3.5" />
          </button>

          <span class="min-w-6 text-center text-sm font-semibold text-neutral-950 tabular-nums">
            {{ props.item.quantity }}
          </span>

          <button
            type="button"
            data-testid="qty-increase"
            aria-label="Tambah jumlah"
            class="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-neutral-950 text-neutral-950 transition-colors hover:bg-neutral-950 hover:text-white"
            @click="emit('increment', props.item)"
          >
            <Plus class="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  </article>
</template>
