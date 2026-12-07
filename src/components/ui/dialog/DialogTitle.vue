<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { DialogTitle } from 'reka-ui'
import { cn } from '@/lib/utils'

interface Props {
  class?: HTMLAttributes['class']
}

const props = defineProps<Props>()
</script>

<template>
  <DialogTitle :class="cn('text-xl font-bold tracking-tight text-neutral-950', props.class)">
    <slot />
  </DialogTitle>
</template>
