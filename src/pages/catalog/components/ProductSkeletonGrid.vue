<script setup lang="ts">
import { Skeleton } from '@/components/ui'
</script>

<template>
  <div class="grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
    <div v-for="index in 8" :key="index" class="space-y-3">
      <Skeleton class="aspect-[4/5] w-full rounded-2xl" />
      <Skeleton class="h-5 w-3/4" />
      <Skeleton class="h-4 w-full" />
      <Skeleton class="h-5 w-1/2" />
    </div>
  </div>
</template>
