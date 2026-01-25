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

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = await getSessionUserId(request)
  if (!userId) {
    return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401 })
  }

  try {
    const { id } = await params
    const reservationRepo = createReservationRepository()
    const rentalVehicleRepo = createRentalVehicleRepository()
    const reservation = await reservationRepo.findById(id)
    if (!reservation) {
      return NextResponse.json({ error: '予約が見つかりません。' }, { status: 404 })
    }
    if (reservation.userId !== userId) {
      return NextResponse.json({ error: '予約が見つかりません。' }, { status: 404 })
    }
    const rentalVehicle = await rentalVehicleRepo.findById(reservation.rentalVehicleId)

    return NextResponse.json({
      reservation: {
        ...reservation,
        rentalVehicle,
      },
    })
  } catch (error) {
    console.error('Reservation detail GET failed', error)
    return NextResponse.json({ error: '予約の取得に失敗しました。' }, { status: 500 })
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = await getSessionUserId(request)
  if (!userId) {
    return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401 })
  }

  try {
    const { id } = await params
    const body = await request.json().catch(() => ({}))
    if (body?.action !== 'cancel') {
      return NextResponse.json({ error: '不正なリクエストです。' }, { status: 400 })
    }

    const reservationRepo = createReservationRepository()
    const rentalVehicleRepo = createRentalVehicleRepository()
    const reservation = await reservationRepo.findById(id)
    if (!reservation) {
      return NextResponse.json({ error: '予約が見つかりません。' }, { status: 404 })
    }
    if (reservation.userId !== userId) {
      return NextResponse.json({ error: '予約が見つかりません。' }, { status: 404 })
    }
    if (reservation.status === 'Cancelled') {
      return NextResponse.json({ reservation })
    }

    const updated = await reservationRepo.update(id, { status: 'Cancelled' })

    const remaining = await reservationRepo.findByRentalVehicleId(
      reservation.rentalVehicleId,
      'Confirmed'
    )
    const nextDates = new Set<string>()
    remaining.forEach((item) => {
      const start = new Date(item.startDate)
      const end = new Date(item.endDate)
      if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return
      const current = new Date(start)
      while (current.getTime() <= end.getTime()) {
        nextDates.add(current.toISOString().slice(0, 10))
        current.setDate(current.getDate() + 1)
      }
    })

    await rentalVehicleRepo.update(reservation.rentalVehicleId, {
      unavailableDates: Array.from(nextDates),
    })

    return NextResponse.json({ reservation: updated })
  } catch (error) {
    console.error('Reservation cancel failed', error)
    return NextResponse.json({ error: '予約のキャンセルに失敗しました。' }, { status: 500 })
  }
}
