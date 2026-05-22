'use client'

import { create } from 'zustand'

interface AppStore {
  mode: 'customer' | 'admin'
  setMode: (mode: 'customer' | 'admin') => void
  customerView: 'home' | 'product' | 'cart' | 'checkout' | 'info'
  setCustomerView: (view: 'home' | 'product' | 'cart' | 'checkout' | 'info') => void
  selectedProductId: string | null
  setSelectedProductId: (id: string | null) => void
  adminView: string
  setAdminView: (view: string) => void
  searchQuery: string
  setSearchQuery: (query: string) => void
  selectedCategory: string | null
  setSelectedCategory: (slug: string | null) => void
}

export const useAppStore = create<AppStore>()((set) => ({
  mode: 'customer',
  setMode: (mode) => set({ mode }),

  customerView: 'home',
  setCustomerView: (view) => set({ customerView: view }),

  selectedProductId: null,
  setSelectedProductId: (id) => set({ selectedProductId: id }),

  adminView: 'dashboard',
  setAdminView: (view) => set({ adminView: view }),

  searchQuery: '',
  setSearchQuery: (query) => set({ searchQuery: query }),

  selectedCategory: null,
  setSelectedCategory: (slug) => set({ selectedCategory: slug }),
}))
