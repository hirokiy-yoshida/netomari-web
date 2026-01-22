import { NextResponse } from "next/server"
import { getRentalById } from "@/lib/rentals"

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const rental = await getRentalById(id)
    if (!rental) {
      return NextResponse.json({ error: "レンタル車両が見つかりません。" }, { status: 404 })
    }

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
        options: Array.isArray(rental.options) ? rental.options : [],
      },
    })
  } catch (error) {
    console.error("Rental detail GET failed", error)
    return NextResponse.json({ error: "レンタル情報の取得に失敗しました。" }, { status: 500 })
  }
}
