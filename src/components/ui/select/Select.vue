<script setup lang="ts">
import { SelectRoot } from 'reka-ui'

interface Props {
  modelValue?: string
  disabled?: boolean
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

function onUpdate(val: unknown): void {
  emit('update:modelValue', typeof val === 'string' ? val : String(val ?? ''))
}
</script>

<template>
  <SelectRoot :model-value="props.modelValue" :disabled="props.disabled" @update:model-value="onUpdate">
    <slot />
  </SelectRoot>
</template>
