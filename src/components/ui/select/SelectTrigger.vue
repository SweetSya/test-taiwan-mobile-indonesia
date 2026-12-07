<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { SelectIcon, SelectTrigger } from 'reka-ui'
import { ChevronDown } from 'lucide-vue-next'
import { cn } from '@/lib/utils'

interface Props {
  invalid?: boolean
  id?: string
  ariaLabel?: string
  class?: HTMLAttributes['class']
}

const props = withDefaults(defineProps<Props>(), {
  invalid: false,
})
</script>

<template>
  <SelectTrigger
    :id="props.id"
    :aria-label="props.ariaLabel"
    :aria-invalid="props.invalid ? 'true' : undefined"
    :class="
      cn(
        'flex h-12 w-full cursor-pointer items-center justify-between rounded-full border border-neutral-300 bg-white px-5 text-sm text-neutral-950 transition-colors focus:border-neutral-950 focus:outline-none focus:ring-1 focus:ring-neutral-950 disabled:cursor-not-allowed disabled:opacity-50 data-[placeholder]:text-neutral-400',
        props.invalid && 'border-red-500 focus:border-red-600 focus:ring-red-600',
        props.class,
      )
    "
  >
    <slot />
    <SelectIcon as-child>
      <ChevronDown class="h-4 w-4 shrink-0 text-neutral-500" />
    </SelectIcon>
  </SelectTrigger>
</template>
