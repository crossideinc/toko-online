'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { formatRupiah, isDiscountActive } from '@/lib/format'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Plus, Pencil, Trash2, Search } from 'lucide-react'
import { toast } from 'sonner'
import { useState } from 'react'

interface Product {
  id: string
  name: string
  slug: string
  description: string
  categoryId: string
  price: number
  discountPrice: number | null
  discountEndsAt: string | null
  stock: number
  isActive: boolean
  isFeatured: boolean
  imageUrl: string
  category: { id: string; name: string; slug: string }
  createdAt: string
}

interface Category {
  id: string
  name: string
  slug: string
  isActive: boolean
}

export function ProductsView() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [filterCategory, setFilterCategory] = useState<string>('')
  const [showDialog, setShowDialog] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  // Form state
  const [formName, setFormName] = useState('')
  const [formDesc, setFormDesc] = useState('')
  const [formCategoryId, setFormCategoryId] = useState('')
  const [formPrice, setFormPrice] = useState('')
  const [formDiscountPrice, setFormDiscountPrice] = useState('')
  const [formDiscountEndsAt, setFormDiscountEndsAt] = useState('')
  const [formStock, setFormStock] = useState('')
  const [formImageUrl, setFormImageUrl] = useState('')
  const [formIsActive, setFormIsActive] = useState(true)
  const [formIsFeatured, setFormIsFeatured] = useState(false)

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['products-admin', filterCategory, search],
    queryFn: async () => {
      const params = new URLSearchParams()
      params.set('active', 'false')
      if (filterCategory) params.set('category', filterCategory)
      if (search) params.set('search', search)
      const res = await fetch(`/api/products?${params}`)
      return res.json() as Promise<Product[]>
    },
  })

  const { data: categories = [] } = useQuery({
    queryKey: ['categories-all'],
    queryFn: async () => {
      const res = await fetch('/api/categories')
      return res.json() as Promise<Category[]>
    },
  })

  const createMutation = useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) throw new Error('Gagal membuat produk')
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products-admin'] })
      toast.success('Produk berhasil ditambahkan')
      closeDialog()
    },
    onError: () => toast.error('Gagal menambahkan produk'),
  })

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Record<string, unknown> }) => {
      const res = await fetch(`/api/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) throw new Error('Gagal update produk')
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products-admin'] })
      toast.success('Produk berhasil diperbarui')
      closeDialog()
    },
    onError: () => toast.error('Gagal memperbarui produk'),
  })

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Gagal menghapus produk')
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products-admin'] })
      toast.success('Produk berhasil dihapus')
      setDeleteId(null)
    },
    onError: () => toast.error('Gagal menghapus produk'),
  })

  const openCreateDialog = () => {
    setEditingProduct(null)
    setFormName('')
    setFormDesc('')
    setFormCategoryId('')
    setFormPrice('')
    setFormDiscountPrice('')
    setFormDiscountEndsAt('')
    setFormStock('')
    setFormImageUrl('')
    setFormIsActive(true)
    setFormIsFeatured(false)
    setShowDialog(true)
  }

  const openEditDialog = (product: Product) => {
    setEditingProduct(product)
    setFormName(product.name)
    setFormDesc(product.description)
    setFormCategoryId(product.categoryId)
    setFormPrice(product.price.toString())
    setFormDiscountPrice(product.discountPrice?.toString() || '')
    setFormDiscountEndsAt(product.discountEndsAt ? product.discountEndsAt.slice(0, 16) : '')
    setFormStock(product.stock.toString())
    setFormImageUrl(product.imageUrl)
    setFormIsActive(product.isActive)
    setFormIsFeatured(product.isFeatured)
    setShowDialog(true)
  }

  const closeDialog = () => {
    setShowDialog(false)
    setEditingProduct(null)
  }

  const handleSubmit = () => {
    if (!formName || !formCategoryId || !formPrice) {
      toast.error('Nama, kategori, dan harga wajib diisi')
      return
    }

    const data: Record<string, unknown> = {
      name: formName,
      description: formDesc,
      categoryId: formCategoryId,
      price: Number(formPrice),
      discountPrice: formDiscountPrice ? Number(formDiscountPrice) : null,
      discountEndsAt: formDiscountEndsAt ? new Date(formDiscountEndsAt).toISOString() : null,
      stock: Number(formStock) || 0,
      imageUrl: formImageUrl,
      isActive: formIsActive,
      isFeatured: formIsFeatured,
    }

    if (editingProduct) {
      updateMutation.mutate({ id: editingProduct.id, data })
    } else {
      createMutation.mutate(data)
    }
  }

  const toggleActive = (product: Product) => {
    updateMutation.mutate({
      id: product.id,
      data: { isActive: !product.isActive },
    })
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-gray-900">Produk</h1>
        <Button onClick={openCreateDialog} className="bg-emerald-600 hover:bg-emerald-700">
          <Plus className="h-4 w-4 mr-2" />
          Tambah Produk
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Cari produk..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={filterCategory} onValueChange={setFilterCategory}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Semua Kategori" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Kategori</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat.id} value={cat.slug}>
                {cat.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Products Table */}
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr className="text-gray-500">
                  <th className="text-left py-3 px-4 font-medium">Produk</th>
                  <th className="text-left py-3 px-4 font-medium hidden md:table-cell">Kategori</th>
                  <th className="text-left py-3 px-4 font-medium">Harga</th>
                  <th className="text-left py-3 px-4 font-medium hidden sm:table-cell">Stok</th>
                  <th className="text-left py-3 px-4 font-medium">Status</th>
                  <th className="text-right py-3 px-4 font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => {
                  const hasDiscount = isDiscountActive(product.discountPrice, product.discountEndsAt)
                  return (
                    <tr key={product.id} className="border-t hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-500 shrink-0">
                            {product.name.charAt(0)}
                          </div>
                          <span className="font-medium truncate max-w-[150px]">{product.name}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 hidden md:table-cell text-gray-500">
                        {product.category?.name}
                      </td>
                      <td className="py-3 px-4">
                        <div>
                          {hasDiscount ? (
                            <>
                              <span className="text-emerald-600 font-medium">
                                {formatRupiah(product.discountPrice!)}
                              </span>
                              <span className="text-xs text-gray-400 line-through ml-1">
                                {formatRupiah(product.price)}
                              </span>
                            </>
                          ) : (
                            <span>{formatRupiah(product.price)}</span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4 hidden sm:table-cell">
                        <span className={product.stock < 5 ? 'text-red-500 font-medium' : ''}>
                          {product.stock}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <Switch
                          checked={product.isActive}
                          onCheckedChange={() => toggleActive(product)}
                        />
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEditDialog(product)}
                            className="h-8 w-8"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setDeleteId(product.id)}
                            className="h-8 w-8 text-red-500 hover:text-red-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Product Form Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingProduct ? 'Edit Produk' : 'Tambah Produk Baru'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Nama Produk *</Label>
              <Input value={formName} onChange={(e) => setFormName(e.target.value)} placeholder="Nama produk" />
            </div>
            <div>
              <Label>Deskripsi</Label>
              <Textarea value={formDesc} onChange={(e) => setFormDesc(e.target.value)} placeholder="Deskripsi produk" rows={3} />
            </div>
            <div>
              <Label>Kategori *</Label>
              <Select value={formCategoryId} onValueChange={setFormCategoryId}>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih kategori" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Harga (Rp) *</Label>
                <Input type="number" value={formPrice} onChange={(e) => setFormPrice(e.target.value)} placeholder="0" />
              </div>
              <div>
                <Label>Harga Diskon (Rp)</Label>
                <Input type="number" value={formDiscountPrice} onChange={(e) => setFormDiscountPrice(e.target.value)} placeholder="0" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Diskon Berakhir</Label>
                <Input type="datetime-local" value={formDiscountEndsAt} onChange={(e) => setFormDiscountEndsAt(e.target.value)} />
              </div>
              <div>
                <Label>Stok</Label>
                <Input type="number" value={formStock} onChange={(e) => setFormStock(e.target.value)} placeholder="0" />
              </div>
            </div>
            <div>
              <Label>URL Gambar</Label>
              <Input value={formImageUrl} onChange={(e) => setFormImageUrl(e.target.value)} placeholder="https://..." />
            </div>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <Switch checked={formIsActive} onCheckedChange={setFormIsActive} />
                <Label>Aktif</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch checked={formIsFeatured} onCheckedChange={setFormIsFeatured} />
                <Label>Unggulan</Label>
              </div>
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

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Produk?</AlertDialogTitle>
            <AlertDialogDescription>
              Produk akan dinonaktifkan (soft delete). Data tidak akan hilang sepenuhnya.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteId && deleteMutation.mutate(deleteId)}
              className="bg-red-600 hover:bg-red-700"
            >
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
