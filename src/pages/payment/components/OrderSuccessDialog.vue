<script setup lang="ts">
import { CheckCircle2 } from 'lucide-vue-next'
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui'
import { useCurrency } from '@/composables/useCurrency'
import type { OrderConfirmation } from '@/types/checkout'

interface Props {
  confirmation: OrderConfirmation | null
}

const props = defineProps<Props>()

const emit = defineEmits<{
  finish: []
}>()

const { formatIDR } = useCurrency()
</script>

<template>
  <Dialog :open="Boolean(props.confirmation)" @update:open="(open) => !open && emit('finish')">
    <DialogContent v-if="props.confirmation" data-testid="order-success-dialog" :show-close="false">
      <div class="flex flex-col items-center space-y-4 text-center">
        <div class="flex h-14 w-14 items-center justify-center rounded-full bg-neutral-950 text-white">
          <CheckCircle2 class="h-7 w-7" />
        </div>

        <DialogHeader class="items-center text-center sm:text-center">
          <DialogTitle>Pembayaran Berhasil!</DialogTitle>
          <DialogDescription>
            Terima kasih telah berbelanja di TULOS. Pesanan Anda sedang kami siapkan.
          </DialogDescription>
        </DialogHeader>

        <div class="w-full space-y-2 rounded-2xl bg-neutral-50 p-4 text-left text-sm">
          <div class="flex items-center justify-between">
            <span class="text-neutral-500">Nomor Pesanan</span>
            <span class="font-bold text-neutral-950">{{ props.confirmation.orderNumber }}</span>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-neutral-500">Jumlah Produk</span>
            <span class="font-medium text-neutral-950">{{ props.confirmation.itemCount }} item</span>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-neutral-500">Total Dibayar</span>
            <span class="font-bold text-neutral-950 tabular-nums">
              {{ formatIDR(props.confirmation.totalPaid) }}
            </span>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-neutral-500">Pengiriman</span>
            <span class="font-medium text-neutral-950">{{ props.confirmation.estimatedArrival }}</span>
          </div>
        </div>
      </div>

      <DialogFooter class="sm:justify-center">
        <Button variant="pill" size="lg" class="w-full" @click="emit('finish')">
          Kembali ke Katalog
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
