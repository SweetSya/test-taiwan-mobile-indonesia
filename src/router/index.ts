import {
  createRouter,
  createWebHistory,
  type Router,
  type RouterHistory,
  type RouteRecordRaw,
} from 'vue-router'
import { useCart } from '@/composables/useCart'
import { useCheckoutDraft } from '@/composables/useCheckoutDraft'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'catalog',
    component: () => import('@/pages/catalog'),
    meta: { title: 'Koleksi Elektronik — TULOS' },
  },
  {
    path: '/cart',
    name: 'cart',
    component: () => import('@/pages/cart'),
    meta: { title: 'Keranjang Belanja — TULOS' },
  },
  {
    path: '/checkout',
    name: 'checkout',
    component: () => import('@/pages/checkout'),
    meta: {
      title: 'Pengiriman & Alamat — TULOS',
      requiresCart: true,
    },
  },
  {
    path: '/checkout/payment',
    name: 'payment',
    component: () => import('@/pages/payment'),
    meta: {
      title: 'Pembayaran — TULOS',
      requiresCart: true,
      requiresShipping: true,
    },
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/',
  },
]

export function createAppRouter(
  history: RouterHistory = createWebHistory(import.meta.env.BASE_URL),
): Router {
  const router = createRouter({
    history,
    routes,
    scrollBehavior(to, from) {
      if (to.path === from.path) return false
      return { top: 0 }
    },
  })

  router.beforeEach((to) => {
    const cart = useCart()
    const checkoutDraft = useCheckoutDraft()

    if (to.meta.requiresCart && cart.isEmpty.value) {
      return { name: 'cart' }
    }

    if (to.meta.requiresShipping && !checkoutDraft.isShippingValid.value) {
      return { name: 'checkout' }
    }

    return true
  })

  router.afterEach((to) => {
    if (typeof document !== 'undefined' && typeof to.meta.title === 'string') {
      document.title = to.meta.title
    }
  })

  return router
}

const router = createAppRouter()

export default router
