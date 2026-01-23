'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { Button } from '@/components/ui/button'
import { CreditCard, Lock, ShieldCheck, AlertCircle } from 'lucide-react'
import { getCurrentUser } from '@/lib/auth'
import type { AuthUser } from '@/lib/auth'

type RentalOption = {
  id: string
  name: string
  description?: string
  price: number
  type: 'PerDay' | 'OneTime'
  category: 'Vehicle' | 'Gear' | 'Activity'
  startDate?: string
  endDate?: string
}

type CartData = {
  rentalId: string
  vehicleName: string
  startDate: string
  endDate: string
  days: number
  location: string
  pricePerDay: number
  options: RentalOption[]
}

export default function CheckoutPage() {
  const router = useRouter()
  const [cartData, setCartData] = useState<CartData | null>(null)
  const [customer, setCustomer] = useState<AuthUser | null>(null)
  const [activityOptions, setActivityOptions] = useState<RentalOption[]>([])
  const [selectedActivityIds, setSelectedActivityIds] = useState<string[]>([])
  const [activityDates, setActivityDates] = useState<Record<string, string[]>>({})
  const [activityError, setActivityError] = useState('')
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

  const getDateRange = (start: string, end: string) => {
    const startDate = new Date(start)
    const endDate = new Date(end)
    if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) return []
    const dates: string[] = []
    const current = new Date(startDate)
    while (current.getTime() <= endDate.getTime()) {
      dates.push(current.toISOString().slice(0, 10))
      current.setDate(current.getDate() + 1)
    }
    return dates
  }

  const getIntersectedRange = (rangeA: [string, string], rangeB?: [string, string]) => {
    if (!rangeB) return rangeA
    const [startA, endA] = rangeA
    const [startB, endB] = rangeB
    const startDate = new Date(startA)
    const endDate = new Date(endA)
    const activityStart = new Date(startB)
    const activityEnd = new Date(endB)
    if (
      Number.isNaN(startDate.getTime()) ||
      Number.isNaN(endDate.getTime()) ||
      Number.isNaN(activityStart.getTime()) ||
      Number.isNaN(activityEnd.getTime())
    ) {
      return rangeA
    }
    const start = startDate.getTime() >= activityStart.getTime() ? startDate : activityStart
    const end = endDate.getTime() <= activityEnd.getTime() ? endDate : activityEnd
    if (start.getTime() > end.getTime()) return null
    return [start.toISOString().slice(0, 10), end.toISOString().slice(0, 10)] as [string, string]
  }

  useEffect(() => {
    if (typeof window === 'undefined') return
    const raw = sessionStorage.getItem('rentalCart')
    if (!raw) return
    const data = JSON.parse(raw) as CartData
    setCartData(data)
  }, [])

  useEffect(() => {
    let isActive = true
    const loadUser = async () => {
      const user = await getCurrentUser()
      if (isActive) setCustomer(user)
    }
    loadUser()
    return () => {
      isActive = false
    }
  }, [])

  useEffect(() => {
    if (!cartData) return
    let isActive = true
    const loadActivities = async () => {
      try {
        const response = await fetch(
          `/api/rentals/${cartData.rentalId}?start=${cartData.startDate}&end=${cartData.endDate}`,
          { cache: 'no-store' }
        )
        if (!response.ok) return
        const data = await response.json()
        const options = (data?.rental?.options ?? []) as RentalOption[]
        if (isActive) {
          setActivityOptions(options.filter((option) => option.category === 'Activity'))
        }
      } catch {
        if (isActive) setActivityOptions([])
      }
    }
    loadActivities()
    return () => {
      isActive = false
    }
  }, [cartData])

  const selectedActivities = useMemo(() => {
    return activityOptions.filter((option) => selectedActivityIds.includes(option.id))
  }, [activityOptions, selectedActivityIds])

  const getAvailableActivityDates = (activity: RentalOption) => {
    if (!cartData?.startDate || !cartData?.endDate) return []
    const baseRange: [string, string] = [cartData.startDate, cartData.endDate]
    const activityRange = activity.startDate && activity.endDate
      ? ([activity.startDate, activity.endDate] as [string, string])
      : undefined
    const intersection = getIntersectedRange(baseRange, activityRange)
    if (!intersection) return []
    return getDateRange(intersection[0], intersection[1])
  }

  const toggleActivityDate = (activityId: string, date: string) => {
    setActivityDates((prev) => {
      const current = prev[activityId] ?? []
      const next = current.includes(date)
        ? current.filter((value) => value !== date)
        : [...current, date]
      return { ...prev, [activityId]: next }
    })
  }

  const summary = useMemo(() => {
    if (!cartData) return null
    const base = cartData.pricePerDay * cartData.days
    const combinedOptions = [...cartData.options, ...selectedActivities]
    const optionsTotal = combinedOptions.reduce((sum, option) => {
      return sum + option.price * (option.type === 'PerDay' ? cartData.days : 1)
    }, 0)
    const subtotal = base + optionsTotal
    const tax = Math.floor(subtotal * 0.1)
    const total = subtotal + tax
    return {
      vehicleName: cartData.vehicleName,
      startDate: cartData.startDate,
      endDate: cartData.endDate,
      days: cartData.days,
      pickupLocation: cartData.location,
      subtotal,
      tax,
      total,
      options: combinedOptions,
    }
  }, [cartData, selectedActivities])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setActivityError('')

    if (!summary || !cartData) return
    if (selectedActivities.length > 0) {
      const invalidActivities = selectedActivities.filter((activity) => {
        const selected = activityDates[activity.id] ?? []
        if (selected.length === 0) return true
        const availableDates = getAvailableActivityDates(activity)
        return !selected.every((date) => availableDates.includes(date))
      })
      if (invalidActivities.length > 0) {
        setActivityError('選択したアクティビティに利用日を指定してください。')
        setLoading(false)
        return
      }
    }

    try {
      const response = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rentalVehicleId: cartData.rentalId,
          startDate: summary.startDate,
          endDate: summary.endDate,
          days: summary.days,
          options: summary.options.map((option) =>
            option.category === 'Activity'
              ? { ...option, selectedDates: activityDates[option.id] ?? [] }
              : option
          ),
          paymentMethod: 'credit_card',
        }),
      })

      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        setActivityError(data?.error ?? '予約の作成に失敗しました。')
        setLoading(false)
        return
      }

      const data = await response.json().catch(() => ({}))
      const reservationId = data?.reservation?.id as string | undefined
      if (typeof window !== 'undefined') {
        sessionStorage.removeItem('rentalCart')
      }
      router.push(reservationId ? `/rental/complete?reservationId=${reservationId}` : '/rental/complete')
    } catch {
      setActivityError('予約の作成に失敗しました。')
      setLoading(false)
    }
  }

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\s+/g, '')
    value = value.replace(/(\d{4})/g, '$1 ').trim()
    setCardData({ ...cardData, cardNumber: value })
  }

  return (
    <main className="min-h-screen flex flex-col">
      <Header />
      
      <div className="flex-1 bg-linear-to-br from-primary/5 via-background to-primary/10 pt-24 pb-16">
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
                <h2 className="text-xl font-semibold text-foreground mb-4">お客様の基本情報</h2>
                <ul className="space-y-2 text-sm text-foreground">
                  <li>
                    <span className="text-muted-foreground">氏名:</span>{' '}
                    {customer ? `${customer.lastName} ${customer.firstName}` : '-'}
                  </li>
                  <li>
                    <span className="text-muted-foreground">メール:</span>{' '}
                    {customer?.email ?? '-'}
                  </li>
                  <li>
                    <span className="text-muted-foreground">電話番号:</span>{' '}
                    {customer?.phoneNumber ?? '-'}
                  </li>
                  <li>
                    <span className="text-muted-foreground">住所:</span>{' '}
                    {customer?.prefecture
                      ? `${customer.prefecture}${customer.city ?? ''}${customer.address ?? ''}${customer.building ?? ''}`
                      : '-'}
                  </li>
                </ul>
              </div>

              <div className="bg-card rounded-xl p-8 border border-border mb-6">
                <h2 className="text-xl font-semibold text-foreground mb-4">予約内容</h2>
                <ul className="space-y-2 text-sm text-foreground">
                  <li>
                    <span className="text-muted-foreground">車両:</span>{' '}
                    {summary?.vehicleName ?? '-'}
                  </li>
                  <li>
                    <span className="text-muted-foreground">期間:</span>{' '}
                    {summary ? `${summary.startDate} 〜 ${summary.endDate}` : '-'}
                  </li>
                  <li>
                    <span className="text-muted-foreground">日数:</span>{' '}
                    {summary ? `${summary.days}日` : '-'}
                  </li>
                  <li>
                    <span className="text-muted-foreground">受取場所:</span>{' '}
                    {summary?.pickupLocation ?? '-'}
                  </li>
                  <li>
                    <span className="text-muted-foreground">合計:</span>{' '}
                    {summary ? formatPrice(summary.total) : '-'}
                  </li>
                </ul>
              </div>

              <div className="bg-card rounded-xl p-8 border border-border mb-6">
                <h2 className="text-xl font-semibold text-foreground mb-4">アクティビティ</h2>
                {activityOptions.length === 0 ? (
                  <p className="text-sm text-muted-foreground">選択できるアクティビティはありません。</p>
                ) : (
                  <div className="space-y-3">
                    {activityOptions.map((option) => (
                      <div
                        key={option.id}
                        className="rounded-lg border border-border p-3 hover:border-primary/40 transition-colors space-y-3"
                      >
                        <label className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-medium text-foreground">{option.name}</p>
                            {option.description && (
                              <p className="text-xs text-muted-foreground">{option.description}</p>
                            )}
                            {option.startDate && option.endDate && (
                              <p className="text-xs text-muted-foreground mt-1">
                                開催期間: {option.startDate} 〜 {option.endDate}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-sm text-muted-foreground">
                              {formatPrice(option.price)}
                            </span>
                            {(() => {
                              const availableDates = getAvailableActivityDates(option)
                              const isSelectable = availableDates.length > 0
                              return (
                                <input
                                  type="checkbox"
                                  disabled={!isSelectable}
                                  checked={selectedActivityIds.includes(option.id)}
                                  onChange={() => {
                                    setSelectedActivityIds((prev) => {
                                      const isSelected = prev.includes(option.id)
                                      const next = isSelected
                                        ? prev.filter((id) => id !== option.id)
                                        : [...prev, option.id]
                                      if (isSelected) {
                                        setActivityDates((datesPrev) => {
                                          const cleaned = { ...datesPrev }
                                          delete cleaned[option.id]
                                          return cleaned
                                        })
                                      }
                                      return next
                                    })
                                  }}
                                />
                              )
                            })()}
                          </div>
                        </label>
                        {selectedActivityIds.includes(option.id) && (
                          <div className="text-xs text-muted-foreground space-y-2">
                            <p className="font-medium text-foreground">利用日を選択</p>
                            {(() => {
                              const availableDates = getAvailableActivityDates(option)
                              if (availableDates.length === 0) {
                                return <p>レンタル期間内で参加できる日がありません。</p>
                              }
                              return (
                                <div className="flex flex-wrap gap-2">
                                  {availableDates.map((date) => (
                                    <label
                                      key={`${option.id}-${date}`}
                                      className="flex items-center gap-2 rounded-full border border-border px-3 py-1 text-xs text-foreground"
                                    >
                                      <input
                                        type="checkbox"
                                        checked={(activityDates[option.id] ?? []).includes(date)}
                                        onChange={() => toggleActivityDate(option.id, date)}
                                      />
                                      {date}
                                    </label>
                                  ))}
                                </div>
                              )
                            })()}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
                {activityError && (
                  <p className="text-sm text-red-600 mt-3">{activityError}</p>
                )}
              </div>

              <div className="bg-card rounded-xl p-8 border border-border mb-6">
                <h2 className="text-xl font-semibold text-foreground mb-6 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-primary" />
                  お支払い情報
                </h2>
                <ul className="space-y-1 text-sm text-muted-foreground mb-6">
                  <li>支払い方法: クレジットカード（前払いのみ）</li>
                </ul>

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
                    <ShieldCheck className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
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
                    {loading ? '処理中...' : `${formatPrice(summary?.total ?? 0)}を支払う`}
                  </Button>
                </form>
              </div>

              {/* Demo Notice */}
              <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" />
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

                {summary ? (
                  <div className="space-y-4 mb-6 pb-6 border-b border-border">
                    <div>
                      <p className="font-medium text-foreground mb-1">
                        {summary.vehicleName}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {summary.startDate} 〜 {summary.endDate}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {summary.days}日間
                      </p>
                    </div>
                    {summary.options.length > 0 && (
                      <div className="space-y-2 text-sm text-muted-foreground">
                        <p className="font-medium text-foreground">追加オプション</p>
                        <ul className="space-y-1">
                          {summary.options.map((option) => (
                            <li key={option.id}>
                              {option.name}（{formatPrice(option.price)}
                              {option.type === 'PerDay' ? '/日' : ''}）
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="rounded-lg border border-dashed border-border p-4 text-center text-muted-foreground mb-6">
                    予約情報がありません。
                  </div>
                )}

                {summary && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">小計</span>
                      <span className="font-medium">{formatPrice(summary.subtotal)}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">消費税</span>
                      <span className="font-medium">{formatPrice(summary.tax)}</span>
                    </div>
                    <div className="pt-3 border-t border-border flex items-center justify-between">
                      <span className="text-lg font-semibold">合計</span>
                      <span className="text-2xl font-bold text-primary">
                        {formatPrice(summary.total)}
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
