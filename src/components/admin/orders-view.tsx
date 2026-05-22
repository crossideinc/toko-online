'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { formatRupiah } from '@/lib/format'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Eye, Truck, Check, X, Printer } from 'lucide-react'
import { toast } from 'sonner'
import { format } from 'date-fns'
import { id as localeId } from 'date-fns/locale'
import { useState } from 'react'

interface OrderItem {
  id: string
  productId: string
  productNameSnapshot: string
  qty: number
  unitPrice: number
  unitDiscountPrice: number | null
  lineTotal: number
  product: { name: string; imageUrl: string } | null
}

interface Order {
  id: string
  orderCode: string
  customerName: string
  customerPhone: string
  customerAddress: string
  deliveryType: string
  distanceKm: number
  shippingFee: number
  subtotal: number
  discountTotal: number
  grandTotal: number
  status: string
  waMessage: string
  items: OrderItem[]
  createdAt: string
}

const statusLabels: Record<string, string> = {
  pending: 'Pending',
  confirmed: 'Dikonfirmasi',
  delivered: 'Dikirim',
  cancelled: 'Dibatalkan',
}

const statusColors: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700',
  confirmed: 'bg-emerald-100 text-emerald-700',
  delivered: 'bg-blue-100 text-blue-700',
  cancelled: 'bg-red-100 text-red-700',
}

