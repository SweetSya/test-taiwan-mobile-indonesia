<script setup lang="ts">
import { computed, ref, watch, type Component, type HTMLAttributes } from 'vue'
import { BatteryCharging, HardDrive, Headphones, Keyboard, Watch } from 'lucide-vue-next'
import { getProductImageUrl } from '@/data/productImages'
import { cn } from '@/lib/utils'
import type { ProductCategory } from '@/types/product'

interface Props {
  imageKey: string
  name: string
  category: ProductCategory
  aspect?: 'catalog' | 'square'
  class?: HTMLAttributes['class']
}

const props = withDefaults(defineProps<Props>(), {
  aspect: 'catalog',
})

const hasError = ref(false)
const imageUrl = computed(() => getProductImageUrl(props.imageKey))

watch(
  () => props.imageKey,
  () => {
    hasError.value = false
  },
)

const categoryIcons: Record<ProductCategory, Component> = {
  Audio: Headphones,
  Wearable: Watch,
  Periferal: Keyboard,
  Aksesoris: BatteryCharging,
  Penyimpanan: HardDrive,
}

const PlaceholderIcon = computed(() => categoryIcons[props.category])
</script>

<template>
  <div
    :class="
      cn(
        'relative flex w-full items-center justify-center overflow-hidden rounded-2xl bg-neutral-100 text-neutral-400 select-none',
        props.aspect === 'catalog' ? 'aspect-[4/5]' : 'aspect-square',
        props.class,
      )
    "
  >
    <img
      v-if="imageUrl && !hasError"
      :src="imageUrl"
      :alt="props.name"
      class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
      loading="lazy"
      @error="hasError = true"
    />
    <div v-else class="flex flex-col items-center justify-center gap-2.5 p-4 text-center">
      <div
        class="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/80 text-neutral-500 shadow-xs"
      >
        <component :is="PlaceholderIcon" class="h-7 w-7 stroke-[1.6]" />
      </div>
      <span class="text-[11px] font-medium tracking-wider text-neutral-400 uppercase">
        {{ props.category }}
      </span>
    </div>
  </div>
</template>
