<script setup lang="ts">
import {
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui'
import type { ShippingAddress } from '@/types/checkout'

interface Props {
  shipping: ShippingAddress
  errors: Record<string, string>
  provinces: readonly string[]
  countries: readonly string[]
}

const props = defineProps<Props>()

const emit = defineEmits<{
  clearError: [field: string]
}>()

function updateField<K extends keyof ShippingAddress>(field: K, value: ShippingAddress[K]): void {
  props.shipping[field] = value
  emit('clearError', field)
}
</script>

<template>
  <div class="space-y-4">
    <h2 class="text-xl font-bold tracking-tight text-neutral-950">Masukkan nama dan alamat Anda</h2>

    <!-- Nama Depan & Belakang -->
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div class="space-y-1.5">
        <Input
          id="firstName"
          :model-value="props.shipping.firstName"
          placeholder="Nama Depan"
          autocomplete="given-name"
          :invalid="Boolean(props.errors.firstName)"
          @update:model-value="updateField('firstName', $event)"
        />
        <p v-if="props.errors.firstName" role="alert" class="px-3 text-xs text-red-600">
          {{ props.errors.firstName }}
        </p>
        <p v-else class="px-3 text-xs text-neutral-400">
          Untuk kelancaran pengiriman, masukkan nama depan sesuai identitas.
        </p>
      </div>

      <div class="space-y-1.5">
        <Input
          id="lastName"
          :model-value="props.shipping.lastName"
          placeholder="Nama Belakang"
          autocomplete="family-name"
          :invalid="Boolean(props.errors.lastName)"
          @update:model-value="updateField('lastName', $event)"
        />
        <p v-if="props.errors.lastName" role="alert" class="px-3 text-xs text-red-600">
          {{ props.errors.lastName }}
        </p>
        <p v-else class="px-3 text-xs text-neutral-400">
          Masukkan nama belakang atau marga Anda.
        </p>
      </div>
    </div>

    <!-- Alamat 1 -->
    <div class="space-y-1.5">
      <Input
        id="address1"
        :model-value="props.shipping.address1"
        placeholder="Alamat 1 (Nama Jalan, No. Rumah, RT/RW)"
        autocomplete="address-line1"
        :invalid="Boolean(props.errors.address1)"
        @update:model-value="updateField('address1', $event)"
      />
      <p v-if="props.errors.address1" role="alert" class="px-3 text-xs text-red-600">
        {{ props.errors.address1 }}
      </p>
    </div>

    <!-- Alamat 2 -->
    <div>
      <Input
        id="address2"
        :model-value="props.shipping.address2"
        placeholder="Alamat 2 (Apartemen, Gedung, Patokan — Opsional)"
        autocomplete="address-line2"
        @update:model-value="updateField('address2', $event)"
      />
    </div>

    <!-- Kode Pos & Kota -->
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div class="space-y-1.5">
        <Input
          id="postalCode"
          :model-value="props.shipping.postalCode"
          placeholder="Kode Pos"
          autocomplete="postal-code"
          :invalid="Boolean(props.errors.postalCode)"
          @update:model-value="updateField('postalCode', $event)"
        />
        <p v-if="props.errors.postalCode" role="alert" class="px-3 text-xs text-red-600">
          {{ props.errors.postalCode }}
        </p>
      </div>

      <div class="space-y-1.5">
        <Input
          id="city"
          :model-value="props.shipping.city"
          placeholder="Kota / Kabupaten"
          autocomplete="address-level2"
          :invalid="Boolean(props.errors.city)"
          @update:model-value="updateField('city', $event)"
        />
        <p v-if="props.errors.city" role="alert" class="px-3 text-xs text-red-600">
          {{ props.errors.city }}
        </p>
      </div>
    </div>

    <!-- Provinsi & Negara (reusable shadcn Select) -->
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div class="space-y-1.5">
        <Select
          :model-value="props.shipping.province"
          @update:model-value="updateField('province', $event)"
        >
          <SelectTrigger
            id="province"
            aria-label="Pilih Provinsi"
            :invalid="Boolean(props.errors.province)"
          >
            <SelectValue placeholder="Provinsi" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem v-for="province in props.provinces" :key="province" :value="province">
              {{ province }}
            </SelectItem>
          </SelectContent>
        </Select>
        <p v-if="props.errors.province" role="alert" class="px-3 text-xs text-red-600">
          {{ props.errors.province }}
        </p>
      </div>

      <div class="space-y-1.5">
        <Select
          :model-value="props.shipping.country"
          @update:model-value="updateField('country', $event)"
        >
          <SelectTrigger
            id="country"
            aria-label="Pilih Negara"
            :invalid="Boolean(props.errors.country)"
          >
            <SelectValue placeholder="Negara" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem v-for="country in props.countries" :key="country" :value="country">
              {{ country }}
            </SelectItem>
          </SelectContent>
        </Select>
        <p v-if="props.errors.country" role="alert" class="px-3 text-xs text-red-600">
          {{ props.errors.country }}
        </p>
      </div>
    </div>
  </div>
</template>
