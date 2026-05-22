'use client'

import { useCartStore } from '@/lib/stores/cart-store'
import { useAppStore } from '@/lib/stores/app-store'
import { formatRupiah, isDiscountActive } from '@/lib/format'
import { Button } from '@/components/ui/button'
import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

export function CartView() {
  const { items, removeItem, updateQty, getSubtotal, getDiscountTotal, getTotal, clearCart } = useCartStore()
  const { setCustomerView } = useAppStore()

  const subtotal = getSubtotal()
  const discountTotal = getDiscountTotal()
  const total = getTotal()

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4">
        <div className="text-5xl mb-4">🛒</div>
        <h2 className="text-lg font-semibold text-gray-800 mb-2">Keranjang Kosong</h2>
        <p className="text-gray-500 text-sm text-center mb-6">
          Belum ada produk di keranjang Anda
        </p>
        <Button
          onClick={() => setCustomerView('home')}
          className="bg-emerald-600 hover:bg-emerald-700"
        >
          <ShoppingBag className="h-4 w-4 mr-2" />
          Kembali Belanja
        </Button>
      </div>
    )
  }

  return (
    <div className="pb-56">
      <div className="px-4 pt-3">
        <h2 className="text-lg font-bold text-gray-900">Keranjang Belanja</h2>
        <p className="text-sm text-gray-500">{items.length} item</p>
      </div>

      {/* Cart Items */}
      <div className="px-4 mt-3 space-y-3">
        <AnimatePresence mode="popLayout">
          {items.map((item) => {
            const hasDiscount = isDiscountActive(item.discountPrice, item.discountEndsAt)
            const effectivePrice = hasDiscount ? item.discountPrice! : item.price
            const lineTotal = effectivePrice * item.qty

            return (
              <motion.div
                key={item.productId}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -100 }}
                className="bg-white rounded-xl p-3 shadow-sm border border-gray-100 flex gap-3"
              >
                {/* Image */}
                <div className="w-20 h-20 rounded-lg overflow-hidden bg-gray-100 shrink-0">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const el = e.target as HTMLImageElement
                        el.style.display = 'none'
                        if (el.nextElementSibling) {
                          ;(el.nextElementSibling as HTMLElement).style.display = 'flex'
                        }
                      }}
                    />
                  ) : null}
                  <div
                    className="w-full h-full items-center justify-center bg-emerald-50 text-emerald-700 font-bold text-lg"
                    style={{ display: item.imageUrl ? 'none' : 'flex' }}
                  >
                    {item.name.charAt(0)}
                  </div>
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-medium text-gray-800 line-clamp-2">{item.name}</h3>
                  <div className="mt-1">
                    {hasDiscount && (
                      <p className="text-xs text-gray-400 line-through">
                        {formatRupiah(item.price)}
                      </p>
                    )}
                    <p className="text-sm font-bold text-emerald-600">
                      {formatRupiah(effectivePrice)}
                    </p>
                  </div>

                  {/* Qty Controls */}
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center border rounded-lg overflow-hidden">
                      <button
                        onClick={() => updateQty(item.productId, item.qty - 1)}
                        className="h-8 w-8 flex items-center justify-center hover:bg-gray-100 transition-colors"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="h-8 w-8 flex items-center justify-center text-xs font-medium border-x">
                        {item.qty}
                      </span>
                      <button
                        onClick={() => updateQty(item.productId, item.qty + 1)}
                        className="h-8 w-8 flex items-center justify-center hover:bg-gray-100 transition-colors"
                        disabled={item.qty >= item.maxStock}
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-gray-800">
                        {formatRupiah(lineTotal)}
                      </span>
                      <button
                        onClick={() => removeItem(item.productId)}
                        className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>

      {/* Summary */}
      <div className="fixed bottom-16 left-0 right-0 bg-white border-t border-gray-200 px-4 py-3 z-30">
        <div className="max-w-lg mx-auto space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Subtotal</span>
            <span className="text-gray-700">{formatRupiah(subtotal)}</span>
          </div>
          {discountTotal > 0 && (
            <div className="flex justify-between text-sm">
              <span className="text-amber-600">Diskon</span>
              <span className="text-amber-600">-{formatRupiah(discountTotal)}</span>
            </div>
          )}
          <div className="flex justify-between text-base font-bold">
            <span>Total</span>
            <span className="text-emerald-600">{formatRupiah(total)}</span>
          </div>
          <Button
            onClick={() => setCustomerView('checkout')}
            className="w-full h-11 bg-emerald-600 hover:bg-emerald-700 mt-2"
          >
            Lanjut ke Checkout
          </Button>
        </div>
      </div>
    </div>
  )
}
