'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'sonner'
import { useAppStore } from '@/lib/stores/app-store'
import { CustomerStore } from '@/components/customer/customer-store'
import { AdminPanel } from '@/components/admin/admin-panel'
import { Settings, Store } from 'lucide-react'
import { useState } from 'react'

function AppContent() {
  const { mode, setMode } = useAppStore()

  return (
    <div className="relative">
      {mode === 'customer' ? <CustomerStore /> : <AdminPanel />}

      {/* Mode Toggle Button */}
      <button
        onClick={() => setMode(mode === 'customer' ? 'admin' : 'customer')}
        className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-50 bg-white border-2 border-emerald-600 text-emerald-600 rounded-full p-3 shadow-lg hover:bg-emerald-50 transition-colors"
        title={mode === 'customer' ? 'Buka Admin Panel' : 'Buka Toko'}
      >
        {mode === 'customer' ? (
          <Settings className="h-5 w-5" />
        ) : (
          <Store className="h-5 w-5" />
        )}
      </button>
    </div>
  )
}

export default function Home() {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30 * 1000,
            retry: 1,
          },
        },
      })
  )

  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
      <Toaster position="top-center" richColors closeButton />
    </QueryClientProvider>
  )
}
