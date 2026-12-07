<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { TooltipContent, TooltipPortal } from 'reka-ui'
import { cn } from '@/lib/utils'

interface Props {
  class?: HTMLAttributes['class']
}

const props = defineProps<Props>()
</script>

<template>
  <TooltipPortal>
    <TooltipContent
      :side-offset="6"
      :class="
        cn(
          'z-50 max-w-xs rounded-xl bg-neutral-950 px-3 py-2 text-xs leading-relaxed text-white shadow-md',
          props.class,
        )
      "
    >
      <slot />
    </TooltipContent>
  </TooltipPortal>
</template>
