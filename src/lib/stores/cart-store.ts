'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface CartItem {
  productId: string
  name: string
  price: number
  discountPrice: number | null
  discountEndsAt: string | null
  qty: number
  imageUrl: string
  maxStock: number
}

interface CartStore {
  items: CartItem[]
  addItem: (item: CartItem) => void
  removeItem: (productId: string) => void
  updateQty: (productId: string, qty: number) => void
  clearCart: () => void
  getSubtotal: () => number
  getDiscountTotal: () => number
  getTotal: () => number
}

function isDiscountActive(discountPrice: number | null, discountEndsAt: string | null): boolean {
  if (!discountPrice) return false
  if (!discountEndsAt) return true
  return new Date(discountEndsAt) > new Date()
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (item: CartItem) => {
        set((state) => {
          const existing = state.items.find((i) => i.productId === item.productId)
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.productId === item.productId
                  ? { ...i, qty: Math.min(i.qty + item.qty, i.maxStock) }
                  : i
              ),
            }
          }
          return { items: [...state.items, item] }
        })
      },

      removeItem: (productId: string) => {
        set((state) => ({
          items: state.items.filter((i) => i.productId !== productId),
        }))
      },

      updateQty: (productId: string, qty: number) => {
        set((state) => ({
          items: state.items.map((i) =>
            i.productId === productId
              ? { ...i, qty: Math.max(1, Math.min(qty, i.maxStock)) }
              : i
          ),
        }))
      },

      clearCart: () => {
        set({ items: [] })
      },

      getSubtotal: () => {
        return get().items.reduce((sum, item) => sum + item.price * item.qty, 0)
      },

      getDiscountTotal: () => {
        return get().items.reduce((sum, item) => {
          if (isDiscountActive(item.discountPrice, item.discountEndsAt)) {
            return sum + (item.price - item.discountPrice!) * item.qty
          }
          return sum
        }, 0)
      },

      getTotal: () => {
        return get().items.reduce((sum, item) => {
          const effectivePrice = isDiscountActive(item.discountPrice, item.discountEndsAt)
            ? item.discountPrice!
            : item.price
          return sum + effectivePrice * item.qty
        }, 0)
      },
    }),
    {
      name: 'toko-cart',
    }
  )
)
