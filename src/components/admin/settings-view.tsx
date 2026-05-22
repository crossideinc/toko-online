'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Skeleton } from '@/components/ui/skeleton'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Loader2, Save } from 'lucide-react'
import { toast } from 'sonner'
import { useState } from 'react'

interface StoreSettings {
  id: string
  storeName: string
  logoUrl: string
  address: string
  latitude: number
  longitude: number
  whatsappNumber: string
  shippingRatePerKm: number
  shippingMaxRadiusKm: number
  openTime: string
  closeTime: string
  isOpenOverride: boolean | null
  paymentInfo: string
}

function SettingsForm({ settings }: { settings: StoreSettings }) {
  const queryClient = useQueryClient()

  const [form, setForm] = useState({
    storeName: settings.storeName || '',
    logoUrl: settings.logoUrl || '',
    address: settings.address || '',
    latitude: settings.latitude?.toString() || '',
    longitude: settings.longitude?.toString() || '',
    whatsappNumber: settings.whatsappNumber || '',
    shippingRatePerKm: settings.shippingRatePerKm?.toString() || '',
    shippingMaxRadiusKm: settings.shippingMaxRadiusKm?.toString() || '',
    openTime: settings.openTime || '',
    closeTime: settings.closeTime || '',
    isOpenOverride: settings.isOpenOverride,
    paymentInfo: settings.paymentInfo || '',
  })

  const updateMutation = useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      const res = await fetch('/api/store-settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) throw new Error('Gagal menyimpan pengaturan')
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['store-settings'] })
      toast.success('Pengaturan berhasil disimpan')
    },
    onError: () => toast.error('Gagal menyimpan pengaturan'),
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    updateMutation.mutate({
      storeName: form.storeName,
      logoUrl: form.logoUrl,
      address: form.address,
      latitude: Number(form.latitude),
      longitude: Number(form.longitude),
      whatsappNumber: form.whatsappNumber,
      shippingRatePerKm: Number(form.shippingRatePerKm),
      shippingMaxRadiusKm: Number(form.shippingMaxRadiusKm),
      openTime: form.openTime,
      closeTime: form.closeTime,
      isOpenOverride: form.isOpenOverride,
      paymentInfo: form.paymentInfo,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Store Info */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Informasi Toko</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Nama Toko</Label>
              <Input
                value={form.storeName}
                onChange={(e) => setForm({ ...form, storeName: e.target.value })}
                placeholder="Nama toko"
              />
            </div>
            <div>
              <Label>Logo URL</Label>
              <Input
                value={form.logoUrl}
                onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
                placeholder="https://..."
              />
            </div>
          </div>
          <div>
            <Label>Alamat</Label>
            <Textarea
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="Alamat lengkap toko"
              rows={2}
            />
          </div>
        </CardContent>
      </Card>

      {/* Location */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Lokasi & GPS</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Latitude</Label>
              <Input
                type="number"
                step="any"
                value={form.latitude}
                onChange={(e) => setForm({ ...form, latitude: e.target.value })}
                placeholder="-6.2088"
              />
            </div>
            <div>
              <Label>Longitude</Label>
              <Input
                type="number"
                step="any"
                value={form.longitude}
                onChange={(e) => setForm({ ...form, longitude: e.target.value })}
                placeholder="106.8456"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* WhatsApp & Shipping */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">WhatsApp & Pengiriman</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Nomor WhatsApp</Label>
            <Input
              value={form.whatsappNumber}
              onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
              placeholder="6281234567890"
            />
            <p className="text-xs text-gray-400 mt-1">Format: 628xxx (tanpa + atau 0)</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Ongkir per KM (Rp)</Label>
              <Input
                type="number"
                value={form.shippingRatePerKm}
                onChange={(e) => setForm({ ...form, shippingRatePerKm: e.target.value })}
                placeholder="5000"
              />
            </div>
            <div>
              <Label>Maks Jarak (KM)</Label>
              <Input
                type="number"
                value={form.shippingMaxRadiusKm}
                onChange={(e) => setForm({ ...form, shippingMaxRadiusKm: e.target.value })}
                placeholder="10"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Operating Hours */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Jam Operasional</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Jam Buka</Label>
              <Input
                type="time"
                value={form.openTime}
                onChange={(e) => setForm({ ...form, openTime: e.target.value })}
              />
            </div>
            <div>
              <Label>Jam Tutup</Label>
              <Input
                type="time"
                value={form.closeTime}
                onChange={(e) => setForm({ ...form, closeTime: e.target.value })}
              />
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Switch
                checked={form.isOpenOverride === true}
                onCheckedChange={(checked) =>
                  setForm({ ...form, isOpenOverride: checked ? true : null })
                }
              />
              <Label className="text-sm">Paksa Buka</Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                checked={form.isOpenOverride === false}
                onCheckedChange={(checked) =>
                  setForm({ ...form, isOpenOverride: checked ? false : null })
                }
              />
              <Label className="text-sm">Paksa Tutup</Label>
            </div>
            {form.isOpenOverride === null && (
              <span className="text-xs text-gray-400">Otomatis (berdasarkan jam)</span>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Payment Info */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Informasi Pembayaran</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            value={form.paymentInfo}
            onChange={(e) => setForm({ ...form, paymentInfo: e.target.value })}
            placeholder="Informasi rekening/pembayaran"
            rows={4}
          />
        </CardContent>
      </Card>

      {/* Submit */}
      <div className="flex justify-end">
        <Button
          type="submit"
          disabled={updateMutation.isPending}
          className="bg-emerald-600 hover:bg-emerald-700 min-w-[140px]"
        >
          {updateMutation.isPending ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Save className="h-4 w-4 mr-2" />
          )}
          Simpan
        </Button>
      </div>
    </form>
  )
}

export function SettingsView() {
  const { data: settings, isLoading } = useQuery({
    queryKey: ['store-settings'],
    queryFn: async () => {
      const res = await fetch('/api/store-settings')
      return res.json() as Promise<StoreSettings>
    },
  })

  if (isLoading || !settings) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-96 w-full" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Pengaturan Toko</h1>
      <SettingsForm key={settings.id} settings={settings} />
    </div>
  )
}
