<script setup lang="ts">
import { Input } from '@/components/ui'
import type { ShippingAddress } from '@/types/checkout'

interface Props {
  shipping: ShippingAddress
  errors: Record<string, string>
}

const props = defineProps<Props>()

const emit = defineEmits<{
  clearError: [field: string]
}>()

function updateField(field: 'email' | 'phone', value: string): void {
  props.shipping[field] = value
  emit('clearError', field)
}
</script>

<template>
  <div class="space-y-4">
    <h2 class="text-xl font-bold tracking-tight text-neutral-950">Informasi kontak Anda</h2>

    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div class="space-y-1.5">
        <Input
          id="email"
          type="email"
          :model-value="props.shipping.email"
          placeholder="Email"
          autocomplete="email"
          :invalid="Boolean(props.errors.email)"
          @update:model-value="updateField('email', $event)"
        />
        <p v-if="props.errors.email" role="alert" class="px-3 text-xs text-red-600">
          {{ props.errors.email }}
        </p>
      </div>

      <div class="space-y-1.5">
        <Input
          id="phone"
          type="tel"
          :model-value="props.shipping.phone"
          placeholder="Nomor Telepon (contoh 0812...)"
          autocomplete="tel"
          :invalid="Boolean(props.errors.phone)"
          @update:model-value="updateField('phone', $event)"
        />
        <p v-if="props.errors.phone" role="alert" class="px-3 text-xs text-red-600">
          {{ props.errors.phone }}
        </p>
      </div>
    </div>
  </div>
</template>
