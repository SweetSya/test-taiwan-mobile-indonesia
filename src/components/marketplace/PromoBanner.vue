<script setup lang="ts">
import { useCountdown } from '@/composables/useCountdown'

const { formatted } = useCountdown(56737)
</script>

<template>
  <div class="w-full bg-neutral-950 px-4 py-2.5 text-center text-xs text-white">
    <div class="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-3 gap-y-1">
      <span class="text-neutral-200">
        Diskon 25% Promo Elektronik Hari Ini! Gunakan kode
        <strong class="font-semibold text-white">HEMAT25</strong>
      </span>
      <span class="font-semibold tracking-wider text-white tabular-nums">
        {{ formatted }}
      </span>
    </div>
  </div>
</template>
