'use client'

import { useQuery } from '@tanstack/react-query'
import { useAppStore } from '@/lib/stores/app-store'
import { useCartStore } from '@/lib/stores/cart-store'
import { formatRupiah, isDiscountActive, getDiscountPercentage, formatCountdown } from '@/lib/format'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { ArrowLeft, Minus, Plus, ShoppingCart, Share2, MessageCircle } from 'lucide-react'
import { toast } from 'sonner'
import { useState, useEffect } from 'react'

export function ProductDetailView() {
  const { selectedProductId, setCustomerView } = useAppStore()
  const addItem = useCartStore((s) => s.addItem)
  const [qty, setQty] = useState(1)
  const [countdown, setCountdown] = useState('')

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', selectedProductId],
    queryFn: async () => {
      if (!selectedProductId) return null
      const res = await fetch(`/api/products/${selectedProductId}`)
      return res.json()
    },
    enabled: !!selectedProductId,
  })

  const { data: storeSettings } = useQuery({
    queryKey: ['store-settings'],
    queryFn: async () => {
      const res = await fetch('/api/store-settings')
      return res.json()
    },
  })

  const hasDiscount = product
    ? isDiscountActive(product.discountPrice, product.discountEndsAt)
    : false
  const effectivePrice = hasDiscount ? product.discountPrice : product.price
  const outOfStock = product ? product.stock <= 0 : false

  // Countdown timer for discount
  useEffect(() => {
    if (!product?.discountEndsAt || !hasDiscount) return
    const update = () => {
      setCountdown(formatCountdown(product.discountEndsAt))
    }
    update()
    const interval = setInterval(update, 1000)
    return () => clearInterval(interval)
  }, [product?.discountEndsAt, hasDiscount])

  const handleAddToCart = () => {
    if (!product || outOfStock) return
    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      discountPrice: product.discountPrice,
      discountEndsAt: product.discountEndsAt,
      qty,
      imageUrl: product.imageUrl,
      maxStock: product.stock,
    })
    toast.success(`${product.name} (${qty}) ditambahkan ke keranjang`)
  }

  const handleWhatsAppOrder = () => {
    if (!product || !storeSettings) return
    const price = hasDiscount ? product.discountPrice : product.price
    const total = price * qty
    const message = `Halo, saya ingin memesan:\n\n${product.name}\n${qty} x ${formatRupiah(price)} = ${formatRupiah(total)}\n\nTotal: ${formatRupiah(total)}`
    const url = `https://wa.me/${storeSettings.whatsappNumber}?text=${encodeURIComponent(message)}`
    window.open(url, '_blank')
  }

  const handleShare = async () => {
    const text = `${product.name} - ${formatRupiah(effectivePrice)}`
    if (navigator.share) {
      try {
        await navigator.share({ title: product.name, text })
      } catch {
        // User cancelled
      }
    } else {
      await navigator.clipboard.writeText(text)
      toast.success('Info produk disalin ke clipboard')
    }
  }

  if (isLoading) {
    return (
      <div className="p-4 space-y-4">
        <Skeleton className="aspect-square w-full rounded-xl" />
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="h-20 w-full" />
      </div>
    )
  }

  if (!product) {
    return (
      <div className="p-4 text-center">
        <p className="text-gray-500">Produk tidak ditemukan</p>
        <Button onClick={() => setCustomerView('home')} className="mt-4">
          Kembali
        </Button>
      </div>
    )
  }

  return (
    <div className="pb-36">
      {/* Back Button */}
      <div className="px-4 pt-3">
        <button
          onClick={() => setCustomerView('home')}
          className="flex items-center gap-1 text-sm text-gray-600 hover:text-emerald-600 transition-colors min-h-[44px]"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali
        </button>
      </div>

      {/* Product Image */}
      <div className="px-4">
        <div className="relative aspect-square rounded-xl overflow-hidden bg-gray-100">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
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
            className="absolute inset-0 items-center justify-center bg-emerald-50 text-emerald-700 font-bold text-5xl"
            style={{ display: product.imageUrl ? 'none' : 'flex' }}
          >
            {product.name.charAt(0)}
          </div>
          {outOfStock && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <Badge variant="destructive" className="text-sm px-3 py-1">Stok Habis</Badge>
            </div>
          )}
        </div>
      </div>

      {/* Product Info */}
      <div className="px-4 mt-4 space-y-3">
        {/* Category Badge */}
        {product.category && (
          <Badge variant="outline" className="text-xs text-emerald-700 border-emerald-200 bg-emerald-50">
            {product.category.name}
          </Badge>
        )}

        {/* Name */}
        <h1 className="text-xl font-bold text-gray-900">{product.name}</h1>

        {/* Price */}
        <div className="space-y-1">
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-emerald-600">
              {formatRupiah(effectivePrice)}
            </span>
            {hasDiscount && (
              <Badge className="bg-amber-500 text-white text-xs">
                -{getDiscountPercentage(product.price, product.discountPrice)}%
              </Badge>
            )}
          </div>
          {hasDiscount && (
            <p className="text-gray-400 text-sm line-through">
              {formatRupiah(product.price)}
            </p>
          )}
        </div>

        {/* Discount Countdown */}
        {hasDiscount && countdown && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 text-sm">
            <span className="text-amber-700 font-medium">⏰ Diskon berakhir dalam: </span>
            <span className="text-amber-600 font-bold">{countdown}</span>
          </div>
        )}

        {/* Description */}
        {product.description && (
          <div className="text-gray-600 text-sm leading-relaxed">
            <p className="font-medium text-gray-800 mb-1">Deskripsi</p>
            {product.description}
          </div>
        )}

        {/* Stock Info */}
        <div className="flex items-center gap-2 text-sm">
          <span className="text-gray-500">Stok:</span>
          <span className={outOfStock ? 'text-red-500 font-medium' : 'text-gray-700 font-medium'}>
            {outOfStock ? 'Habis' : `${product.stock} tersedia`}
          </span>
        </div>

        {/* Quantity Selector */}
        {!outOfStock && (
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-500">Jumlah:</span>
            <div className="flex items-center border rounded-lg overflow-hidden">
              <button
                onClick={() => setQty(Math.max(1, qty - 1))}
                className="h-10 w-10 flex items-center justify-center hover:bg-gray-100 transition-colors"
                disabled={qty <= 1}
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="h-10 w-12 flex items-center justify-center text-sm font-medium border-x">
                {qty}
              </span>
              <button
                onClick={() => setQty(Math.min(product.stock, qty + 1))}
                className="h-10 w-10 flex items-center justify-center hover:bg-gray-100 transition-colors"
                disabled={qty >= product.stock}
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Action Bar */}
      <div className="fixed bottom-16 left-0 right-0 bg-white border-t border-gray-200 px-4 py-3 z-30">
        <div className="flex gap-2 max-w-lg mx-auto">
          <Button
            onClick={handleAddToCart}
            disabled={outOfStock}
            className="flex-1 h-11 bg-emerald-600 hover:bg-emerald-700 text-sm"
          >
            <ShoppingCart className="h-4 w-4 mr-2" />
            Tambah ke Keranjang
          </Button>
          <Button
            onClick={handleWhatsAppOrder}
            disabled={outOfStock}
            variant="outline"
            className="h-11 px-3 border-emerald-600 text-emerald-600 hover:bg-emerald-50"
          >
            <MessageCircle className="h-4 w-4" />
          </Button>
          <Button
            onClick={handleShare}
            variant="outline"
            className="h-11 px-3"
          >
            <Share2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
