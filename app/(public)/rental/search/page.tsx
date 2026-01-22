"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Search, MapPin, Calendar, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { getVehicleTypeLabel } from "@/lib/vehicle-types"
import { getCurrentUser } from "@/lib/auth"
import type { RentalVehicle } from "@/types"

export default function RentalSearchPage() {
  const router = useRouter()
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [hasSearched, setHasSearched] = useState(false)
  const [dateError, setDateError] = useState("")
  const [selectedType, setSelectedType] = useState<string>("All")
  const [calendarMonth, setCalendarMonth] = useState<Date | null>(null)
  const [rentals, setRentals] = useState<RentalVehicle[]>([])
  const [allRentals, setAllRentals] = useState<RentalVehicle[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isCatalogLoading, setIsCatalogLoading] = useState(false)
  const [loadError, setLoadError] = useState("")
  const [confirmTarget, setConfirmTarget] = useState<RentalVehicle | null>(null)

  const parseDate = (value: string) => {
    const [y, m, d] = value.split("-").map(Number)
    if (!y || !m || !d) return null
    return new Date(y, m - 1, d)
  }

  const isMaintenanceAroundReservation = (date: Date, unavailableDates: string[]) => {
    return unavailableDates.some((blocked) => {
      const blockedDate = parseDate(blocked)
      if (!blockedDate) return false
      const prev = new Date(blockedDate)
      prev.setDate(prev.getDate() - 1)
      const next = new Date(blockedDate)
      next.setDate(next.getDate() + 1)
      return date.getTime() === prev.getTime() || date.getTime() === next.getTime()
    })
  }

  const todayIso = useMemo(() => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return today.toISOString().slice(0, 10)
  }, [])

  useEffect(() => {
    if (!startDate || !endDate) {
      setDateError("")
      return
    }
    const start = parseDate(startDate)
    const end = parseDate(endDate)
    if (!start || !end || end.getTime() <= start.getTime()) {
      setDateError("利用開始日と終了日を正しく選択してください。")
      return
    }
    setDateError("")
    setHasSearched(true)
    const params = new URLSearchParams()
    params.set("start", startDate)
    params.set("end", endDate)
    router.push(`/rental/search?${params.toString()}`)
  }, [startDate, endDate, router])

  const getReservationState = (rental: RentalVehicle) => {
    if (selectedType === "All") {
      return { canReserve: false, message: "車両タイプを選択してください。" }
    }
    if (!startDate || !endDate) {
      return { canReserve: false, message: "利用開始日と終了日を選択してください。" }
    }
    if (rental.status !== "Available") {
      return { canReserve: false, message: "現在予約できません。" }
    }
    const start = parseDate(startDate)
    const end = parseDate(endDate)
    if (!start || !end || end.getTime() <= start.getTime()) {
      return { canReserve: false, message: "日付を確認してください。" }
    }

    const startIso = start.toISOString().slice(0, 10)
    if (
      rental.maintenanceDates?.includes(startIso) ||
      isMaintenanceAroundReservation(start, rental.unavailableDates ?? [])
    ) {
      return { canReserve: false, message: "メンテナンスのため予約できません。" }
    }

    const hasOverlap = (rental.unavailableDates ?? []).some((blocked) => {
      const blockedDate = parseDate(blocked)
      if (!blockedDate) return false
      return blockedDate.getTime() >= start.getTime() && blockedDate.getTime() <= end.getTime()
    })
    if (hasOverlap) {
      return { canReserve: false, message: "予約が入っています。" }
    }

    return { canReserve: true, message: "" }
  }

  const handleConfirmReservation = async () => {
    if (!confirmTarget) return
    const redirect = `/rental/${confirmTarget.id}?start=${startDate}&end=${endDate}`
    const user = await getCurrentUser()
    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent(redirect)}`)
      return
    }
    router.push(redirect)
  }

  useEffect(() => {
    let isActive = true

    const loadRentals = async () => {
      setIsLoading(true)
      setLoadError("")
      try {
        const params = new URLSearchParams()
        if (startDate) params.set("start", startDate)
        if (endDate) params.set("end", endDate)
        const response = await fetch(`/api/rentals${params.toString() ? `?${params}` : ""}`, {
          cache: "no-store",
        })
        if (!response.ok) {
          const data = await response.json().catch(() => ({}))
          if (isActive) {
            setLoadError(data?.error ?? "レンタル情報の取得に失敗しました。")
          }
          return
        }
        const data = await response.json()
        if (isActive) {
          setRentals(data?.rentals ?? [])
        }
      } catch {
        if (isActive) {
          setLoadError("レンタル情報の取得に失敗しました。")
        }
      } finally {
        if (isActive) setIsLoading(false)
      }
    }

    loadRentals()

    return () => {
      isActive = false
    }
  }, [startDate, endDate])

  useEffect(() => {
    let isActive = true

    const loadAllRentals = async () => {
      setIsCatalogLoading(true)
      try {
        const response = await fetch("/api/rentals", { cache: "no-store" })
        if (!response.ok) return
        const data = await response.json()
        if (isActive) {
          setAllRentals(data?.rentals ?? [])
        }
      } catch {
        // ignore
      } finally {
        if (isActive) setIsCatalogLoading(false)
      }
    }

    loadAllRentals()

    return () => {
      isActive = false
    }
  }, [])

  const filteredRentals = useMemo(() => {
    if (selectedType === "All") return rentals
    return rentals.filter((rental) => rental.vehicle.type === selectedType)
  }, [rentals, selectedType])

  const filteredCatalogRentals = useMemo(() => {
    if (selectedType === "All") return allRentals
    return allRentals.filter((rental) => rental.vehicle.type === selectedType)
  }, [allRentals, selectedType])

  useEffect(() => {
    if (!startDate) return
    const base = new Date(startDate)
    if (Number.isNaN(base.getTime())) return
    setCalendarMonth(new Date(base.getFullYear(), base.getMonth(), 1))
  }, [startDate])

  const totalCount = useMemo(() => filteredCatalogRentals.length, [filteredCatalogRentals])

  const availableDays = useMemo(() => {
    if (!calendarMonth) return new Set<string>()
    const baseDate = calendarMonth
    if (Number.isNaN(baseDate.getTime())) return new Set<string>()

    const month = baseDate.getMonth()
    const year = baseDate.getFullYear()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const days = new Set<string>()

    const pool = selectedType === "All"
      ? allRentals
      : allRentals.filter((rental) => rental.vehicle.type === selectedType)

    for (let day = 1; day <= daysInMonth; day += 1) {
      const date = new Date(year, month, day)
      const iso = date.toISOString().slice(0, 10)
      const hasAvailability = pool.some((rental) => {
        if (rental.status !== "Available") return false
        if (rental.unavailableDates?.includes(iso)) return false
        if (rental.maintenanceDates?.includes(iso)) return false
        if (isMaintenanceAroundReservation(date, rental.unavailableDates ?? [])) return false
        return true
      })
      if (hasAvailability) {
        days.add(iso)
      }
    }

    return days
  }, [calendarMonth, allRentals, selectedType])

  const calendarDays = useMemo(() => {
    if (!calendarMonth) return []
    const baseDate = calendarMonth
    if (Number.isNaN(baseDate.getTime())) return []
    const month = baseDate.getMonth()
    const year = baseDate.getFullYear()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const firstDay = new Date(year, month, 1).getDay()
    const days: Array<{ label: string; iso: string | null; available: boolean; inRange: boolean; isStart: boolean; isEnd: boolean; isPast: boolean }> = []
    for (let i = 0; i < firstDay; i += 1) {
      days.push({ label: "", iso: null, available: false, inRange: false, isStart: false, isEnd: false, isPast: false })
    }
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const selectedStart = startDate ? new Date(startDate) : null
    const selectedEnd = endDate ? new Date(endDate) : null
    if (selectedStart) selectedStart.setHours(0, 0, 0, 0)
    if (selectedEnd) selectedEnd.setHours(0, 0, 0, 0)
    for (let day = 1; day <= daysInMonth; day += 1) {
      const date = new Date(year, month, day)
      const iso = date.toISOString().slice(0, 10)
      const isPast = date.getTime() < today.getTime()
      const inRange = Boolean(
        selectedStart &&
          selectedEnd &&
          date.getTime() >= selectedStart.getTime() &&
          date.getTime() <= selectedEnd.getTime()
      )
      const isStart = Boolean(selectedStart && date.getTime() === selectedStart.getTime())
      const isEnd = Boolean(selectedEnd && date.getTime() === selectedEnd.getTime())
      const available = !isPast && availableDays.has(iso)
      days.push({ label: String(day), iso, available, inRange, isStart, isEnd, isPast })
    }
    return days
  }, [calendarMonth, availableDays, startDate, endDate])

  const calendarTitle = useMemo(() => {
    if (!calendarMonth) return ""
    return calendarMonth.toLocaleDateString("ja-JP", { year: "numeric", month: "long" })
  }, [calendarMonth])

  const hasReservationOverlap = useMemo(() => {
    if (!startDate || !endDate) return false
    if (selectedType === "All") return false
    const start = parseDate(startDate)
    const end = parseDate(endDate)
    if (!start || !end || end.getTime() <= start.getTime()) return false
    const pool = allRentals.filter((rental) => rental.vehicle.type === selectedType)
    return pool.some((rental) =>
      (rental.unavailableDates ?? []).some((blocked) => {
        const blockedDate = parseDate(blocked)
        if (!blockedDate) return false
        return blockedDate.getTime() >= start.getTime() && blockedDate.getTime() <= end.getTime()
      })
    )
  }, [startDate, endDate, selectedType, allRentals])

  const handleMonthChange = (direction: "prev" | "next") => {
    if (!calendarMonth) return
    const delta = direction === "prev" ? -1 : 1
    const next = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + delta, 1)
    setCalendarMonth(next)
  }

  return (
    <main className="min-h-screen">
      
      {/* Hero Section with Search */}
      <section className="bg-gradient-to-br from-primary/10 via-background to-primary/5 pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-8">
            <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-4">
              レンタル検索
            </h1>
            <p className="text-lg text-muted-foreground">
              豊富なキャンピングカーラインナップから、あなたにぴったりの1台を見つけよう
            </p>
          </div>

          {/* Search Form */}
          <div className="max-w-4xl mx-auto bg-card rounded-2xl p-6 border border-border shadow-lg">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  利用開始日
                </label>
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
                <label className="block text-sm font-medium text-foreground mb-2">
                  利用終了日
                </label>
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
            {startDate && !endDate && (
              <p className="text-xs text-muted-foreground mb-2">
                利用終了日を選択してください。
              </p>
            )}
            {dateError && (
              <p className="text-xs text-red-500 mb-3">{dateError}</p>
            )}

            <div className="mb-4">
              <label className="block text-sm font-medium text-foreground mb-2">
                車両タイプ
              </label>
              <div className="flex flex-wrap gap-2">
                {["All", "VanCon", "CabCon", "BusCon", "Trailer", "KeiVan"].map((type) => (
                  <Button
                    key={type}
                    variant={selectedType === type ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedType(type)}
                  >
                    {type === "All" ? "すべて" : getVehicleTypeLabel(type)}
                  </Button>
                ))}
              </div>
              {selectedType === "All" && (
                <div className="mt-2 rounded-lg border border-border bg-muted/30 px-3 py-2 text-xs text-muted-foreground space-y-1">
                  <p>予約するには車両タイプを選択してください。</p>
                  <p>予約手順：利用開始日と利用終了日を選択 → 車両タイプを選択 → 空きがある車両の「予約する」ボタンから予約に進めます。</p>
                </div>
              )}
              {selectedType !== "All" && startDate && endDate && hasReservationOverlap && (
                <div className="mt-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  既に予約が入っています。別の日付を選択してください。
                </div>
              )}
            </div>

          </div>
        </div>
      </section>

      {startDate && calendarMonth && (
        <section className="py-10 border-t border-border bg-muted/20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-foreground">空き状況カレンダー</h3>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => handleMonthChange("prev")}>
                  前月
                </Button>
                <span className="text-sm text-muted-foreground">{calendarTitle}</span>
                <Button variant="outline" size="sm" onClick={() => handleMonthChange("next")}>
                  翌月
                </Button>
              </div>
            </div>
            <div className="grid grid-cols-7 gap-2 text-xs text-muted-foreground mb-2">
              {["日", "月", "火", "水", "木", "金", "土"].map((label) => (
                <div key={label} className="text-center">{label}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-2">
              {calendarDays.map((day, index) => (
                <div
                  key={`${day.label}-${index}`}
                  className={`h-12 rounded-lg border border-border flex flex-col items-center justify-center text-sm ${
                    day.iso
                      ? day.isPast
                        ? "bg-muted text-muted-foreground"
                        : day.inRange
                          ? "bg-primary/10 text-primary"
                          : day.available
                            ? "bg-green-50 text-green-700"
                            : "bg-muted text-muted-foreground"
                      : "bg-transparent border-transparent"
                  } ${day.isStart || day.isEnd ? "ring-1 ring-primary" : ""}`}
                >
                  {day.label}
                  {day.iso && day.available && !day.inRange && (
                    <span className="mt-1 text-[10px]">空きあり</span>
                  )}
                  {day.iso && day.isStart && (
                    <span className="mt-1 text-[10px]">開始</span>
                  )}
                  {day.iso && day.isEnd && (
                    <span className="mt-1 text-[10px]">終了</span>
                  )}
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              空きありは該当タイプの車両が1台以上利用可能な日です。
            </p>
            
          </div>
        </section>
      )}

      

      {/* Results */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-foreground">
              レンタル可能な車両{" "}
              <span className="text-muted-foreground">
                ({totalCount}件)
              </span>
            </h2>
            <select className="px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary">
              <option>人気順</option>
              <option>料金が安い順</option>
              <option>料金が高い順</option>
            </select>
          </div>

          {loadError && (
            <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {loadError}
            </div>
          )}

          {isCatalogLoading ? (
            <div className="rounded-lg border border-dashed border-border p-6 text-center text-muted-foreground">
              レンタル車両を読み込み中...
            </div>
          ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredCatalogRentals.map((rental) => {
              const { vehicle } = rental
              const reservationState = getReservationState(rental)
              const canReserve = reservationState.canReserve
              const isDateSelected = Boolean(startDate && endDate)
              const formatPrice = (price: number) => {
                return new Intl.NumberFormat('ja-JP', {
                  style: 'currency',
                  currency: 'JPY',
                }).format(price)
              }

              return (
                <article
                  key={rental.id}
                  className="bg-card rounded-lg overflow-hidden border border-border hover:border-primary/30 hover:shadow-md transition-all duration-300 h-full"
                >
                    <div className="flex flex-col h-full">
                      {/* Image */}
                      <div className="relative h-36 bg-muted flex-shrink-0">
                        <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
                          <Search className="w-8 h-8" />
                        </div>
                      </div>

                      {/* Content */}
                      <div className="flex-1 p-4 flex flex-col">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <span className="inline-block px-2 py-1 text-[10px] bg-primary/10 text-primary rounded mb-2">
                              {getVehicleTypeLabel(vehicle.type)}
                            </span>
                            <h3 className="text-base font-semibold text-foreground group-hover:text-primary transition-colors">
                              {vehicle.name}
                            </h3>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-bold text-primary">
                              {formatPrice(rental.pricePerDay)}
                            </p>
                            <p className="text-[10px] text-muted-foreground">/日</p>
                          </div>
                        </div>

                        <p className="text-xs text-muted-foreground mb-3">
                          {vehicle.description}
                        </p>

                        <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                          <div className="flex items-center gap-1.5">
                            <MapPin className="w-4 h-4" />
                            <span>{rental.location}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Users className="w-4 h-4" />
                            <span>{vehicle.specs.capacity}人乗り</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span>就寝{vehicle.specs.sleepCapacity}名</span>
                          </div>
                        </div>

                        <div className="mt-3 space-y-2">
                          <div className="flex flex-wrap gap-2 text-[10px] text-muted-foreground">
                            {vehicle.features.slice(0, 3).map((feature) => (
                              <span
                                key={feature}
                                className="rounded-full bg-muted px-2 py-1 text-foreground"
                              >
                                {feature}
                              </span>
                            ))}
                            {vehicle.features.length > 3 && (
                              <span className="text-muted-foreground">
                                +{vehicle.features.length - 3}
                              </span>
                            )}
                          </div>
                          <div className="grid grid-cols-3 gap-2 text-[10px] text-muted-foreground">
                            <div className="rounded bg-muted px-2 py-1 text-center">
                              全長 {vehicle.specs.length}cm
                            </div>
                            <div className="rounded bg-muted px-2 py-1 text-center">
                              全幅 {vehicle.specs.width}cm
                            </div>
                            <div className="rounded bg-muted px-2 py-1 text-center">
                              全高 {vehicle.specs.height}cm
                            </div>
                          </div>
                        </div>

                        <div className="mt-auto pt-3 border-t border-border">
                          <Button
                            size="sm"
                            variant="outline"
                            className="w-full"
                            disabled={!canReserve}
                            onClick={async (event) => {
                              event.preventDefault()
                              if (!canReserve) return
                              setConfirmTarget(rental)
                            }}
                          >
                            {canReserve ? "予約する" : "予約不可"}
                          </Button>
                          {!isDateSelected && (
                            <p className="mt-2 text-[10px] text-muted-foreground text-center">
                              日付を選択すると予約できます。
                            </p>
                          )}
                          {isDateSelected && !canReserve && reservationState.message && (
                            <p className="mt-2 text-[10px] text-muted-foreground text-center">
                              {reservationState.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
              )
            })}
          </div>
          )}

          {hasSearched && startDate && endDate && !isLoading && totalCount === 0 && (
            <div className="mt-8 rounded-lg border border-dashed border-border p-6 text-center text-muted-foreground">
              選択した日付では利用できる車両がありません。
            </div>
          )}
        </div>
      </section>

      {confirmTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-md rounded-2xl bg-card p-6 shadow-xl">
            <h2 className="text-lg font-semibold text-foreground mb-4">選択内容の確認</h2>
            <div className="space-y-2 text-sm text-muted-foreground">
              <div>
                <span className="text-foreground font-medium">車両:</span>{" "}
                {confirmTarget.vehicle.name}
              </div>
              <div>
                <span className="text-foreground font-medium">期間:</span>{" "}
                {startDate} 〜 {endDate}
              </div>
              <div>
                <span className="text-foreground font-medium">料金/日:</span>{" "}
                ¥{confirmTarget.pricePerDay.toLocaleString()}
              </div>
            </div>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button variant="outline" onClick={() => setConfirmTarget(null)}>
                キャンセル
              </Button>
              <Button className="bg-primary hover:bg-primary/90" onClick={handleConfirmReservation}>
                予約に進む
              </Button>
            </div>
          </div>
        </div>
      )}

    </main>
  )
}

