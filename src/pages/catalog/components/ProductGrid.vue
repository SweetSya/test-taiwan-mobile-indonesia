<script setup lang="ts">
import ProductCard from './ProductCard.vue'
import type { Product } from '@/types/product'

interface Props {
  products: readonly Product[]
}

const props = defineProps<Props>()

const emit = defineEmits<{
  addToCart: [product: Product]
}>()
</script>

<template>
  <div class="grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
    <ProductCard
      v-for="product in props.products"
      :key="product.id"
      :product="product"
      @add-to-cart="emit('addToCart', $event)"
    />
  </div>
</template>
