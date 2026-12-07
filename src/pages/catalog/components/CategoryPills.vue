<script setup lang="ts">
import type { CategoryFilter } from '@/types/product'

interface Props {
  categories: readonly CategoryFilter[]
  selected: CategoryFilter
}

const props = defineProps<Props>()

const emit = defineEmits<{
  select: [category: CategoryFilter]
}>()
</script>

<template>
  <div
    role="tablist"
    aria-label="Filter kategori produk"
    class="flex flex-wrap items-center justify-center gap-2.5"
  >
    <button
      v-for="category in props.categories"
      :key="category"
      type="button"
      role="tab"
      :aria-selected="props.selected === category"
      class="cursor-pointer rounded-full px-5 py-2 text-sm font-medium transition-all"
      :class="
        props.selected === category
          ? 'border border-neutral-950 bg-neutral-950 text-white'
          : 'border border-neutral-300 bg-white text-neutral-800 hover:border-neutral-950'
      "
      @click="emit('select', category)"
    >
      {{ category }}
    </button>
  </div>
</template>
