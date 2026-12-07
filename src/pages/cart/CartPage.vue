<script setup lang="ts">
import { Button } from '@/components/ui'
import OrderSummary from '@/components/marketplace/OrderSummary.vue'
import CartEmptyState from './components/CartEmptyState.vue'
import CartItemRow from './components/CartItemRow.vue'
import { useCartPage } from './cart.hook'

const {
  items,
  isEmpty,
  subtotal,
  discountAmount,
  activePromoCode,
  estimatedTax,
  total,
  handleIncrement,
  handleDecrement,
  handleRemove,
  handleToggleWishlist,
  isWishlisted,
  goToCheckout,
  goToCatalog,
} = useCartPage()
</script>

<template>
  <section class="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
    <!-- Left Column: Cart Items -->
    <div class="space-y-6 lg:col-span-8">
      <h1 class="text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">Keranjang Anda</h1>

      <CartEmptyState v-if="isEmpty" @shop-now="goToCatalog" />

      <div v-else>
        <CartItemRow
          v-for="item in items"
          :key="item.product.id"
          :item="item"
          :wishlisted="isWishlisted(item.product.id)"
          @increment="handleIncrement"
          @decrement="handleDecrement"
          @remove="handleRemove"
          @toggle-wishlist="handleToggleWishlist"
        />
      </div>
    </div>

    <!-- Right Column: Sticky Summary ala media1 -->
    <aside class="lg:col-span-4">
      <div class="lg:sticky lg:top-28">
        <OrderSummary
          :subtotal="subtotal"
          :discount-amount="discountAmount"
          :promo-code="activePromoCode"
          :estimated-tax="estimatedTax"
          :total="total"
        >
          <template #actions>
            <Button
              data-testid="checkout-now-btn"
              variant="pill"
              size="lg"
              class="w-full"
              :disabled="isEmpty"
              @click="goToCheckout"
            >
              Checkout Sekarang
            </Button>
            <Button variant="pill-outline" size="lg" class="w-full" @click="goToCatalog">
              Lanjut Belanja
            </Button>
          </template>
        </OrderSummary>
      </div>
    </aside>
  </section>
</template>
