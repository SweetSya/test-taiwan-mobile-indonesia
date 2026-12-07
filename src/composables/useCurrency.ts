const idrFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
})

export function formatIDR(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? Math.round(amount) : 0
  return idrFormatter.format(safeAmount).replace(/\u00A0/g, ' ')
}

export function useCurrency() {
  return { formatIDR }
}
