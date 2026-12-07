/**
 * Peta gambar produk terpusat.
 * Saat aset gambar sudah ditambahkan ke `../references/` lalu disalin ke `src/assets/products/`,
 * cukup impor aset tersebut dan masukkan ke peta PRODUCT_IMAGES di bawah ini.
 */
export const PRODUCT_IMAGES: Record<string, string | null> = {
  earphones: null,
  smartwatch: null,
  powerbank: null,
  mouse: null,
  keyboard: null,
  webcam: null,
  usb: null,
  speaker: null,
}

export function getProductImageUrl(imageKey: string): string | null {
  return PRODUCT_IMAGES[imageKey] ?? null
}
