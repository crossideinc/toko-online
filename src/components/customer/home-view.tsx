'use client'

import { useQuery } from '@tanstack/react-query'
import { useAppStore } from '@/lib/stores/app-store'
import { useCartStore } from '@/lib/stores/cart-store'
import { formatRupiah, isDiscountActive, getDiscountPercentage } from '@/lib/format'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Carousel, CarouselContent, CarouselItem } from '@/components/ui/carousel'
import { ShoppingCart, Search, X, ChevronRight } from 'lucide-react'
import { toast } from 'sonner'
import { useEffect, useCallback, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

interface Product {
  id: string
  name: string
  slug: string
  description: string
  price: number
  discountPrice: number | null
  discountEndsAt: string | null
  stock: number
  imageUrl: string
  isFeatured: boolean
  category: { id: string; name: string; slug: string }
}

interface Category {
  id: string
  name: string
  slug: string
  isActive: boolean
  _count: { products: number }
}

interface Banner {
  id: string
  imageUrl: string
  title: string
  targetType: string
  targetValue: string
  isActive: boolean
}

export function HomeView() {
  const { searchQuery, setSearchQuery, selectedCategory, setSelectedCategory, setSelectedProductId, setCustomerView } = useAppStore()
  const addItem = useCartStore((s) => s.addItem)

  const { data: products = [], isLoading: productsLoading } = useQuery({
    queryKey: ['products', selectedCategory, searchQuery],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (selectedCategory) params.set('category', selectedCategory)
      if (searchQuery) params.set('search', searchQuery)
      const res = await fetch(`/api/products?${params}`)
      return res.json() as Promise<Product[]>
    },
  })

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await fetch('/api/categories?active=true')
      return res.json() as Promise<Category[]>
    },
  })

  const { data: banners = [] } = useQuery({
    queryKey: ['banners'],
    queryFn: async () => {
      const res = await fetch('/api/banners?active=true')
      return res.json() as Promise<Banner[]>
    },
  })

  const handleAddToCart = (product: Product) => {
    if (product.stock <= 0) return
    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      discountPrice: product.discountPrice,
      discountEndsAt: product.discountEndsAt,
      qty: 1,
      imageUrl: product.imageUrl,
      maxStock: product.stock,
    })
    toast.success(`${product.name} ditambahkan ke keranjang`)
  }

  const handleProductClick = (productId: string) => {
    setSelectedProductId(productId)
    setCustomerView('product')
  }

  const handleBannerClick = (banner: Banner) => {
    if (banner.targetType === 'category' && banner.targetValue) {
      setSelectedCategory(banner.targetValue)
    } else if (banner.targetType === 'product' && banner.targetValue) {
      setSelectedProductId(banner.targetValue)
      setCustomerView('product')
    }
  }

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="px-4 pt-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Cari produk..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-11 pl-10 pr-10 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Banner Carousel */}
      {!searchQuery && !selectedCategory && banners.length > 0 && (
        <div className="px-4">
          <BannerCarousel banners={banners} onBannerClick={handleBannerClick} />
        </div>
      )}

      {/* Category Filter Pills */}
      <div className="px-4">
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          <button
            onClick={() => setSelectedCategory(null)}
            className={cn(
              'shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap',
              !selectedCategory
                ? 'bg-emerald-600 text-white'
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            )}
          >
            Semua
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.slug)}
              className={cn(
                'shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap',
                selectedCategory === cat.slug
                  ? 'bg-emerald-600 text-white'
                  : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
              )}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Product Grid */}
      <div className="px-4 pb-4">
        {productsLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl overflow-hidden shadow-sm">
                <Skeleton className="aspect-square w-full" />
                <div className="p-3 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-5 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-4xl mb-3">🔍</div>
            <p className="text-gray-500 text-sm">Tidak ada produk ditemukan</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onProductClick={handleProductClick}
                onAddToCart={handleAddToCart}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function BannerCarousel({ banners, onBannerClick }: { banners: Banner[]; onBannerClick: (b: Banner) => void }) {
  const [api, setApi] = useState<ReturnType<typeof Object> | null>(null)
  const [current, setCurrent] = useState(0)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const startAutoplay = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current)
    intervalRef.current = setInterval(() => {
      const carouselApi = api as { scrollNext?: () => void }
      if (carouselApi?.scrollNext) {
        carouselApi.scrollNext()
      }
    }, 5000)
  }, [api])

  useEffect(() => {
    startAutoplay()
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [startAutoplay])

  useEffect(() => {
    if (!api) return
    const carouselApi = api as { on?: (event: string, cb: () => void) => void; selectedScrollSnap?: () => number }
    if (carouselApi?.on) {
      carouselApi.on('select', () => {
        if (carouselApi.selectedScrollSnap) {
          setCurrent(carouselApi.selectedScrollSnap())
        }
      })
    }
  }, [api])

  return (
    <div className="relative">
      <Carousel
        setApi={setApi}
        opts={{ align: 'start', loop: true }}
        className="w-full"
      >
        <CarouselContent className="-ml-2">
          {banners.map((banner) => (
            <CarouselItem key={banner.id} className="pl-2">
              <button
                onClick={() => onBannerClick(banner)}
                className="w-full aspect-[2/1] rounded-xl overflow-hidden bg-emerald-100 relative block"
              >
                {banner.imageUrl ? (
                  <img
                    src={banner.imageUrl}
                    alt={banner.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      ;(e.target as HTMLImageElement).style.display = 'none'
                    }}
                  />
                ) : null}
                <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-r from-emerald-500/80 to-emerald-600/60">
                  <span className="text-white font-bold text-lg md:text-xl px-4 text-center">
                    {banner.title}
                  </span>
                </div>
              </button>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
      {banners.length > 1 && (
        <div className="flex justify-center gap-1.5 mt-2">
          {banners.map((_, idx) => (
            <div
              key={idx}
              className={cn(
                'h-1.5 rounded-full transition-all',
                idx === current ? 'w-4 bg-emerald-600' : 'w-1.5 bg-gray-300'
              )}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function ProductCard({
  product,
  onProductClick,
  onAddToCart,
}: {
  product: Product
  onProductClick: (id: string) => void
  onAddToCart: (p: Product) => void
}) {
  const hasDiscount = isDiscountActive(product.discountPrice, product.discountEndsAt)
  const effectivePrice = hasDiscount ? product.discountPrice! : product.price
  const outOfStock = product.stock <= 0

  return (
    <div className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 flex flex-col">
      {/* Image */}
      <button
        onClick={() => onProductClick(product.id)}
        className="relative aspect-square bg-gray-100 w-full block overflow-hidden"
      >
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover"
            onError={(e) => {
              const el = e.target as HTMLImageElement
              el.style.display = 'none'
              if (el.nextElementSibling) {
                ;(el.nextElementSibling as HTMLElement).style.display = 'flex'
              }
            }}
          />
        ) : null}
        <div
          className="absolute inset-0 items-center justify-center bg-emerald-50 text-emerald-700 font-bold text-2xl"
          style={{ display: product.imageUrl ? 'none' : 'flex' }}
        >
          {product.name.charAt(0)}
        </div>
        {outOfStock && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <Badge variant="destructive" className="text-xs">Habis</Badge>
          </div>
        )}
        {hasDiscount && !outOfStock && (
          <Badge className="absolute top-2 left-2 bg-amber-500 text-white text-[10px] px-1.5 py-0.5">
            -{getDiscountPercentage(product.price, product.discountPrice!)}%
          </Badge>
        )}
      </button>

      {/* Info */}
      <div className="p-3 flex flex-col flex-1">
        <button
          onClick={() => onProductClick(product.id)}
          className="text-sm font-medium text-gray-800 line-clamp-2 text-left hover:text-emerald-600 transition-colors min-h-[2.5rem]"
        >
          {product.name}
        </button>
        <div className="mt-1.5">
          <p className="text-emerald-600 font-bold text-sm">
            {formatRupiah(effectivePrice)}
          </p>
          {hasDiscount && (
            <p className="text-gray-400 text-xs line-through">
              {formatRupiah(product.price)}
            </p>
          )}
        </div>
        <div className="mt-auto pt-2">
          {!outOfStock ? (
            <Button
              onClick={(e) => {
                e.stopPropagation()
                onAddToCart(product)
              }}
              size="sm"
              className="w-full h-8 text-xs bg-emerald-600 hover:bg-emerald-700"
            >
              <ShoppingCart className="h-3 w-3 mr-1" />
              Tambah
            </Button>
          ) : (
            <Button size="sm" disabled className="w-full h-8 text-xs">
              Habis
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
