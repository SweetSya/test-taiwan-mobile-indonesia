<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { PopoverContent, PopoverPortal } from 'reka-ui'
import { cn } from '@/lib/utils'

interface Props {
  align?: 'start' | 'center' | 'end'
  class?: HTMLAttributes['class']
}

const props = withDefaults(defineProps<Props>(), {
  align: 'end',
})
</script>

<template>
  <PopoverPortal>
    <PopoverContent
      :align="props.align"
      :side-offset="8"
      :class="
        cn(
          'z-50 w-64 rounded-2xl border border-neutral-200 bg-white p-3 text-neutral-950 shadow-lg outline-none',
          props.class,
        )
      "
    >
      <slot />
    </PopoverContent>
  </PopoverPortal>
</template>
