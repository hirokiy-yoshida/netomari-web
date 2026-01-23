'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { Button } from '@/components/ui/button'
import { CheckCircle, Calendar, MapPin, Mail } from 'lucide-react'
import Link from 'next/link'

export default function CompletePage() {
  const searchParams = useSearchParams()
  const [orderDetails, setOrderDetails] = useState<{
    vehicleName: string
    startDate: string
    endDate: string
    pickupLocation: string
    total: number
  } | null>(null)

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ja-JP', {
      style: 'currency',
      currency: 'JPY',
    }).format(price)
  }

  // Mock order data
  const orderNumber = 'ORD-' + Math.floor(Math.random() * 1000000).toString().padStart(6, '0')
  useEffect(() => {
    if (typeof window === 'undefined') return
    const reservationId = searchParams.get('reservationId')
    if (!reservationId) return

    const loadReservation = async () => {
      try {
        const response = await fetch(`/api/reservations/${reservationId}`, { cache: 'no-store' })
        if (!response.ok) return
        const data = await response.json()
        const reservation = data?.reservation
        if (!reservation) return
        setOrderDetails({
          vehicleName: reservation.rentalVehicle?.vehicle?.name ?? '予約内容が見つかりません',
          startDate: reservation.startDate?.slice(0, 10) ?? '-',
          endDate: reservation.endDate?.slice(0, 10) ?? '-',
          pickupLocation: reservation.rentalVehicle?.location ?? '-',
          total: reservation.total ?? 0,
        })
      } catch {
        // ignore fetch errors
      }
    }

    loadReservation()
  }, [searchParams])

  return (
    <main className="min-h-screen flex flex-col">
      <Header />
      
      <div className="flex-1 bg-linear-to-br from-primary/5 via-background to-primary/10 pt-24 pb-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Success Message */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 mb-6">
              <CheckCircle className="w-12 h-12 text-green-600" />
            </div>
            <h1 className="text-3xl font-bold text-foreground mb-2">
              予約が完了しました！
            </h1>
            <p className="text-muted-foreground">
              ご予約ありがとうございます。確認メールを送信しました。
            </p>
          </div>

          {/* Order Number */}
          <div className="bg-primary/5 rounded-xl p-6 border border-primary/20 mb-8">
            <p className="text-sm text-muted-foreground mb-1">注文番号</p>
            <p className="text-2xl font-bold text-primary font-mono">{orderNumber}</p>
          </div>

          {/* Order Details */}
          <div className="bg-card rounded-xl p-8 border border-border mb-8">
            <h2 className="text-xl font-semibold text-foreground mb-6">
              予約内容
            </h2>

            <div className="space-y-6">
              {/* Vehicle */}
              <div>
                <p className="text-sm text-muted-foreground mb-1">車両</p>
                <p className="text-lg font-medium text-foreground">
                  {orderDetails?.vehicleName ?? '予約内容が見つかりません'}
                </p>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                    <Calendar className="w-4 h-4" />
                    <span>利用開始日</span>
                  </div>
                  <p className="font-medium text-foreground">{orderDetails?.startDate ?? '-'}</p>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                    <Calendar className="w-4 h-4" />
                    <span>利用終了日</span>
                  </div>
                  <p className="font-medium text-foreground">{orderDetails?.endDate ?? '-'}</p>
                </div>
              </div>

              {/* Pickup Location */}
              <div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                  <MapPin className="w-4 h-4" />
                  <span>受取場所</span>
                </div>
                <p className="font-medium text-foreground">{orderDetails?.pickupLocation ?? '-'}</p>
              </div>

              {/* Total */}
              <div className="pt-4 border-t border-border">
                <div className="flex items-center justify-between">
                  <span className="text-lg font-semibold text-foreground">お支払い金額</span>
                  <span className="text-2xl font-bold text-primary">
                    {orderDetails ? formatPrice(orderDetails.total) : formatPrice(0)}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">※決済完了済み</p>
              </div>
            </div>
          </div>

          {/* Email Confirmation */}
          <div className="p-6 bg-blue-50 border border-blue-200 rounded-lg mb-8 flex items-start gap-3">
            <Mail className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            <div className="text-sm text-blue-800">
              <p className="font-medium mb-1">確認メールを送信しました</p>
              <p className="text-xs">ご登録のメールアドレスに予約内容の詳細を送信しました。メールが届かない場合は、迷惑メールフォルダをご確認ください。</p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Link href="/mypage#reservations" className="flex-1">
              <Button variant="outline" className="w-full" size="lg">
                予約一覧を見る
              </Button>
            </Link>
            <Link href="/" className="flex-1">
              <Button className="w-full bg-primary hover:bg-primary/90" size="lg">
                トップページへ
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <Footer />
    </main>
  )
}