export function OrdersView() {
  const queryClient = useQueryClient()
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['orders-admin', statusFilter],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (statusFilter !== 'all') params.set('status', statusFilter)
      const res = await fetch(`/api/orders?${params}`)
      return res.json() as Promise<Order[]>
    },
  })

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const res = await fetch(`/api/orders/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      if (!res.ok) throw new Error('Gagal update status')
      return res.json()
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['orders-admin'] })
      toast.success(`Status pesanan diperbarui`)
      if (selectedOrder?.id === variables.id) {
        setSelectedOrder((prev) => prev ? { ...prev, status: variables.status } : null)
      }
    },
    onError: () => toast.error('Gagal memperbarui status'),
  })

  const handlePrint = (order: Order) => {
    const printContent = `
      <html>
        <head><title>Struk - ${order.orderCode}</title>
        <style>
          body { font-family: monospace; max-width: 300px; margin: 0 auto; padding: 10px; font-size: 12px; }
          .header { text-align: center; border-bottom: 1px dashed #000; padding-bottom: 8px; margin-bottom: 8px; }
          .item { display: flex; justify-content: space-between; margin: 2px 0; }
          .total { border-top: 1px dashed #000; padding-top: 8px; margin-top: 8px; }
          .grand-total { font-weight: bold; font-size: 14px; }
        </style>
        </head>
        <body>
          <div class="header">
            <h3 style="margin:0">TOKO SEJAHTERA</h3>
            <p style="margin:2px 0">Struk Pesanan</p>
            <p style="margin:2px 0">${order.orderCode}</p>
          </div>
          <p><strong>Pelanggan:</strong> ${order.customerName}</p>
          <p><strong>Alamat:</strong> ${order.customerAddress}</p>
          ${order.customerPhone ? `<p><strong>Telp:</strong> ${order.customerPhone}</p>` : ''}
          <p><strong>Pengiriman:</strong> ${order.deliveryType === 'delivery' ? 'Antar' : 'Ambil Sendiri'}</p>
          <hr style="border:none;border-top:1px dashed #000;margin:8px 0">
          ${order.items.map((item) => `
            <div class="item"><span>${item.productNameSnapshot} x${item.qty}</span><span>${formatRupiah(item.lineTotal)}</span></div>
          `).join('')}
          <div class="total">
            <div class="item"><span>Subtotal</span><span>${formatRupiah(order.subtotal)}</span></div>
            ${order.discountTotal > 0 ? `<div class="item"><span>Diskon</span><span>-${formatRupiah(order.discountTotal)}</span></div>` : ''}
            ${order.shippingFee > 0 ? `<div class="item"><span>Ongkir</span><span>${formatRupiah(order.shippingFee)}</span></div>` : ''}
            <div class="item grand-total"><span>TOTAL</span><span>${formatRupiah(order.grandTotal)}</span></div>
          </div>
          <p style="text-align:center;margin-top:16px">Terima kasih!</p>
        </body>
      </html>
    `
    const printWindow = window.open('', '_blank')
    if (printWindow) {
      printWindow.document.write(printContent)
      printWindow.document.close()
      printWindow.print()
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Pesanan</h1>

      {/* Status Tabs */}
      <Tabs value={statusFilter} onValueChange={setStatusFilter}>
        <TabsList className="w-full flex h-auto flex-wrap">
          <TabsTrigger value="all" className="flex-1 min-w-0">Semua</TabsTrigger>
          <TabsTrigger value="pending" className="flex-1 min-w-0">Pending</TabsTrigger>
          <TabsTrigger value="confirmed" className="flex-1 min-w-0">Dikonfirmasi</TabsTrigger>
          <TabsTrigger value="delivered" className="flex-1 min-w-0">Dikirim</TabsTrigger>
          <TabsTrigger value="cancelled" className="flex-1 min-w-0">Dibatalkan</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Orders Table */}
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
          <p className="text-gray-500">Tidak ada pesanan</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr className="text-gray-500">
                  <th className="text-left py-3 px-4 font-medium">Kode</th>
                  <th className="text-left py-3 px-4 font-medium">Pelanggan</th>
                  <th className="text-left py-3 px-4 font-medium hidden md:table-cell">Total</th>
                  <th className="text-left py-3 px-4 font-medium">Status</th>
                  <th className="text-left py-3 px-4 font-medium hidden sm:table-cell">Tanggal</th>
                  <th className="text-right py-3 px-4 font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} className="border-t hover:bg-gray-50">
                    <td className="py-3 px-4 font-mono text-xs">{order.orderCode}</td>
                    <td className="py-3 px-4">{order.customerName}</td>
                    <td className="py-3 px-4 hidden md:table-cell font-medium">{formatRupiah(order.grandTotal)}</td>
                    <td className="py-3 px-4">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[order.status]}`}>
                        {statusLabels[order.status]}
                      </span>
                    </td>
                    <td className="py-3 px-4 hidden sm:table-cell text-gray-500 text-xs">
                      {format(new Date(order.createdAt), 'dd MMM HH:mm', { locale: localeId })}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" onClick={() => setSelectedOrder(order)} className="h-8 w-8">
                          <Eye className="h-3.5 w-3.5" />
                        </Button>
                        {order.status === 'pending' && (
                          <>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => updateStatusMutation.mutate({ id: order.id, status: 'confirmed' })}
                              className="h-8 w-8 text-emerald-600"
                              title="Konfirmasi"
                            >
                              <Check className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => updateStatusMutation.mutate({ id: order.id, status: 'cancelled' })}
                              className="h-8 w-8 text-red-500"
                              title="Batalkan"
                            >
                              <X className="h-3.5 w-3.5" />
                            </Button>
                          </>
                        )}
                        {order.status === 'confirmed' && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => updateStatusMutation.mutate({ id: order.id, status: 'delivered' })}
                            className="h-8 w-8 text-blue-600"
                            title="Tandai Dikirim"
                          >
                            <Truck className="h-3.5 w-3.5" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handlePrint(order)}
                          className="h-8 w-8"
                          title="Cetak Struk"
                        >
                          <Printer className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Order Detail Dialog */}
      <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
        <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Detail Pesanan - {selectedOrder?.orderCode}</DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <p className="text-gray-500">Pelanggan</p>
                  <p className="font-medium">{selectedOrder.customerName}</p>
                </div>
                <div>
                  <p className="text-gray-500">Telepon</p>
                  <p className="font-medium">{selectedOrder.customerPhone || '-'}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-gray-500">Alamat</p>
                  <p className="font-medium">{selectedOrder.customerAddress}</p>
                </div>
                <div>
                  <p className="text-gray-500">Pengiriman</p>
                  <p className="font-medium">{selectedOrder.deliveryType === 'delivery' ? 'Antar' : 'Ambil Sendiri'}</p>
                </div>
                <div>
                  <p className="text-gray-500">Status</p>
                  <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[selectedOrder.status]}`}>
                    {statusLabels[selectedOrder.status]}
                  </span>
                </div>
              </div>

              <div className="border-t pt-3">
                <p className="font-medium mb-2">Item Pesanan</p>
                {selectedOrder.items.map((item) => (
                  <div key={item.id} className="flex justify-between py-1">
                    <span>{item.productNameSnapshot} x{item.qty}</span>
                    <span className="font-medium">{formatRupiah(item.lineTotal)}</span>
                  </div>
                ))}
              </div>

              <div className="border-t pt-3 space-y-1">
                <div className="flex justify-between">
                  <span className="text-gray-500">Subtotal</span>
                  <span>{formatRupiah(selectedOrder.subtotal)}</span>
                </div>
                {selectedOrder.discountTotal > 0 && (
                  <div className="flex justify-between text-amber-600">
                    <span>Diskon</span>
                    <span>-{formatRupiah(selectedOrder.discountTotal)}</span>
                  </div>
                )}
                {selectedOrder.shippingFee > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">Ongkir</span>
                    <span>{formatRupiah(selectedOrder.shippingFee)}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-base">
                  <span>Grand Total</span>
                  <span className="text-emerald-600">{formatRupiah(selectedOrder.grandTotal)}</span>
                </div>
              </div>

              {selectedOrder.waMessage && (
                <div className="border-t pt-3">
                  <p className="font-medium mb-1">Pesan WhatsApp</p>
                  <pre className="bg-gray-50 rounded-lg p-3 text-xs whitespace-pre-wrap font-sans max-h-32 overflow-y-auto">
                    {selectedOrder.waMessage}
                  </pre>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
