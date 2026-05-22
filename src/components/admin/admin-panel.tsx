'use client'

import { useAppStore } from '@/lib/stores/app-store'
import { DashboardView } from '@/components/admin/dashboard-view'
import { ProductsView } from '@/components/admin/products-view'
import { CategoriesView } from '@/components/admin/categories-view'
import { BannersView } from '@/components/admin/banners-view'
import { OrdersView } from '@/components/admin/orders-view'
import { StockView } from '@/components/admin/stock-view'
import { SettingsView } from '@/components/admin/settings-view'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard,
  Package,
  FolderOpen,
  Image,
  ClipboardList,
  Warehouse,
  Settings,
  Menu,
} from 'lucide-react'

const navItems = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'products', label: 'Produk', icon: Package },
  { key: 'categories', label: 'Kategori', icon: FolderOpen },
  { key: 'banners', label: 'Banner', icon: Image },
  { key: 'orders', label: 'Pesanan', icon: ClipboardList },
  { key: 'stock', label: 'Stok', icon: Warehouse },
  { key: 'settings', label: 'Pengaturan', icon: Settings },
]

function SidebarContent({ adminView, setAdminView }: { adminView: string; setAdminView: (view: string) => void }) {
  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b">
        <h2 className="font-bold text-lg text-emerald-700">Admin Panel</h2>
        <p className="text-xs text-gray-500">Toko Sejahtera</p>
      </div>
      <nav className="flex-1 p-2 space-y-1">
        {navItems.map((item) => (
          <button
            key={item.key}
            onClick={() => setAdminView(item.key)}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
              adminView === item.key
                ? 'bg-emerald-100 text-emerald-700'
                : 'text-gray-600 hover:bg-gray-100'
            )}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </button>
        ))}
      </nav>
    </div>
  )
}

export function AdminPanel() {
  const { adminView, setAdminView } = useAppStore()

  const renderView = () => {
    switch (adminView) {
      case 'products':
        return <ProductsView />
      case 'categories':
        return <CategoriesView />
      case 'banners':
        return <BannersView />
      case 'orders':
        return <OrdersView />
      case 'stock':
        return <StockView />
      case 'settings':
        return <SettingsView />
      default:
        return <DashboardView />
    }
  }

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 bg-white border-r border-gray-200 flex-col">
        <SidebarContent adminView={adminView} setAdminView={setAdminView} />
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Top Bar */}
        <header className="md:hidden sticky top-0 z-40 bg-white border-b border-gray-200 px-4 h-14 flex items-center gap-3">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="shrink-0">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 p-0">
              <SheetTitle className="sr-only">Menu Navigasi</SheetTitle>
              <SidebarContent adminView={adminView} setAdminView={setAdminView} />
            </SheetContent>
          </Sheet>
          <h1 className="font-semibold text-gray-800">
            {navItems.find((i) => i.key === adminView)?.label || 'Dashboard'}
          </h1>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 md:p-6 overflow-y-auto">
          <div className="max-w-6xl mx-auto">
            {renderView()}
          </div>
        </main>
      </div>
    </div>
  )
}
