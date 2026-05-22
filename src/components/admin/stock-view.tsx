'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { formatRupiah } from '@/lib/format'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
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
import { Plus, ChevronDown, ChevronUp, AlertTriangle } from 'lucide-react'
import { toast } from 'sonner'
import { format } from 'date-fns'
import { id as localeId } from 'date-fns/locale'
import { useState } from 'react'

interface Product {
  id: string
  name: string
  stock: number
  price: number
  category: { name: string }
  isActive: boolean
}

interface StockMovement {
  id: string
  productId: string
  type: string
  qty: number
  note: string
  product: { name: string }
  createdAt: string
}

const typeLabels: Record<string, string> = {
  in: 'Masuk',
  out: 'Keluar',
  adjustment: 'Penyesuaian',
}

const typeColors: Record<string, string> = {
  in: 'bg-emerald-100 text-emerald-700',
  out: 'bg-red-100 text-red-700',
  adjustment: 'bg-blue-100 text-blue-700',
}

export function StockView() {
  const queryClient = useQueryClient()
  const [showDialog, setShowDialog] = useState(false)
  const [expandedProduct, setExpandedProduct] = useState<string | null>(null)
  const [formProductId, setFormProductId] = useState('')
  const [formType, setFormType] = useState('in')
  const [formQty, setFormQty] = useState('')
  const [formNote, setFormNote] = useState('')

  const { data: products = [], isLoading: productsLoading } = useQuery({
    queryKey: ['products-admin-stock'],
    queryFn: async () => {
      const res = await fetch('/api/products?active=false')
      return res.json() as Promise<Product[]>
    },
  })

  const { data: movements = [] } = useQuery({
    queryKey: ['stock-movements'],
    queryFn: async () => {
      const res = await fetch('/api/stock-movements')
      return res.json() as Promise<StockMovement[]>
    },
  })

  const createMovementMutation = useMutation({
    mutationFn: async (data: { productId: string; type: string; qty: number; note: string }) => {
      const res = await fetch('/api/stock-movements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Gagal membuat pergerakan stok')
      }
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stock-movements'] })
      queryClient.invalidateQueries({ queryKey: ['products-admin-stock'] })
      toast.success('Stok berhasil diperbarui')
      setShowDialog(false)
      setFormProductId('')
      setFormType('in')
      setFormQty('')
      setFormNote('')
    },
    onError: (err) => toast.error(err.message),
  })

  const handleSubmit = () => {
    if (!formProductId) {
      toast.error('Pilih produk')
      return
    }
    if (!formQty || Number(formQty) <= 0) {
      toast.error('Jumlah harus lebih dari 0')
      return
    }
    createMovementMutation.mutate({
      productId: formProductId,
      type: formType,
      qty: Number(formQty),
      note: formNote,
    })
  }

  const getProductMovements = (productId: string) => {
    return movements.filter((m) => m.productId === productId)
  }

  const lowStockProducts = products.filter((p) => p.stock > 0 && p.stock < 5)
  const outOfStockProducts = products.filter((p) => p.stock <= 0 && p.isActive)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Stok</h1>
        <Button onClick={() => setShowDialog(true)} className="bg-emerald-600 hover:bg-emerald-700">
          <Plus className="h-4 w-4 mr-2" />
          Pergerakan Stok
        </Button>
      </div>

      {/* Low Stock Alerts */}
      {(lowStockProducts.length > 0 || outOfStockProducts.length > 0) && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-2">
          <div className="flex items-center gap-2 text-amber-700 font-medium">
            <AlertTriangle className="h-4 w-4" />
            Peringatan Stok
          </div>
          {outOfStockProducts.length > 0 && (
            <p className="text-sm text-red-600">
              {outOfStockProducts.length} produk stok habis: {outOfStockProducts.map((p) => p.name).join(', ')}
            </p>
          )}
          {lowStockProducts.length > 0 && (
            <p className="text-sm text-amber-600">
              {lowStockProducts.length} produk stok menipis: {lowStockProducts.map((p) => p.name).join(', ')}
            </p>
          )}
        </div>
      )}

      {/* Stock Table */}
      {productsLoading ? (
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
                  <th className="text-left py-3 px-4 font-medium hidden sm:table-cell">Kategori</th>
                  <th className="text-left py-3 px-4 font-medium">Stok</th>
                  <th className="text-left py-3 px-4 font-medium">Status</th>
                  <th className="text-right py-3 px-4 font-medium">Riwayat</th>
                </tr>
              </thead>
              <tbody>
                {products.filter((p) => p.isActive).map((product) => {
                  const productMovements = getProductMovements(product.id)
                  const isExpanded = expandedProduct === product.id
                  return (
                    <>
                      <tr key={product.id} className="border-t hover:bg-gray-50">
                        <td className="py-3 px-4 font-medium">{product.name}</td>
                        <td className="py-3 px-4 hidden sm:table-cell text-gray-500">{product.category?.name}</td>
                        <td className="py-3 px-4">
                          <span className={product.stock < 5 ? 'text-red-500 font-bold' : 'font-medium'}>
                            {product.stock}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          {product.stock <= 0 ? (
                            <Badge variant="destructive" className="text-xs">Habis</Badge>
                          ) : product.stock < 5 ? (
                            <Badge className="text-xs bg-amber-100 text-amber-700">Menipis</Badge>
                          ) : (
                            <Badge className="text-xs bg-emerald-100 text-emerald-700">Tersedia</Badge>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setExpandedProduct(isExpanded ? null : product.id)}
                            className="h-8 w-8"
                          >
                            {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                          </Button>
                        </td>
                      </tr>
                      {isExpanded && (
                        <tr key={`${product.id}-movements`}>
                          <td colSpan={5} className="px-4 py-2 bg-gray-50">
                            {productMovements.length === 0 ? (
                              <p className="text-xs text-gray-400 py-2">Tidak ada riwayat pergerakan stok</p>
                            ) : (
                              <div className="space-y-1">
                                {productMovements.slice(0, 10).map((m) => (
                                  <div key={m.id} className="flex items-center justify-between text-xs py-1">
                                    <div className="flex items-center gap-2">
                                      <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${typeColors[m.type]}`}>
                                        {typeLabels[m.type]}
                                      </span>
                                      <span className="text-gray-600">{m.note || '-'}</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                      <span className={m.type === 'in' ? 'text-emerald-600' : m.type === 'out' ? 'text-red-500' : 'text-blue-600'}>
                                        {m.type === 'in' ? '+' : m.type === 'out' ? '-' : '='}{m.qty}
                                      </span>
                                      <span className="text-gray-400">
                                        {format(new Date(m.createdAt), 'dd MMM HH:mm', { locale: localeId })}
                                      </span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </td>
                        </tr>
                      )}
                    </>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Stock Movement Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Pergerakan Stok</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Produk *</Label>
              <Select value={formProductId} onValueChange={setFormProductId}>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih produk" />
                </SelectTrigger>
                <SelectContent>
                  {products.filter((p) => p.isActive).map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name} (Stok: {p.stock})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Tipe *</Label>
                <Select value={formType} onValueChange={setFormType}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="in">Masuk</SelectItem>
                    <SelectItem value="out">Keluar</SelectItem>
                    <SelectItem value="adjustment">Penyesuaian</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>{formType === 'adjustment' ? 'Stok Baru' : 'Jumlah'} *</Label>
                <Input
                  type="number"
                  value={formQty}
                  onChange={(e) => setFormQty(e.target.value)}
                  placeholder="0"
                />
              </div>
            </div>
            <div>
              <Label>Catatan</Label>
              <Input value={formNote} onChange={(e) => setFormNote(e.target.value)} placeholder="Catatan opsional" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)}>Batal</Button>
            <Button
              onClick={handleSubmit}
              disabled={createMovementMutation.isPending}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              {createMovementMutation.isPending ? 'Menyimpan...' : 'Simpan'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
