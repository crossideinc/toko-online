/**
 * Format a number as Indonesian Rupiah currency
 * e.g., 15000 -> "Rp 15.000"
 */
export function formatRupiah(amount: number): string {
  return 'Rp ' + Math.round(amount).toLocaleString('id-ID')
}

/**
 * Check if a discount is currently active
 */
export function isDiscountActive(
  discountPrice: number | null,
  discountEndsAt: string | null
): boolean {
  if (!discountPrice) return false
  if (!discountEndsAt) return true
  return new Date(discountEndsAt) > new Date()
}

/**
 * Get the effective price (discount price if active, otherwise original price)
 */
export function getEffectivePrice(
  price: number,
  discountPrice: number | null,
  discountEndsAt: string | null
): number {
  if (isDiscountActive(discountPrice, discountEndsAt)) {
    return discountPrice!
  }
  return price
}

/**
 * Format distance in kilometers
 * e.g., 2.5 -> "2.5 km"
 */
export function formatDistance(km: number): string {
  return km.toFixed(1) + ' km'
}

/**
 * Calculate discount percentage
 */
export function getDiscountPercentage(
  price: number,
  discountPrice: number
): number {
  if (price <= 0) return 0
  return Math.round(((price - discountPrice) / price) * 100)
}

/**
 * Format countdown time from now to a target date
 */
export function formatCountdown(targetDate: string): string {
  const now = new Date()
  const target = new Date(targetDate)
  const diff = target.getTime() - now.getTime()

  if (diff <= 0) return ''

  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
  const seconds = Math.floor((diff % (1000 * 60)) / 1000)

  const parts: string[] = []
  if (days > 0) parts.push(`${days}h`)
  if (hours > 0 || days > 0) parts.push(`${hours}j`)
  if (minutes > 0 || hours > 0 || days > 0) parts.push(`${minutes}m`)
  parts.push(`${seconds}d`)

  return parts.join(' ')
}
