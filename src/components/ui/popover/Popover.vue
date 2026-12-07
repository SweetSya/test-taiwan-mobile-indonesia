<script setup lang="ts">
import { PopoverRoot } from 'reka-ui'

interface Props {
  open?: boolean
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'update:open': [value: boolean]
}>()
</script>

<template>
  <PopoverRoot :open="props.open" @update:open="emit('update:open', $event)">
    <slot />
  </PopoverRoot>
</template>
