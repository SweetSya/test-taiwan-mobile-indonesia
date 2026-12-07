<script setup lang="ts">
import { ref } from 'vue'
import { Check, SlidersHorizontal } from 'lucide-vue-next'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui'
import type { ProductSortOption } from '@/types/product'

interface Props {
  modelValue: ProductSortOption
}

const props = defineProps<Props>()

const emit = defineEmits<{
  'update:modelValue': [value: ProductSortOption]
}>()

const open = ref(false)

const sortOptions: readonly { value: ProductSortOption; label: string }[] = [
  { value: 'featured', label: 'Unggulan' },
  { value: 'price-asc', label: 'Harga: Rendah ke Tinggi' },
  { value: 'price-desc', label: 'Harga: Tinggi ke Rendah' },
  { value: 'name-asc', label: 'Nama: A – Z' },
]

function selectSort(value: ProductSortOption): void {
  emit('update:modelValue', value)
  open.value = false
}
</script>

<template>
  <Popover :open="open" @update:open="open = $event">
    <PopoverTrigger>
      <button
        type="button"
        aria-label="Urutkan produk"
        class="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-neutral-300 bg-white text-neutral-800 transition-colors hover:border-neutral-950"
        :class="props.modelValue !== 'featured' && 'border-neutral-950 bg-neutral-950 text-white'"
      >
        <SlidersHorizontal class="h-4 w-4" />
      </button>
    </PopoverTrigger>
    <PopoverContent align="end" class="w-60 p-2">
      <p class="px-3 py-1.5 text-xs font-semibold tracking-wider text-neutral-400 uppercase">
        Urutkan Produk
      </p>
      <div class="mt-1 space-y-0.5">
        <button
          v-for="option in sortOptions"
          :key="option.value"
          type="button"
          class="flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors hover:bg-neutral-100"
          :class="
            props.modelValue === option.value
              ? 'font-semibold text-neutral-950'
              : 'text-neutral-700'
          "
          @click="selectSort(option.value)"
        >
          <span>{{ option.label }}</span>
          <Check v-if="props.modelValue === option.value" class="h-4 w-4 text-neutral-950" />
        </button>
      </div>
    </PopoverContent>
  </Popover>
</template>
