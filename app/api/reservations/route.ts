import { NextResponse } from 'next/server'
import { createRentalVehicleRepository, createReservationRepository, createSessionRepository } from '@/lib/repositories/factory'

const getSessionUserId = async (request: Request) => {
  const sessionRepo = createSessionRepository()

  const cookie = request.headers.get('cookie') ?? ''
  const match = cookie.match(/(?:^|; )netomari_session=([^;]+)/)
  const sessionId = match?.[1]
  if (!sessionId) return null

  const session = await sessionRepo.findById(sessionId)

  if (!session || session.expiresAt < new Date()) {
    if (session) {
      await sessionRepo.delete(session.id)
    }
    return null
  }

  return session.userId
}

export async function GET(request: Request) {
  const userId = await getSessionUserId(request)
  if (!userId) {
    return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401 })
  }

  try {
    const reservationRepo = createReservationRepository()
    const rentalVehicleRepo = createRentalVehicleRepository()
    const reservations = await reservationRepo.findMany(userId)
    const reservationsWithVehicle = await Promise.all(
      reservations.map(async (reservation) => {
        const rentalVehicle = await rentalVehicleRepo.findById(reservation.rentalVehicleId)
        return {
          ...reservation,
          rentalVehicle,
        }
      })
    )

    return NextResponse.json({ reservations: reservationsWithVehicle })
  } catch (error) {
    console.error('Reservation GET failed', error)
    return NextResponse.json({ error: '予約の取得に失敗しました。' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  const userId = await getSessionUserId(request)
  if (!userId) {
    return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const {
      rentalVehicleId,
      startDate,
      endDate,
      days,
      options,
      paymentMethod,
    } = body ?? {}

    if (!rentalVehicleId || !startDate || !endDate || !days) {
      return NextResponse.json({ error: '必須項目が不足しています。' }, { status: 400 })
    }

    const rentalVehicleRepo = createRentalVehicleRepository()
    const rentalVehicle = await rentalVehicleRepo.findById(rentalVehicleId)
    if (!rentalVehicle) {
      return NextResponse.json({ error: 'レンタル車両が見つかりません。' }, { status: 404 })
    }

    const parsedStart = new Date(startDate)
    const parsedEnd = new Date(endDate)
    if (Number.isNaN(parsedStart.getTime()) || Number.isNaN(parsedEnd.getTime()) || parsedEnd <= parsedStart) {
      return NextResponse.json({ error: '日付を確認してください。' }, { status: 400 })
    }

    const reservedDates: string[] = []
    const current = new Date(parsedStart)
    while (current.getTime() <= parsedEnd.getTime()) {
      reservedDates.push(current.toISOString().slice(0, 10))
      current.setDate(current.getDate() + 1)
    }

    const baseTotal = rentalVehicle.pricePerDay * Number(days)
    const optionList = Array.isArray(options) ? options : []
    const optionsTotal = optionList.reduce((sum, option) => {
      const price = Number(option?.price ?? 0)
      const type = option?.type === 'PerDay' ? 'PerDay' : 'OneTime'
      return sum + price * (type === 'PerDay' ? Number(days) : 1)
    }, 0)
    const subtotal = baseTotal + optionsTotal
    const tax = Math.floor(subtotal * 0.1)
    const total = subtotal + tax

    const reservationRepo = createReservationRepository()
    const reservation = await reservationRepo.create({
      userId,
      rentalVehicleId,
      startDate: parsedStart,
      endDate: parsedEnd,
      days: Number(days),
      subtotal,
      tax,
      total,
      options: optionList,
      paymentMethod: paymentMethod ?? 'credit_card',
      status: 'Confirmed',
    })

    await rentalVehicleRepo.addUnavailableDates(rentalVehicleId, reservedDates)

    return NextResponse.json({
      reservation: {
        ...reservation,
        rentalVehicle,
      },
    })
  } catch (error) {
    console.error('Reservation POST failed', error)
    return NextResponse.json({ error: '予約の作成に失敗しました。' }, { status: 500 })
  }
}
