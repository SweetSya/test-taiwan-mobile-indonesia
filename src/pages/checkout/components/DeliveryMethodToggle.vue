<script setup lang="ts">
import type { DeliveryMethod } from '@/types/checkout'

interface Props {
  modelValue: DeliveryMethod
}

const props = defineProps<Props>()

const emit = defineEmits<{
  'update:modelValue': [value: DeliveryMethod]
}>()

const options: readonly { value: DeliveryMethod; label: string }[] = [
  { value: 'delivery', label: 'Pengiriman' },
  { value: 'cod', label: 'Bayar di Tempat (COD)' },
]
</script>

<template>
  <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      class="h-14 w-full cursor-pointer rounded-full border text-sm font-semibold transition-all sm:text-base"
      :class="
        props.modelValue === option.value
          ? 'border-neutral-950 bg-neutral-950 text-white'
          : 'border-neutral-300 bg-white text-neutral-900 hover:border-neutral-950'
      "
      @click="emit('update:modelValue', option.value)"
    >
      {{ option.label }}
    </button>
  </div>
</template>
