import { NextResponse } from "next/server"
import { createActivityRepository, createRentalVehicleRepository } from "@/lib/repositories/factory"

const toDate = (value?: string) => {
  if (!value) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

const hasDateOverlap = (range: [Date, Date], activity: { startDate: Date | null; endDate: Date | null }) => {
  const [start, end] = range
  const activityStart = activity.startDate ?? start
  const activityEnd = activity.endDate ?? end
  return activityStart.getTime() <= end.getTime() && activityEnd.getTime() >= start.getTime()
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const rentalRepo = createRentalVehicleRepository()
    const activityRepo = createActivityRepository()
    const [rental, activities] = await Promise.all([
      rentalRepo.findById(id),
      activityRepo.findMany(),
    ])
    if (!rental) {
      return NextResponse.json({ error: "レンタル車両が見つかりません。" }, { status: 404 })
    }

    const url = new URL(request.url)
    const startParam = url.searchParams.get("start") ?? undefined
    const endParam = url.searchParams.get("end") ?? undefined
    const startDate = toDate(startParam)
    const endDate = toDate(endParam)
    const rentalRange = startDate && endDate && endDate.getTime() >= startDate.getTime()
      ? ([startDate, endDate] as [Date, Date])
      : null

    const rentalOptions = Array.isArray(rental.options) ? rental.options : []
    const nonActivityOptions = rentalOptions.filter(
      (option): option is { category?: string } =>
        typeof option === "object" && option !== null && (option as { category?: string }).category !== "Activity"
    )
    const activityOptions = activities
      .filter((activity) => {
        if (!rentalRange) return true
        return hasDateOverlap(rentalRange, {
          startDate: activity.startDate,
          endDate: activity.endDate,
        })
      })
      .map((activity) => ({
        id: activity.id,
        name: activity.name,
        description: activity.description,
        price: activity.price,
        type: "OneTime",
        category: "Activity",
        startDate: activity.startDate ? activity.startDate.toISOString().slice(0, 10) : undefined,
        endDate: activity.endDate ? activity.endDate.toISOString().slice(0, 10) : undefined,
      }))

    return NextResponse.json({
      rental: {
        id: rental.id,
        vehicle: rental.vehicle,
        location: rental.location,
        pricePerDay: rental.pricePerDay,
        availableDates: Array.isArray(rental.availableDates) ? rental.availableDates : [],
        unavailableDates: Array.isArray(rental.unavailableDates) ? rental.unavailableDates : [],
        maintenanceDates: Array.isArray(rental.maintenanceDates) ? rental.maintenanceDates : [],
        status: rental.status,
        options: [...nonActivityOptions, ...activityOptions],
      },
    })
  } catch (error) {
    console.error("Rental detail GET failed", error)
    return NextResponse.json({ error: "レンタル情報の取得に失敗しました。" }, { status: 500 })
  }
}
