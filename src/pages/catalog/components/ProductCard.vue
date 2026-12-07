<script setup lang="ts">
import { Plus } from 'lucide-vue-next'
import { Button } from '@/components/ui'
import ProductImage from '@/components/marketplace/ProductImage.vue'
import { useCurrency } from '@/composables/useCurrency'
import type { Product } from '@/types/product'

interface Props {
  product: Product
}

const props = defineProps<Props>()

const emit = defineEmits<{
  addToCart: [product: Product]
}>()

const { formatIDR } = useCurrency()
</script>

<template>
  <article data-testid="product-card" class="group flex flex-col">
    <div class="relative mb-3.5">
      <ProductImage
        :image-key="props.product.imageKey"
        :name="props.product.name"
        :category="props.product.category"
        aspect="catalog"
      />
      <Button
        data-testid="add-to-cart-btn"
        variant="pill"
        size="sm"
        class="absolute right-3 bottom-3 shadow-sm sm:opacity-95 sm:transition-opacity sm:group-hover:opacity-100"
        @click="emit('addToCart', props.product)"
      >
        <Plus class="h-3.5 w-3.5" />
        <span>Keranjang</span>
      </Button>
    </div>

    <div class="flex flex-1 flex-col space-y-1">
      <h3 class="text-base font-bold tracking-tight text-neutral-950">
        {{ props.product.name }}
      </h3>
      <p class="line-clamp-1 text-sm text-neutral-500">
        {{ props.product.shortDescription }}
      </p>
      <p class="pt-1 text-base font-bold text-neutral-950 tabular-nums">
        {{ formatIDR(props.product.price) }}
      </p>
    </div>
  </article>
</template>
