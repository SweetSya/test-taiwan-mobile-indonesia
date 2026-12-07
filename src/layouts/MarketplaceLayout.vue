<script setup lang="ts">
import { Sonner, TooltipProvider } from '@/components/ui'
import MarketplaceNavbar from '@/components/marketplace/MarketplaceNavbar.vue'
import PromoBanner from '@/components/marketplace/PromoBanner.vue'
</script>

<template>
  <TooltipProvider>
    <div class="flex min-h-screen flex-col bg-white text-neutral-950">
      <PromoBanner />
      <MarketplaceNavbar />
      <main class="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <slot />
      </main>
      <footer class="border-t border-neutral-100 py-6 text-center text-xs text-neutral-400">
        © {{ new Date().getFullYear() }} TULOS Electronics. Seluruh hak cipta dilindungi.
      </footer>
      <Sonner />
    </div>
  </TooltipProvider>
</template>
