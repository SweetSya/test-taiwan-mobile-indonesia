<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from '@/lib/utils'

interface Props {
  variant?: 'default' | 'secondary' | 'outline'
  class?: HTMLAttributes['class']
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'default',
})
</script>

<template>
  <span
    :class="
      cn(
        'inline-flex items-center justify-center rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums transition-colors',
        props.variant === 'default' && 'bg-neutral-950 text-white',
        props.variant === 'secondary' && 'bg-neutral-100 text-neutral-900',
        props.variant === 'outline' && 'border border-neutral-300 text-neutral-700',
        props.class,
      )
    "
  >
    <slot />
  </span>
</template>
