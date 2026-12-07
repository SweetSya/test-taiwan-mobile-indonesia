<script setup lang="ts">
import { ref, watch, type HTMLAttributes } from 'vue'
import { Search, X } from 'lucide-vue-next'
import Input from '@/components/ui/input/Input.vue'
import { useDebounce } from '@/composables/useDebounce'

interface Props {
  modelValue: string
  delay?: number
  placeholder?: string
  clearable?: boolean
  showSearchIcon?: boolean
  ariaLabel?: string
  class?: HTMLAttributes['class']
}

const props = withDefaults(defineProps<Props>(), {
  delay: 300,
  placeholder: 'Cari produk...',
  clearable: true,
  showSearchIcon: true,
  ariaLabel: 'Pencarian produk',
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  immediate: [value: string]
}>()

const localValue = ref(props.modelValue)
const debouncedValue = useDebounce(localValue, props.delay)

watch(
  () => props.modelValue,
  (externalValue) => {
    if (externalValue !== localValue.value) {
      localValue.value = externalValue
    }
  },
)

watch(debouncedValue, (nextValue) => {
  if (nextValue !== props.modelValue) {
    emit('update:modelValue', nextValue)
  }
})

function handleUpdate(value: string): void {
  localValue.value = value
  emit('immediate', value)
}

function handleClear(): void {
  localValue.value = ''
  emit('immediate', '')
  emit('update:modelValue', '')
}
</script>

<template>
  <Input
    :model-value="localValue"
    :placeholder="props.placeholder"
    :aria-label="props.ariaLabel"
    :class="props.class"
    @update:model-value="handleUpdate"
  >
    <template v-if="props.showSearchIcon" #prefix>
      <Search class="h-4 w-4 text-neutral-400" />
    </template>
    <template v-if="props.clearable && localValue.length > 0" #suffix>
      <button
        type="button"
        aria-label="Hapus pencarian"
        class="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-900"
        @click="handleClear"
      >
        <X class="h-3.5 w-3.5" />
      </button>
    </template>
  </Input>
</template>
