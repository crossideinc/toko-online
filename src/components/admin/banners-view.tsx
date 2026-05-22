'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Plus, Pencil, Image as ImageIcon } from 'lucide-react'
import { toast } from 'sonner'
import { useState } from 'react'

interface Banner {
  id: string
  imageUrl: string
  title: string
  targetType: string
  targetValue: string
  sortOrder: number
  isActive: boolean
  createdAt: string
}

export function BannersView() {
  const queryClient = useQueryClient()
  const [showDialog, setShowDialog] = useState(false)
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null)
  const [formImageUrl, setFormImageUrl] = useState('')
  const [formTitle, setFormTitle] = useState('')
  const [formTargetType, setFormTargetType] = useState('none')
  const [formTargetValue, setFormTargetValue] = useState('')
  const [formSortOrder, setFormSortOrder] = useState('0')
  const [formIsActive, setFormIsActive] = useState(true)

  const { data: banners = [], isLoading } = useQuery({
    queryKey: ['banners-all'],
    queryFn: async () => {
      const res = await fetch('/api/banners')
      return res.json() as Promise<Banner[]>
    },
  })

  const activeBanners = banners.filter((b) => b.isActive)

  const createMutation = useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      const res = await fetch('/api/banners', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) throw new Error('Gagal membuat banner')
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['banners-all'] })
      toast.success('Banner berhasil ditambahkan')
      closeDialog()
    },
    onError: () => toast.error('Gagal menambahkan banner'),
  })

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Record<string, unknown> }) => {
      const res = await fetch(`/api/banners/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) throw new Error('Gagal update banner')
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['banners-all'] })
      toast.success('Banner berhasil diperbarui')
      closeDialog()
    },
    onError: () => toast.error('Gagal memperbarui banner'),
  })

  const openCreateDialog = () => {
    setEditingBanner(null)
    setFormImageUrl('')
    setFormTitle('')
    setFormTargetType('none')
    setFormTargetValue('')
    setFormSortOrder('0')
    setFormIsActive(true)
    setShowDialog(true)
  }

  const openEditDialog = (banner: Banner) => {
    setEditingBanner(banner)
    setFormImageUrl(banner.imageUrl)
    setFormTitle(banner.title)
    setFormTargetType(banner.targetType)
    setFormTargetValue(banner.targetValue)
    setFormSortOrder(banner.sortOrder.toString())
    setFormIsActive(banner.isActive)
    setShowDialog(true)
  }

  const closeDialog = () => {
    setShowDialog(false)
    setEditingBanner(null)
  }

  const handleSubmit = () => {
    if (!formImageUrl) {
      toast.error('URL gambar wajib diisi')
      return
    }

    if (formIsActive && !editingBanner && activeBanners.length >= 5) {
      toast.error('Maksimal 5 banner aktif')
      return
    }

    const data: Record<string, unknown> = {
      imageUrl: formImageUrl,
      title: formTitle,
      targetType: formTargetType,
      targetValue: formTargetValue,
      sortOrder: Number(formSortOrder),
      isActive: formIsActive,
    }

    if (editingBanner) {
      updateMutation.mutate({ id: editingBanner.id, data })
    } else {
      createMutation.mutate(data)
    }
  }

  const toggleActive = (banner: Banner) => {
    if (!banner.isActive && activeBanners.length >= 5) {
      toast.error('Maksimal 5 banner aktif')
      return
    }
    updateMutation.mutate({ id: banner.id, data: { isActive: !banner.isActive } })
  }

  const targetLabels: Record<string, string> = {
    none: 'Tidak ada',
    product: 'Produk',
    category: 'Kategori',
    url: 'URL',
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Banner</h1>
          <p className="text-sm text-gray-500">{activeBanners.length}/5 banner aktif</p>
        </div>
        <Button onClick={openCreateDialog} className="bg-emerald-600 hover:bg-emerald-700">
          <Plus className="h-4 w-4 mr-2" />
          Tambah Banner
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-40 w-full rounded-xl" />
          ))}
        </div>
      ) : banners.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
          <ImageIcon className="h-12 w-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">Belum ada banner</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {banners.map((banner) => (
            <Card key={banner.id} className="overflow-hidden">
              <div className="aspect-[2/1] bg-gray-100 relative">
                {banner.imageUrl ? (
                  <img
                    src={banner.imageUrl}
                    alt={banner.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none'
                    }}
                  />
                ) : null}
                <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-r from-emerald-500/60 to-emerald-600/40">
                  <span className="text-white font-bold text-lg px-4 text-center">{banner.title || 'Banner'}</span>
                </div>
              </div>
              <CardContent className="p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{banner.title || 'Tanpa judul'}</span>
                  <Switch checked={banner.isActive} onCheckedChange={() => toggleActive(banner)} />
                </div>
                <div className="text-xs text-gray-500 space-y-0.5">
                  <p>Target: {targetLabels[banner.targetType] || banner.targetType}</p>
                  {banner.targetValue && <p>Nilai: {banner.targetValue}</p>}
                  <p>Urutan: {banner.sortOrder}</p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => openEditDialog(banner)}
                  className="w-full"
                >
                  <Pencil className="h-3 w-3 mr-1" />
                  Edit
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Banner Form Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingBanner ? 'Edit Banner' : 'Tambah Banner Baru'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>URL Gambar *</Label>
              <Input value={formImageUrl} onChange={(e) => setFormImageUrl(e.target.value)} placeholder="https://..." />
            </div>
            <div>
              <Label>Judul</Label>
              <Input value={formTitle} onChange={(e) => setFormTitle(e.target.value)} placeholder="Judul banner" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Tipe Target</Label>
                <Select value={formTargetType} onValueChange={setFormTargetType}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Tidak ada</SelectItem>
                    <SelectItem value="product">Produk</SelectItem>
                    <SelectItem value="category">Kategori</SelectItem>
                    <SelectItem value="url">URL</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Nilai Target</Label>
                <Input
                  value={formTargetValue}
                  onChange={(e) => setFormTargetValue(e.target.value)}
                  placeholder={formTargetType === 'category' ? 'slug-kategori' : formTargetType === 'product' ? 'id-produk' : 'url'}
                  disabled={formTargetType === 'none'}
                />
              </div>
            </div>
            <div>
              <Label>Urutan</Label>
              <Input type="number" value={formSortOrder} onChange={(e) => setFormSortOrder(e.target.value)} />
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={formIsActive} onCheckedChange={setFormIsActive} />
              <Label>Aktif</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog}>Batal</Button>
            <Button
              onClick={handleSubmit}
              disabled={createMutation.isPending || updateMutation.isPending}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              {(createMutation.isPending || updateMutation.isPending) ? 'Menyimpan...' : 'Simpan'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
