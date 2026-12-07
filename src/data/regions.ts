import type { PromoCodeRule } from '@/types/cart'

export const TAX_RATE = 0.11

export const INDONESIA_PROVINCES: readonly string[] = [
  'DKI Jakarta',
  'Jawa Barat',
  'Jawa Tengah',
  'DI Yogyakarta',
  'Jawa Timur',
  'Banten',
  'Bali',
  'Sumatera Utara',
  'Sumatera Selatan',
  'Kalimantan Timur',
  'Sulawesi Selatan',
  'Kepulauan Riau',
] as const

export const COUNTRIES: readonly string[] = [
  'Indonesia',
  'Singapura',
  'Malaysia',
  'Thailand',
  'Vietnam',
] as const

export const PROMO_CODES: readonly PromoCodeRule[] = [
  {
    code: 'HEMAT25',
    discountRate: 0.25,
    label: 'Diskon 25% Promo Elektronik',
  },
  {
    code: 'TULOS10',
    discountRate: 0.1,
    label: 'Diskon 10% Member TULOS',
  },
] as const

export function findPromoCode(code: string): PromoCodeRule | undefined {
  const normalized = code.trim().toUpperCase()
  if (!normalized) return undefined
  return PROMO_CODES.find((item) => item.code === normalized)
}
