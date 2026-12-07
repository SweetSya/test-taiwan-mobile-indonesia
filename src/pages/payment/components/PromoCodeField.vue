<script setup lang="ts">
import { HelpCircle, X } from 'lucide-vue-next'
import { Button, Input, Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui'

interface Props {
  modelValue: string
  activePromoCode: string | null
  feedback: { ok: boolean; message: string } | null
}

const props = defineProps<Props>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
  apply: []
  remove: []
}>()
</script>

<template>
  <div class="space-y-2">
    <div class="flex items-center gap-1.5 text-sm font-medium text-neutral-500">
      <label for="promo-code-input">Masukkan Kode Promo</label>
      <Tooltip>
        <TooltipTrigger>
          <button
            type="button"
            aria-label="Informasi kode promo"
            class="inline-flex cursor-pointer text-neutral-400 hover:text-neutral-700"
          >
            <HelpCircle class="h-4 w-4" />
          </button>
        </TooltipTrigger>
        <TooltipContent>Gunakan HEMAT25 (25%) atau TULOS10 (10%).</TooltipContent>
      </Tooltip>
    </div>

    <div class="flex items-center gap-2">
      <div data-testid="promo-input" class="flex-1">
        <Input
          id="promo-code-input"
          :model-value="props.modelValue"
          placeholder="HEMAT25"
          class="uppercase"
          @update:model-value="emit('update:modelValue', $event)"
        />
      </div>
      <Button
        v-if="!props.activePromoCode"
        data-testid="apply-promo-btn"
        type="button"
        variant="pill-outline"
        class="h-12 shrink-0 px-5"
        @click="emit('apply')"
      >
        Terapkan
      </Button>
      <Button
        v-else
        type="button"
        variant="pill-outline"
        size="icon"
        aria-label="Hapus kode promo"
        class="h-12 w-12 shrink-0"
        @click="emit('remove')"
      >
        <X class="h-4 w-4" />
      </Button>
    </div>

    <p
      v-if="props.feedback"
      class="px-3 text-xs"
      :class="props.feedback.ok ? 'text-emerald-700' : 'text-red-600'"
    >
      {{ props.feedback.message }}
    </p>
  </div>
</template>
