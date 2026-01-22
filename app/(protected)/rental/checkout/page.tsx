'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { Button } from '@/components/ui/button'
import { CreditCard, Lock, ShieldCheck, AlertCircle } from 'lucide-react'

export default function CheckoutPage() {
  const router = useRouter()
  const [orderSummary, setOrderSummary] = useState<{
    vehicleName: string
    startDate: string
    endDate: string
    days: number
    subtotal: number
    tax: number
    total: number
    pickupLocation: string
  } | null>(null)
  const [loading, setLoading] = useState(false)
  const [cardData, setCardData] = useState({
    cardNumber: '',
    cardName: '',
    expiry: '',
    cvc: ''
  })

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ja-JP', {
      style: 'currency',
      currency: 'JPY',
    }).format(price)
  }

  useEffect(() => {
    if (typeof window === 'undefined') return
    const raw = sessionStorage.getItem('rentalCart')
    if (!raw) return
    const data = JSON.parse(raw) as {
      vehicleName: string
      startDate: string
      endDate: string
      days: number
      location: string
      pricePerDay: number
      options: Array<{ price: number; type: 'PerDay' | 'OneTime' }>
    }
    const base = data.pricePerDay * data.days
    const optionsTotal = data.options.reduce((sum, option) => {
      return sum + option.price * (option.type === 'PerDay' ? data.days : 1)
    }, 0)
    const subtotal = base + optionsTotal
    const tax = Math.floor(subtotal * 0.1)
    const total = subtotal + tax
    setOrderSummary({
      vehicleName: data.vehicleName,
      startDate: data.startDate,
      endDate: data.endDate,
      days: data.days,
      subtotal,
      tax,
      total,
      pickupLocation: data.location,
    })
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    if (!orderSummary) return
    if (typeof window !== 'undefined') {
      sessionStorage.setItem(
        'rentalOrder',
        JSON.stringify({
          vehicleName: orderSummary.vehicleName,
          startDate: orderSummary.startDate,
          endDate: orderSummary.endDate,
          pickupLocation: orderSummary.pickupLocation,
          total: orderSummary.total,
        })
      )
    }
    // Mock payment processing
    setTimeout(() => {
      router.push('/rental/complete')
    }, 2000)
  }

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\s+/g, '')
    value = value.replace(/(\d{4})/g, '$1 ').trim()
    setCardData({ ...cardData, cardNumber: value })
  }

  return (
    <main className="min-h-screen flex flex-col">
      <Header />
      
      <div className="flex-1 bg-gradient-to-br from-primary/5 via-background to-primary/10 pt-24 pb-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              決済
            </h1>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Lock className="w-4 h-4 text-green-600" />
              <span className="text-sm">安全な接続で保護されています</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Payment Form */}
            <div className="lg:col-span-2">
              <div className="bg-card rounded-xl p-8 border border-border mb-6">
                <h2 className="text-xl font-semibold text-foreground mb-6 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-primary" />
                  お支払い情報
                </h2>

                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Card Number */}
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      カード番号
                    </label>
                    <div className="relative">
                      <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                      <input
                        type="text"
                        placeholder="1234 5678 9012 3456"
                        maxLength={19}
                        value={cardData.cardNumber}
                        onChange={handleCardNumberChange}
                        required
                        className="w-full pl-10 pr-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary font-mono"
                      />
                    </div>
                  </div>

                  {/* Card Name */}
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      カード名義
                    </label>
                    <input
                      type="text"
                      placeholder="TARO YAMADA"
                      value={cardData.cardName}
                      onChange={(e) => setCardData({ ...cardData, cardName: e.target.value.toUpperCase() })}
                      required
                      className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary uppercase"
                    />
                  </div>

                  {/* Expiry & CVC */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">
                        有効期限
                      </label>
                      <input
                        type="text"
                        placeholder="MM/YY"
                        maxLength={5}
                        value={cardData.expiry}
                        onChange={(e) => {
                          let value = e.target.value.replace(/\D/g, '')
                          if (value.length >= 2) {
                            value = value.slice(0,2) + '/' + value.slice(2,4)
                          }
                          setCardData({ ...cardData, expiry: value })
                        }}
                        required
                        className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">
                        セキュリティコード
                      </label>
                      <input
                        type="text"
                        placeholder="123"
                        maxLength={4}
                        value={cardData.cvc}
                        onChange={(e) => setCardData({ ...cardData, cvc: e.target.value.replace(/\D/g, '') })}
                        required
                        className="w-full px-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary font-mono"
                      />
                    </div>
                  </div>

                  {/* Security Notice */}
                  <div className="p-4 bg-green-50 border border-green-200 rounded-lg flex items-start gap-3">
                    <ShieldCheck className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <div className="text-sm text-green-800">
                      <p className="font-medium mb-1">安全な決済</p>
                      <p className="text-xs">クレジットカード情報は暗号化され、安全に処理されます。</p>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-primary hover:bg-primary/90"
                    size="lg"
                  >
                    {loading ? '処理中...' : `${formatPrice(orderSummary.total)}を支払う`}
                  </Button>
                </form>
              </div>

              {/* Demo Notice */}
              <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-orange-800">
                  <p className="font-medium mb-1">デモモード</p>
                  <p className="text-xs">これはUIのみのデモです。実際の決済は行われません。任意の値を入力してください。</p>
                </div>
              </div>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="sticky top-24 bg-card rounded-xl p-6 border border-border">
                <h3 className="text-lg font-semibold text-foreground mb-4">
                  ご注文内容
                </h3>

                {orderSummary ? (
                  <div className="space-y-4 mb-6 pb-6 border-b border-border">
                    <div>
                      <p className="font-medium text-foreground mb-1">
                        {orderSummary.vehicleName}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {orderSummary.startDate} 〜 {orderSummary.endDate}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {orderSummary.days}日間
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-lg border border-dashed border-border p-4 text-center text-muted-foreground mb-6">
                    予約情報がありません。
                  </div>
                )}

                {orderSummary && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">小計</span>
                      <span className="font-medium">{formatPrice(orderSummary.subtotal)}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">消費税</span>
                      <span className="font-medium">{formatPrice(orderSummary.tax)}</span>
                    </div>
                    <div className="pt-3 border-t border-border flex items-center justify-between">
                      <span className="text-lg font-semibold">合計</span>
                      <span className="text-2xl font-bold text-primary">
                        {formatPrice(orderSummary.total)}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </main>
  )
}
