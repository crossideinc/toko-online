'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Plus, Pencil } from 'lucide-react'
import { toast } from 'sonner'
import { useState } from 'react'

interface Category {
  id: string
  name: string
  slug: string
  isActive: boolean
  _count?: { products: number }
  createdAt: string
}

export function CategoriesView() {
  const queryClient = useQueryClient()
  const [showDialog, setShowDialog] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [formName, setFormName] = useState('')
  const [formSlug, setFormSlug] = useState('')
  const [formIsActive, setFormIsActive] = useState(true)

  const { data: categories = [], isLoading } = useQuery({
    queryKey: ['categories-all'],
    queryFn: async () => {
      const res = await fetch('/api/categories')
      return res.json() as Promise<Category[]>
    },
  })

  const createMutation = useMutation({
    mutationFn: async (data: { name: string; slug?: string; isActive: boolean }) => {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Gagal membuat kategori')
      }
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories-all'] })
      toast.success('Kategori berhasil ditambahkan')
      closeDialog()
    },
    onError: (err) => toast.error(err.message),
  })

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: { name?: string; slug?: string; isActive?: boolean } }) => {
      const res = await fetch(`/api/categories/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Gagal update kategori')
      }
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories-all'] })
      toast.success('Kategori berhasil diperbarui')
      closeDialog()
    },
    onError: (err) => toast.error(err.message),
  })

  const openCreateDialog = () => {
    setEditingCategory(null)
    setFormName('')
    setFormSlug('')
    setFormIsActive(true)
    setShowDialog(true)
  }

  const openEditDialog = (cat: Category) => {
    setEditingCategory(cat)
    setFormName(cat.name)
    setFormSlug(cat.slug)
    setFormIsActive(cat.isActive)
    setShowDialog(true)
  }

  const closeDialog = () => {
    setShowDialog(false)
    setEditingCategory(null)
  }

  const handleSubmit = () => {
    if (!formName) {
      toast.error('Nama kategori wajib diisi')
      return
    }

    if (editingCategory) {
      updateMutation.mutate({
        id: editingCategory.id,
        data: { name: formName, slug: formSlug || undefined, isActive: formIsActive },
      })
    } else {
      createMutation.mutate({ name: formName, slug: formSlug || undefined, isActive: formIsActive })
    }
  }

  const toggleActive = (cat: Category) => {
    updateMutation.mutate({ id: cat.id, data: { isActive: !cat.isActive } })
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Kategori</h1>
        <Button onClick={openCreateDialog} className="bg-emerald-600 hover:bg-emerald-700">
          <Plus className="h-4 w-4 mr-2" />
          Tambah Kategori
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr className="text-gray-500">
                <th className="text-left py-3 px-4 font-medium">Nama</th>
                <th className="text-left py-3 px-4 font-medium hidden sm:table-cell">Slug</th>
                <th className="text-left py-3 px-4 font-medium hidden sm:table-cell">Produk</th>
                <th className="text-left py-3 px-4 font-medium">Status</th>
                <th className="text-right py-3 px-4 font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => (
                <tr key={cat.id} className="border-t hover:bg-gray-50">
                  <td className="py-3 px-4 font-medium">{cat.name}</td>
                  <td className="py-3 px-4 hidden sm:table-cell text-gray-500 font-mono text-xs">{cat.slug}</td>
                  <td className="py-3 px-4 hidden sm:table-cell text-gray-500">{cat._count?.products ?? 0}</td>
                  <td className="py-3 px-4">
                    <Switch checked={cat.isActive} onCheckedChange={() => toggleActive(cat)} />
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Button variant="ghost" size="icon" onClick={() => openEditDialog(cat)} className="h-8 w-8">
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Category Form Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingCategory ? 'Edit Kategori' : 'Tambah Kategori Baru'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Nama Kategori *</Label>
              <Input value={formName} onChange={(e) => setFormName(e.target.value)} placeholder="Nama kategori" />
            </div>
            <div>
              <Label>Slug (opsional)</Label>
              <Input value={formSlug} onChange={(e) => setFormSlug(e.target.value)} placeholder="slug-kategori" />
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
