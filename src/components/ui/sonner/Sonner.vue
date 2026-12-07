<script setup lang="ts">
import { Toaster } from 'vue-sonner'
import 'vue-sonner/style.css'
</script>

<template>
  <Toaster position="bottom-right" :toast-options="{ class: 'rounded-2xl font-sans' }" />
</template>
