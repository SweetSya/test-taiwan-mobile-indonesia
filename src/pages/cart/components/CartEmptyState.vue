<script setup lang="ts">
import { ShoppingBag } from 'lucide-vue-next'
import { Button } from '@/components/ui'

const emit = defineEmits<{
  shopNow: []
}>()
</script>

<template>
  <div
    class="flex flex-col items-center justify-center space-y-4 rounded-3xl border border-neutral-200 bg-neutral-50 px-6 py-16 text-center"
  >
    <div class="flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-xs">
      <ShoppingBag class="h-6 w-6 text-neutral-500" />
    </div>
    <div class="space-y-1">
      <h2 class="text-lg font-bold text-neutral-950">Keranjang Anda masih kosong</h2>
      <p class="max-w-sm text-sm text-neutral-500">
        Jelajahi koleksi elektronik kami dan tambahkan produk pilihan Anda ke keranjang.
      </p>
    </div>
    <Button variant="pill" @click="emit('shopNow')">Mulai Belanja</Button>
  </div>
</template>
