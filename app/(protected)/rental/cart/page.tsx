'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { Button } from '@/components/ui/button'
import { Trash2, Plus, Minus } from 'lucide-react'
import Link from 'next/link'

// Mock cart data
const mockCartItems = [
  {
    id: '1',
    type: 'vehicle',
    name: 'トヨタ ハイエース キャンピングカー',
    pricePerDay: 15000,
    days: 3,
    image: '/vehicles/hiace-1.jpg',
    location: '東京都渋谷区'
  },
  {
    id: '2',
    type: 'option',
    name: 'チャイルドシート',
    pricePerDay: 1000,
    days: 3,
  },
  {
    id: '3',
    type: 'option',
    name: '保険（フルカバー）',
    pricePerDay: 3000,
    days: 3,
  }
]

export default function CartPage() {
  const router = useRouter()
  const [items, setItems] = useState(mockCartItems)

  const subtotal = items.reduce((sum, item) => sum + (item.pricePerDay * item.days), 0)
  const tax = Math.floor(subtotal * 0.1)
  const total = subtotal + tax

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ja-JP', {
      style: 'currency',
      currency: 'JPY',
    }).format(price)
  }

  const removeItem = (id: string) => {
    setItems(items.filter(item => item.id !== id))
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
                            {formatPrice(item.pricePerDay)} × {item.days}日
                          </span>
                          <span className="font-medium text-foreground">
                            {formatPrice(item.pricePerDay * item.days)}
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
