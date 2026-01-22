"use client"

import { useEffect, useMemo, useState } from "react"
import { useParams, useRouter, useSearchParams } from "next/navigation"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { getVehicleTypeLabel } from "@/lib/vehicle-types"
import { getCurrentUser } from "@/lib/auth"
import { Calendar, MapPin, ShieldCheck } from "lucide-react"
import type { RentalVehicle } from "@/types"

type SelectedOption = {
  id: string
  name: string
  price: number
  type: "PerDay" | "OneTime"
  category: "Vehicle" | "Gear" | "Activity"
}

export default function RentalDetailPage() {
  const params = useParams()
  const router = useRouter()
  const searchParams = useSearchParams()
  const rentalId = params?.id as string
  const [rental, setRental] = useState<RentalVehicle | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState("")

  const [startDate, setStartDate] = useState(searchParams.get("start") ?? "")
  const [endDate, setEndDate] = useState(searchParams.get("end") ?? "")
  const [selectedOptionIds, setSelectedOptionIds] = useState<string[]>([])
  const [error, setError] = useState("")
  const [showConfirm, setShowConfirm] = useState(false)

  useEffect(() => {
    let isActive = true

    const loadRental = async () => {
      setIsLoading(true)
      setLoadError("")
      try {
        const response = await fetch(`/api/rentals/${rentalId}`, { cache: "no-store" })
        if (!response.ok) {
          const data = await response.json().catch(() => ({}))
          if (isActive) {
            setLoadError(data?.error ?? "レンタル情報の取得に失敗しました。")
          }
          return
        }
        const data = await response.json()
        if (isActive) {
          setRental(data?.rental ?? null)
        }
      } catch {
        if (isActive) {
          setLoadError("レンタル情報の取得に失敗しました。")
        }
      } finally {
        if (isActive) setIsLoading(false)
      }
    }

    if (rentalId) {
      loadRental()
    }

    return () => {
      isActive = false
    }
  }, [rentalId])

  const selectedOptions = useMemo<SelectedOption[]>(() => {
    if (!rental) return []
    return rental.options.filter((option) => selectedOptionIds.includes(option.id))
  }, [rental, selectedOptionIds])

  const todayIso = useMemo(() => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return today.toISOString().slice(0, 10)
  }, [])

  if (!rental && isLoading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">レンタル情報を読み込み中...</p>
      </main>
    )
  }

  if (!rental) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">
          {loadError || "レンタル車両が見つかりません。"}
        </p>
      </main>
    )
  }

  const { vehicle } = rental
  const statusLabel = rental.status === "Available"
    ? "貸出可"
    : rental.status === "OnRent"
      ? "貸出中"
      : rental.status === "Returned"
        ? "返却済み"
        : "整備中"

  const calculateDays = () => {
    if (!startDate || !endDate) return 0
    const start = new Date(startDate)
    const end = new Date(endDate)
    const diff = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
    return diff > 0 ? diff : 0
  }

  const days = calculateDays()
  const canReserve = rental.status === "Available" && days > 0 && getReservationMessage() === ""

  const getReservationMessage = () => {
    if (!startDate || !endDate) return "利用開始日と終了日を選択してください。"
    const start = new Date(startDate)
    const end = new Date(endDate)
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end.getTime() <= start.getTime()) {
      return "日付を確認してください。"
    }
    if (rental.status !== "Available") {
      return "現在予約できません。"
    }
    const startIso = start.toISOString().slice(0, 10)
    const isMaintenanceAroundReservation = (date: Date) => {
      return (rental.unavailableDates ?? []).some((blocked) => {
        const blockedDate = new Date(blocked)
        if (Number.isNaN(blockedDate.getTime())) return false
        const prev = new Date(blockedDate)
        prev.setDate(prev.getDate() - 1)
        const next = new Date(blockedDate)
        next.setDate(next.getDate() + 1)
        return date.getTime() === prev.getTime() || date.getTime() === next.getTime()
      })
    }
    if (rental.maintenanceDates?.includes(startIso) || isMaintenanceAroundReservation(start)) {
      return "メンテナンスのため予約できません。"
    }
    const hasOverlap = (rental.unavailableDates ?? []).some((blocked) => {
      const blockedDate = new Date(blocked)
      if (Number.isNaN(blockedDate.getTime())) return false
      return blockedDate.getTime() >= start.getTime() && blockedDate.getTime() <= end.getTime()
    })
    if (hasOverlap) {
      return "予約が入っています。"
    }
    return ""
  }

  const baseTotal = days > 0 ? rental.pricePerDay * days : 0
  const optionsTotal = selectedOptions.reduce((sum, option) => {
    return sum + option.price * (option.type === "PerDay" ? days : 1)
  }, 0)
  const total = baseTotal + optionsTotal

  const toggleOption = (optionId: string) => {
    setSelectedOptionIds((prev) =>
      prev.includes(optionId) ? prev.filter((id) => id !== optionId) : [...prev, optionId]
    )
  }

  const handleAddToCart = async () => {
    setError("")
    const user = await getCurrentUser()
    if (!user) {
      const redirect = `/rental/${rental.id}?start=${startDate}&end=${endDate}`
      router.push(`/login?redirect=${encodeURIComponent(redirect)}`)
      return
    }
    if (!startDate || !endDate || days <= 0) {
      setError("利用開始日と終了日を正しく入力してください。")
      return
    }
    if (rental.unavailableDates.includes(startDate) || rental.unavailableDates.includes(endDate)) {
      setError("選択した日付は予約できません。")
      return
    }

    const cartData = {
      rentalId: rental.id,
      vehicleId: vehicle.id,
      vehicleName: vehicle.name,
      location: rental.location,
      pricePerDay: rental.pricePerDay,
      startDate,
      endDate,
      days,
      options: selectedOptions,
      total,
    }
    if (typeof window !== "undefined") {
      sessionStorage.setItem("rentalCart", JSON.stringify(cartData))
    }
    router.push("/rental/cart")
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("ja-JP", {
      style: "currency",
      currency: "JPY",
    }).format(price)
  }

  return (
    <main className="min-h-screen flex flex-col">
      <Header />

      <div className="flex-1 bg-linear-to-br from-primary/5 via-background to-primary/10 pt-24 pb-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-[2fr,1fr] gap-8">
            <div>
              <div className="bg-card rounded-2xl border border-border p-6 mb-6">
                <span className="inline-block px-2 py-1 text-xs bg-primary/10 text-primary rounded mb-2">
                  {getVehicleTypeLabel(vehicle.type)}
                </span>
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <h1 className="text-3xl font-bold text-foreground">{vehicle.name}</h1>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    rental.status === "Available"
                      ? "bg-green-500/10 text-green-600"
                      : "bg-muted text-muted-foreground"
                  }`}>
                    {statusLabel}
                  </span>
                </div>
                <p className="text-muted-foreground">{vehicle.description}</p>
                <div className="mt-4 flex items-center gap-3 text-sm text-muted-foreground">
                  <MapPin className="w-4 h-4" />
                  {rental.location}
                </div>
              </div>

              <div className="bg-card rounded-2xl border border-border p-6 mb-6">
                <h2 className="text-xl font-semibold text-foreground mb-4">利用日</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">利用開始日</label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                      <input
                        type="date"
                        value={startDate}
                        min={todayIso}
                        onChange={(event) => {
                          const next = event.target.value
                          setStartDate(next)
                          if (endDate && next && endDate < next) {
                            setEndDate("")
                          }
                        }}
                        className="w-full pl-10 pr-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">利用終了日</label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                      <input
                        type="date"
                        value={endDate}
                        min={startDate || todayIso}
                        onChange={(event) => setEndDate(event.target.value)}
                        disabled={!startDate}
                        className="w-full pl-10 pr-4 py-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-card rounded-2xl border border-border p-6">
                <h2 className="text-xl font-semibold text-foreground mb-4">オプション</h2>
                <div className="space-y-3">
                  {rental.options.map((option) => (
                    <label
                      key={option.id}
                      className="flex items-start justify-between gap-3 rounded-lg border border-border p-3 hover:border-primary/40 transition-colors"
                    >
                      <div>
                        <p className="text-sm font-medium text-foreground">{option.name}</p>
                        <p className="text-xs text-muted-foreground">{option.description}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm text-muted-foreground">
                          {formatPrice(option.price)}
                          {option.type === "PerDay" ? "/日" : ""}
                        </span>
                        <input
                          type="checkbox"
                          checked={selectedOptionIds.includes(option.id)}
                          onChange={() => toggleOption(option.id)}
                        />
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <div className="bg-card rounded-2xl border border-border p-6 sticky top-24">
                <h2 className="text-xl font-semibold text-foreground mb-4">料金サマリー</h2>
                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">基本料金</span>
                    <span>{formatPrice(baseTotal)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">オプション</span>
                    <span>{formatPrice(optionsTotal)}</span>
                  </div>
                  <div className="pt-3 border-t border-border flex items-center justify-between text-base font-semibold">
                    <span>合計</span>
                    <span>{formatPrice(total)}</span>
                  </div>
                </div>

                {error && (
                  <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                    {error}
                  </div>
                )}

                <Button
                  className="w-full mt-4 bg-primary hover:bg-primary/90"
                  onClick={() => {
                    if (!canReserve) {
                      setError("利用開始日と終了日を選択してください。")
                      return
                    }
                    setShowConfirm(true)
                  }}
                  disabled={!canReserve}
                >
                  {canReserve ? "予約する" : "予約できません"}
                </Button>
                {!startDate || !endDate ? (
                  <p className="mt-2 text-xs text-muted-foreground text-center">
                    日付を選択すると予約できます。
                  </p>
                ) : !canReserve ? (
                  <p className="mt-2 text-xs text-muted-foreground text-center">
                    {getReservationMessage()}
                  </p>
                ) : null}

                <div className="mt-4 flex items-start gap-2 text-xs text-muted-foreground">
                  <ShieldCheck className="w-4 h-4 text-green-600 mt-0.5" />
                  予約前に日程とオプションを確認してください。
                </div>
              </div>
            </div>
            {startDate && !endDate && (
              <p className="text-xs text-muted-foreground mt-2">
                利用終了日を選択してください。
              </p>
            )}
          </div>
        </div>
      </div>

      <Footer />

      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-md rounded-2xl bg-card p-6 shadow-xl">
            <h2 className="text-lg font-semibold text-foreground mb-4">選択内容の確認</h2>
            <div className="space-y-2 text-sm text-muted-foreground">
              <div>
                <span className="text-foreground font-medium">車両:</span> {vehicle.name}
              </div>
              <div>
                <span className="text-foreground font-medium">期間:</span>{" "}
                {startDate || "未選択"} 〜 {endDate || "未選択"}
              </div>
              <div>
                <span className="text-foreground font-medium">日数:</span> {days || 0}日
              </div>
              <div>
                <span className="text-foreground font-medium">合計:</span>{" "}
                {formatPrice(total)}
              </div>
            </div>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button variant="outline" onClick={() => setShowConfirm(false)}>
                キャンセル
              </Button>
              <Button
                className="bg-primary hover:bg-primary/90"
                onClick={async () => {
                  setShowConfirm(false)
                  await handleAddToCart()
                }}
              >
                予約に進む
              </Button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
