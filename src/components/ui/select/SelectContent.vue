<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { SelectContent, SelectPortal, SelectViewport } from 'reka-ui'
import { cn } from '@/lib/utils'

interface Props {
  class?: HTMLAttributes['class']
}

const props = defineProps<Props>()
</script>

<template>
  <SelectPortal>
    <SelectContent
      position="popper"
      :side-offset="6"
      :class="
        cn(
          'z-50 max-h-72 min-w-[var(--reka-select-trigger-width)] overflow-hidden rounded-2xl border border-neutral-200 bg-white p-1.5 text-neutral-950 shadow-lg',
          props.class,
        )
      "
    >
      <SelectViewport class="p-0.5">
        <slot />
      </SelectViewport>
    </SelectContent>
  </SelectPortal>
</template>
