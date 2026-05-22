'use client'

import { useCartStore } from '@/lib/stores/cart-store'
import { useAppStore } from '@/lib/stores/app-store'
import { formatRupiah, isDiscountActive } from '@/lib/format'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Textarea } from '@/components/ui/textarea'
import { ArrowLeft, MapPin, Loader2, AlertTriangle } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useState } from 'react'

interface ShippingResult {
  distanceKm: number
  shippingFee: number
  maxRadius: number
  isWithinRadius: boolean
}

export function CheckoutView() {
  const { items, getSubtotal, getDiscountTotal, getTotal, clearCart } = useCartStore()
  const { setCustomerView } = useAppStore()

  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [customerAddress, setCustomerAddress] = useState('')
  const [deliveryType, setDeliveryType] = useState('delivery')
  const [customerLat, setCustomerLat] = useState<number | null>(null)
  const [customerLng, setCustomerLng] = useState<number | null>(null)
  const [shippingResult, setShippingResult] = useState<ShippingResult | null>(null)
  const [locating, setLocating] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const { data: storeSettings } = useQuery({
    queryKey: ['store-settings'],
    queryFn: async () => {
      const res = await fetch('/api/store-settings')
      return res.json()
    },
  })

  const subtotal = getSubtotal()
  const discountTotal = getDiscountTotal()
  const itemTotal = getTotal()
  const shippingFee = deliveryType === 'delivery' ? (shippingResult?.isWithinRadius ? shippingResult.shippingFee : 0) : 0
  const grandTotal = itemTotal + shippingFee

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Browser Anda tidak mendukung GPS')
      return
    }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude
        const lng = position.coords.longitude
        setCustomerLat(lat)
        setCustomerLng(lng)
        try {
          const res = await fetch('/api/shipping/calculate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ customerLat: lat, customerLng: lng }),
          })
          const data = await res.json()
          setShippingResult(data)
          if (!data.isWithinRadius) {
            toast.warning(`Lokasi di luar jangkauan pengiriman (maks ${data.maxRadius} km)`)
          }
        } catch {
          toast.error('Gagal menghitung ongkir')
        }
        setLocating(false)
      },
      (error) => {
        setLocating(false)
        if (error.code === error.PERMISSION_DENIED) {
          toast.error('Izin lokasi ditolak. Aktifkan GPS untuk menghitung ongkir.')
        } else {
          toast.error('Gagal mendapatkan lokasi')
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  const handleSubmit = async () => {
    if (!customerName.trim()) {
      toast.error('Nama pelanggan wajib diisi')
      return
    }
    if (!customerAddress.trim()) {
      toast.error('Alamat wajib diisi')
      return
    }
    if (items.length === 0) {
      toast.error('Keranjang belanja kosong')
      return
    }
    if (deliveryType === 'delivery' && shippingResult && !shippingResult.isWithinRadius) {
      toast.error('Lokasi di luar jangkauan pengiriman')
      return
    }

    setSubmitting(true)
    try {
      const orderItems = items.map((item) => ({
        productId: item.productId,
        qty: item.qty,
      }))

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          customerAddress: customerAddress.trim(),
          customerLatitude: customerLat,
          customerLongitude: customerLng,
          deliveryType,
          distanceKm: shippingResult?.distanceKm ?? 0,
          shippingFee,
          items: orderItems,
        }),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Gagal membuat pesanan')
      }

      const data = await res.json()

      // Open WhatsApp
      if (data.waUrl) {
        window.open(data.waUrl, '_blank')
      }

      clearCart()
      toast.success('Pesanan berhasil dikirim!')
      setCustomerView('home')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal membuat pesanan')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="pb-36">
      <div className="px-4 pt-3">
        <button
          onClick={() => setCustomerView('cart')}
          className="flex items-center gap-1 text-sm text-gray-600 hover:text-emerald-600 transition-colors min-h-[44px]"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Keranjang
        </button>
        <h2 className="text-lg font-bold text-gray-900 mt-1">Checkout</h2>
      </div>

      <div className="px-4 mt-4 space-y-5">
        {/* Customer Info */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 space-y-3">
          <h3 className="font-semibold text-gray-800">Data Pelanggan</h3>
          <div className="space-y-2">
            <div>
              <Label htmlFor="name">Nama *</Label>
              <Input
                id="name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Nama lengkap"
                className="h-11"
              />
            </div>
            <div>
              <Label htmlFor="phone">No. Telepon</Label>
              <Input
                id="phone"
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="08xxxxxxxxxx"
                className="h-11"
              />
            </div>
            <div>
              <Label htmlFor="address">Alamat *</Label>
              <Textarea
                id="address"
                value={customerAddress}
                onChange={(e) => setCustomerAddress(e.target.value)}
                placeholder="Alamat lengkap pengiriman"
                rows={3}
              />
            </div>
          </div>
        </div>

        {/* Delivery Type */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 space-y-3">
          <h3 className="font-semibold text-gray-800">Jenis Pengiriman</h3>
          <RadioGroup value={deliveryType} onValueChange={setDeliveryType}>
            <div className="flex items-center space-x-2 p-3 rounded-lg hover:bg-gray-50">
              <RadioGroupItem value="delivery" id="delivery" />
              <Label htmlFor="delivery" className="flex-1 cursor-pointer">
                <span className="font-medium">Antar ke Alamat</span>
                <span className="block text-xs text-gray-500">Ongkir dihitung berdasarkan jarak</span>
              </Label>
            </div>
            <div className="flex items-center space-x-2 p-3 rounded-lg hover:bg-gray-50">
              <RadioGroupItem value="pickup" id="pickup" />
              <Label htmlFor="pickup" className="flex-1 cursor-pointer">
                <span className="font-medium">Ambil Sendiri</span>
                <span className="block text-xs text-gray-500">Gratis ongkir, ambil di toko</span>
              </Label>
            </div>
          </RadioGroup>
        </div>

        {/* GPS Location (only for delivery) */}
        {deliveryType === 'delivery' && (
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 space-y-3">
            <h3 className="font-semibold text-gray-800">Lokasi Pengiriman</h3>
            <Button
              variant="outline"
              onClick={handleGetLocation}
              disabled={locating}
              className="w-full h-11 border-dashed border-emerald-300 text-emerald-600 hover:bg-emerald-50"
            >
              {locating ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <MapPin className="h-4 w-4 mr-2" />
              )}
              {locating ? 'Mencari lokasi...' : 'Deteksi Lokasi GPS'}
            </Button>

            {shippingResult && (
              <div className={`rounded-lg p-3 text-sm ${shippingResult.isWithinRadius ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                <p className="font-medium">
                  Jarak: {shippingResult.distanceKm} km
                </p>
                {shippingResult.isWithinRadius ? (
                  <p>Ongkir: {formatRupiah(shippingResult.shippingFee)}</p>
                ) : (
                  <div className="flex items-center gap-1 mt-1">
                    <AlertTriangle className="h-4 w-4" />
                    <p>Lokasi di luar jangkauan (maks {shippingResult.maxRadius} km)</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Order Summary */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 space-y-3">
          <h3 className="font-semibold text-gray-800">Ringkasan Pesanan</h3>
          <div className="space-y-2">
            {items.map((item) => {
              const hasDiscount = isDiscountActive(item.discountPrice, item.discountEndsAt)
              const effectivePrice = hasDiscount ? item.discountPrice! : item.price
              return (
                <div key={item.productId} className="flex justify-between text-sm">
                  <span className="text-gray-600 truncate max-w-[60%]">
                    {item.name} x{item.qty}
                  </span>
                  <span className="text-gray-800 font-medium">
                    {formatRupiah(effectivePrice * item.qty)}
                  </span>
                </div>
              )
            })}
          </div>
          <div className="border-t pt-2 space-y-1">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Subtotal</span>
              <span>{formatRupiah(subtotal)}</span>
            </div>
            {discountTotal > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-amber-600">Diskon</span>
                <span className="text-amber-600">-{formatRupiah(discountTotal)}</span>
              </div>
            )}
            {shippingFee > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Ongkir</span>
                <span>{formatRupiah(shippingFee)}</span>
              </div>
            )}
            <div className="flex justify-between text-base font-bold pt-1">
              <span>Grand Total</span>
              <span className="text-emerald-600">{formatRupiah(grandTotal)}</span>
            </div>
          </div>
        </div>

        {/* Payment Info */}
        {storeSettings?.paymentInfo && (
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 space-y-2">
            <h3 className="font-semibold text-gray-800">Informasi Pembayaran</h3>
            <pre className="text-sm text-gray-600 whitespace-pre-wrap font-sans">
              {storeSettings.paymentInfo}
            </pre>
          </div>
        )}
      </div>

      {/* Bottom Action */}
      <div className="fixed bottom-16 left-0 right-0 bg-white border-t border-gray-200 px-4 py-3 z-30">
        <div className="max-w-lg mx-auto">
          <Button
            onClick={handleSubmit}
            disabled={submitting}
            className="w-full h-12 bg-emerald-600 hover:bg-emerald-700 text-base font-semibold"
          >
            {submitting ? (
              <Loader2 className="h-5 w-5 mr-2 animate-spin" />
            ) : null}
            Kirim Pesanan via WhatsApp
          </Button>
        </div>
      </div>
    </div>
  )
}
