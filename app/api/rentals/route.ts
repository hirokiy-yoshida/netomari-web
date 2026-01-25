import { NextResponse } from "next/server"
import { createRentalVehicleRepository } from "@/lib/repositories/factory"

const toDate = (value: string) => {
  const [y, m, d] = value.split("-").map(Number)
  if (!y || !m || !d) return null
  return new Date(y, m - 1, d)
}

const addDays = (date: Date, days: number) => {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

const isWithinRange = (target: Date, start: Date, end: Date) => {
  return target.getTime() >= start.getTime() && target.getTime() <= end.getTime()
}

const isMaintenanceDay = (dateIso: string, unavailableDates: string[]) => {
  const date = toDate(dateIso)
  if (!date) return false
  return unavailableDates.some((blocked) => {
    const blockedDate = toDate(blocked)
    if (!blockedDate) return false
    const prev = addDays(blockedDate, -1)
    const next = addDays(blockedDate, 1)
    return date.getTime() === prev.getTime() || date.getTime() === next.getTime()
  })
}

const isAvailableForDates = (
  rental: {
    status: string
    unavailableDates: string[]
    maintenanceDates?: string[]
  },
  startDate?: string,
  endDate?: string
) => {
  if (rental.status !== "Available") return false
  if (!startDate || !endDate) return true

  const start = toDate(startDate)
  const end = toDate(endDate)
  if (!start || !end || end.getTime() <= start.getTime()) return false

  const maintenanceDates = rental.maintenanceDates ?? []
  const startIso = start.toISOString().slice(0, 10)
  if (maintenanceDates.includes(startIso) || isMaintenanceDay(startIso, rental.unavailableDates)) {
    return false
  }

  return rental.unavailableDates.every((blocked) => {
    const blockedDate = toDate(blocked)
    if (!blockedDate) return true
    return !isWithinRange(blockedDate, start, end)
  })
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const start = url.searchParams.get("start") ?? undefined
    const end = url.searchParams.get("end") ?? undefined

    const rentalRepo = createRentalVehicleRepository()
    const rentals = await rentalRepo.findMany()
    const mapped = rentals.map((rental) => ({
      id: rental.id,
      vehicle: rental.vehicle,
      location: rental.location,
      pricePerDay: rental.pricePerDay,
      availableDates: Array.isArray(rental.availableDates) ? rental.availableDates : [],
      unavailableDates: Array.isArray(rental.unavailableDates) ? rental.unavailableDates : [],
      maintenanceDates: Array.isArray(rental.maintenanceDates) ? rental.maintenanceDates : [],
      status: rental.status,
      options: Array.isArray(rental.options) ? rental.options : [],
    }))
    const filtered = mapped.filter((rental) => isAvailableForDates(rental, start, end))

    return NextResponse.json({
      rentals: filtered,
      total: filtered.length,
    })
  } catch (error) {
    console.error("Rental GET failed", error)
    return NextResponse.json({ error: "レンタル情報の取得に失敗しました。" }, { status: 500 })
  }
}
