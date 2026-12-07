<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from '@/lib/utils'

interface Props {
  modelValue?: string | number
  type?: string
  placeholder?: string
  invalid?: boolean
  disabled?: boolean
  id?: string
  name?: string
  autocomplete?: string
  maxlength?: number
  ariaLabel?: string
  class?: HTMLAttributes['class']
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  type: 'text',
  placeholder: '',
  invalid: false,
  disabled: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  blur: [event: FocusEvent]
}>()

function onInput(event: Event): void {
  const target = event.target as HTMLInputElement
  emit('update:modelValue', target.value)
}
</script>

<template>
  <div class="relative flex w-full items-center">
    <span
      v-if="$slots.prefix"
      class="pointer-events-none absolute left-4 flex items-center text-neutral-400"
    >
      <slot name="prefix" />
    </span>
    <input
      :id="props.id"
      :name="props.name"
      :type="props.type"
      :value="props.modelValue"
      :placeholder="props.placeholder"
      :disabled="props.disabled"
      :autocomplete="props.autocomplete"
      :maxlength="props.maxlength"
      :aria-label="props.ariaLabel"
      :aria-invalid="props.invalid ? 'true' : undefined"
      :class="
        cn(
          'flex h-12 w-full rounded-full border border-neutral-300 bg-white px-5 text-sm text-neutral-950 transition-colors placeholder:text-neutral-400 focus-visible:border-neutral-950 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-neutral-950 disabled:cursor-not-allowed disabled:opacity-50',
          $slots.prefix && 'pl-11',
          $slots.suffix && 'pr-11',
          props.invalid && 'border-red-500 focus-visible:border-red-600 focus-visible:ring-red-600',
          props.class,
        )
      "
      @input="onInput"
      @blur="emit('blur', $event)"
    />
    <span v-if="$slots.suffix" class="absolute right-3.5 flex items-center text-neutral-500">
      <slot name="suffix" />
    </span>
  </div>
</template>
