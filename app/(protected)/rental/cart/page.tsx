'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { Button } from '@/components/ui/button'
import { Trash2, Plus, Minus } from 'lucide-react'
import Link from 'next/link'

type CartData = {
  rentalId: string
  vehicleId: string
  vehicleName: string
  location: string
  pricePerDay: number
  startDate: string
  endDate: string
  days: number
  options: Array<{
    id: string
    name: string
    price: number
    type: 'PerDay' | 'OneTime'
    category: 'Vehicle' | 'Gear' | 'Activity'
  }>
  total: number
}

type CartLineItem = {
  id: string
  type: 'vehicle' | 'option'
  name: string
  price: number
  billing: 'PerDay' | 'OneTime'
  days?: number
  location?: string
}

export default function CartPage() {
  const router = useRouter()
  const [cartData, setCartData] = useState<CartData | null>(null)
  const [items, setItems] = useState<CartLineItem[]>([])

  useEffect(() => {
    if (typeof window === 'undefined') return
    const raw = sessionStorage.getItem('rentalCart')
    if (!raw) return
    const data = JSON.parse(raw) as CartData
    setCartData(data)
  }, [])

  useEffect(() => {
    if (!cartData) {
      setItems([])
      return
    }
    const baseItem: CartLineItem = {
      id: cartData.vehicleId,
      type: 'vehicle',
      name: cartData.vehicleName,
      price: cartData.pricePerDay,
      billing: 'PerDay',
      days: cartData.days,
      location: cartData.location,
    }
    const optionItems: CartLineItem[] = cartData.options.map((option) => ({
      id: option.id,
      type: 'option',
      name: option.name,
      price: option.price,
      billing: option.type,
      days: option.type === 'PerDay' ? cartData.days : undefined,
    }))
    setItems([baseItem, ...optionItems])
  }, [cartData])

  const subtotal = useMemo(() => {
    return items.reduce((sum, item) => {
      if (item.billing === 'PerDay' && item.days) {
        return sum + item.price * item.days
      }
      return sum + item.price
    }, 0)
  }, [items])
  const tax = Math.floor(subtotal * 0.1)
  const total = subtotal + tax

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ja-JP', {
      style: 'currency',
      currency: 'JPY',
    }).format(price)
  }

  const removeItem = (id: string) => {
    if (!cartData) return
    const target = items.find((item) => item.id === id)
    if (!target) return
    if (target.type === 'vehicle') {
      setCartData(null)
      setItems([])
      if (typeof window !== 'undefined') {
        sessionStorage.removeItem('rentalCart')
      }
      return
    }
    const nextOptions = cartData.options.filter((option) => option.id !== id)
    const nextData = { ...cartData, options: nextOptions }
    setCartData(nextData)
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('rentalCart', JSON.stringify(nextData))
    }
  }

  return (
    <main className="min-h-screen flex flex-col">
      <Header />
      
      <div className="flex-1 bg-gradient-to-br from-primary/5 via-background to-primary/10 pt-24 pb-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-foreground mb-8">
            カート
          </h1>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {items.length === 0 ? (
                <div className="bg-card rounded-xl p-12 border border-border text-center">
                  <p className="text-muted-foreground mb-4">カートに商品がありません</p>
                  <Link href="/rental/search">
                    <Button className="bg-primary hover:bg-primary/90">
                      レンタルを探す
                    </Button>
                  </Link>
                </div>
              ) : (
                items.map((item) => (
                  <div key={item.id} className="bg-card rounded-xl p-6 border border-border">
                    <div className="flex items-start gap-4">
                      {item.type === 'vehicle' && (
                        <div className="w-24 h-24 bg-muted rounded-lg flex-shrink-0" />
                      )}
                      
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-foreground mb-1">
                          {item.name}
                        </h3>
                        {item.location && (
                          <p className="text-sm text-muted-foreground mb-2">
                            受取: {item.location}
                          </p>
                        )}
                        <div className="flex items-center gap-4 text-sm">
                          <span className="text-muted-foreground">
                            {item.billing === 'PerDay' && item.days
                              ? `${formatPrice(item.price)} × ${item.days}日`
                              : `${formatPrice(item.price)}`}
                          </span>
                          <span className="font-medium text-foreground">
                            {item.billing === 'PerDay' && item.days
                              ? formatPrice(item.price * item.days)
                              : formatPrice(item.price)}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => removeItem(item.id)}
                        className="text-muted-foreground hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Summary */}
            <div className="lg:col-span-1">
              <div className="sticky top-24 bg-card rounded-xl p-6 border border-border">
                <h3 className="text-lg font-semibold text-foreground mb-4">
                  料金サマリー
                </h3>

                <div className="space-y-3 mb-6">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">小計</span>
                    <span className="font-medium">{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">消費税（10%）</span>
                    <span className="font-medium">{formatPrice(tax)}</span>
                  </div>
                  <div className="pt-3 border-t border-border flex items-center justify-between">
                    <span className="text-lg font-semibold">合計</span>
                    <span className="text-2xl font-bold text-primary">{formatPrice(total)}</span>
                  </div>
                </div>

                <Button
                  onClick={() => router.push('/rental/checkout')}
                  disabled={items.length === 0}
                  className="w-full bg-primary hover:bg-primary/90 mb-3"
                  size="lg"
                >
                  決済に進む
                </Button>

                <p className="text-xs text-muted-foreground text-center">
                  この時点ではお支払いは発生しません
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </main>
  )
}
