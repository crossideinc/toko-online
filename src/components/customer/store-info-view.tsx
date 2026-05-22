'use client'

import { useQuery } from '@tanstack/react-query'
import { formatRupiah, formatDistance } from '@/lib/format'
import { MapPin, Clock, Phone, Truck } from 'lucide-react'

export function StoreInfoView() {
  const { data: storeSettings, isLoading } = useQuery({
    queryKey: ['store-settings'],
    queryFn: async () => {
      const res = await fetch('/api/store-settings')
      return res.json()
    },
  })

  if (isLoading) {
    return (
      <div className="p-4 space-y-4">
        <div className="h-40 bg-gray-100 rounded-xl animate-pulse" />
        <div className="h-6 w-48 bg-gray-100 rounded animate-pulse" />
        <div className="h-20 bg-gray-100 rounded-xl animate-pulse" />
      </div>
    )
  }

  if (!storeSettings) return null

  const isOpenNow = () => {
    if (storeSettings.isOpenOverride !== null && storeSettings.isOpenOverride !== undefined) {
      return storeSettings.isOpenOverride
    }
    const now = new Date()
    const hours = now.getHours()
    const minutes = now.getMinutes()
    const currentTime = hours * 60 + minutes
    const [openH, openM] = storeSettings.openTime.split(':').map(Number)
    const [closeH, closeM] = storeSettings.closeTime.split(':').map(Number)
    const openTime = openH * 60 + openM
    const closeTime = closeH * 60 + closeM
    return currentTime >= openTime && currentTime <= closeTime
  }

  const storeOpen = isOpenNow()

  return (
    <div className="p-4 space-y-4">
      {/* Store Header */}
      <div className="bg-emerald-600 rounded-xl p-6 text-white text-center">
        <div className="w-20 h-20 rounded-full bg-white/20 mx-auto flex items-center justify-center mb-3 text-3xl font-bold">
          {storeSettings.storeName?.charAt(0) || 'T'}
        </div>
        <h2 className="text-xl font-bold">{storeSettings.storeName}</h2>
        <div className={`inline-flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full text-sm font-medium ${
          storeOpen ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'
        }`}>
          <div className={`w-2 h-2 rounded-full ${storeOpen ? 'bg-white' : 'bg-white/70'}`} />
          {storeOpen ? 'Buka' : 'Tutup'}
        </div>
      </div>

      {/* Address */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div className="flex items-start gap-3">
          <MapPin className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-gray-800">Alamat</p>
            <p className="text-sm text-gray-600 mt-1">{storeSettings.address || 'Belum diatur'}</p>
          </div>
        </div>
      </div>

      {/* Operating Hours */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div className="flex items-start gap-3">
          <Clock className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-gray-800">Jam Operasional</p>
            <p className="text-sm text-gray-600 mt-1">
              {storeSettings.openTime} - {storeSettings.closeTime} WIB
            </p>
          </div>
        </div>
      </div>

      {/* WhatsApp */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div className="flex items-start gap-3">
          <Phone className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-gray-800">WhatsApp</p>
            <a
              href={`https://wa.me/${storeSettings.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-emerald-600 hover:underline mt-1 block"
            >
              +{storeSettings.whatsappNumber}
            </a>
          </div>
        </div>
      </div>

      {/* Delivery Info */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div className="flex items-start gap-3">
          <Truck className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-gray-800">Info Pengiriman</p>
            <p className="text-sm text-gray-600 mt-1">
              Ongkir: {formatRupiah(storeSettings.shippingRatePerKm)}/km
            </p>
            <p className="text-sm text-gray-600">
              Jangkauan: {formatDistance(storeSettings.shippingMaxRadiusKm)}
            </p>
          </div>
        </div>
      </div>

      {/* Location */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div className="flex items-start gap-3">
          <MapPin className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-gray-800">Lokasi</p>
            <p className="text-sm text-gray-500 mt-1">
              Lat: {storeSettings.latitude}, Lng: {storeSettings.longitude}
            </p>
            <a
              href={`https://www.google.com/maps?q=${storeSettings.latitude},${storeSettings.longitude}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-emerald-600 hover:underline mt-1 inline-block"
            >
              Buka di Google Maps →
            </a>
          </div>
        </div>
      </div>

      {/* Payment Info */}
      {storeSettings.paymentInfo && (
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <p className="font-medium text-gray-800 mb-2">Informasi Pembayaran</p>
          <pre className="text-sm text-gray-600 whitespace-pre-wrap font-sans">
            {storeSettings.paymentInfo}
          </pre>
        </div>
      )}
    </div>
  )
}
