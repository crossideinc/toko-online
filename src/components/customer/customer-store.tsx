'use client'

import { useAppStore } from '@/lib/stores/app-store'
import { useCartStore } from '@/lib/stores/cart-store'
import { HomeView } from '@/components/customer/home-view'
import { ProductDetailView } from '@/components/customer/product-detail-view'
import { CartView } from '@/components/customer/cart-view'
import { CheckoutView } from '@/components/customer/checkout-view'
import { StoreInfoView } from '@/components/customer/store-info-view'
import { Home, ShoppingCart, Info, LayoutGrid } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { cn } from '@/lib/utils'

export function CustomerStore() {
  const { customerView, setCustomerView, setSelectedProductId, selectedCategory, setSelectedCategory, selectedProductId } = useAppStore()
  const items = useCartStore((s) => s.items)
  const cartCount = items.reduce((sum, i) => sum + i.qty, 0)

  const { data: storeSettings } = useQuery({
    queryKey: ['store-settings'],
    queryFn: async () => {
      const res = await fetch('/api/store-settings')
      return res.json()
    },
  })

  const handleNavClick = (view: 'home' | 'cart' | 'info') => {
    if (view === 'home') {
      setSelectedProductId(null)
      setSelectedCategory(null)
    }
    setCustomerView(view)
  }

  const renderView = () => {
    switch (customerView) {
      case 'product':
        return <ProductDetailView key={selectedProductId} />
      case 'cart':
        return <CartView />
      case 'checkout':
        return <CheckoutView />
      case 'info':
        return <StoreInfoView />
      default:
        return <HomeView />
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-emerald-600 text-white shadow-md">
        <div className="flex items-center justify-between px-4 h-14">
          <div className="flex items-center gap-2">
            {storeSettings?.logoUrl ? (
              <img
                src={storeSettings.logoUrl}
                alt={storeSettings.storeName}
                className="h-8 w-8 rounded-full object-cover"
              />
            ) : (
              <div className="h-8 w-8 rounded-full bg-emerald-700 flex items-center justify-center text-sm font-bold">
                {storeSettings?.storeName?.charAt(0) || 'T'}
              </div>
            )}
            <h1 className="text-lg font-bold truncate">
              {storeSettings?.storeName || 'Toko Online'}
            </h1>
          </div>
          <button
            onClick={() => handleNavClick('cart')}
            className="relative p-2 rounded-full hover:bg-emerald-700 transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
            aria-label="Keranjang"
          >
            <ShoppingCart className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-amber-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold">
                {cartCount > 99 ? '99+' : cartCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 overflow-y-auto pb-20">
        {renderView()}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-200 safe-area-bottom">
        <div className="flex items-center justify-around h-16 max-w-lg mx-auto">
          <button
            onClick={() => handleNavClick('home')}
            className={cn(
              'flex flex-col items-center justify-center gap-0.5 min-w-[44px] min-h-[44px] transition-colors',
              customerView === 'home' ? 'text-emerald-600' : 'text-gray-500'
            )}
            aria-label="Beranda"
          >
            <Home className="h-5 w-5" />
            <span className="text-[10px] font-medium">Beranda</span>
          </button>
          <button
            onClick={() => {
              setSelectedCategory(null)
              setSelectedProductId(null)
              setCustomerView('home')
            }}
            className={cn(
              'flex flex-col items-center justify-center gap-0.5 min-w-[44px] min-h-[44px] transition-colors',
              selectedCategory && customerView === 'home' ? 'text-emerald-600' : 'text-gray-500'
            )}
            aria-label="Kategori"
          >
            <LayoutGrid className="h-5 w-5" />
            <span className="text-[10px] font-medium">Kategori</span>
          </button>
          <button
            onClick={() => handleNavClick('cart')}
            className={cn(
              'flex flex-col items-center justify-center gap-0.5 min-w-[44px] min-h-[44px] transition-colors relative',
              customerView === 'cart' || customerView === 'checkout' ? 'text-emerald-600' : 'text-gray-500'
            )}
            aria-label="Keranjang"
          >
            <ShoppingCart className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute top-0 right-0 bg-amber-500 text-white text-[9px] rounded-full h-4 w-4 flex items-center justify-center font-bold">
                {cartCount > 99 ? '99' : cartCount}
              </span>
            )}
            <span className="text-[10px] font-medium">Keranjang</span>
          </button>
          <button
            onClick={() => handleNavClick('info')}
            className={cn(
              'flex flex-col items-center justify-center gap-0.5 min-w-[44px] min-h-[44px] transition-colors',
              customerView === 'info' ? 'text-emerald-600' : 'text-gray-500'
            )}
            aria-label="Info Toko"
          >
            <Info className="h-5 w-5" />
            <span className="text-[10px] font-medium">Info</span>
          </button>
        </div>
      </nav>
    </div>
  )
}
