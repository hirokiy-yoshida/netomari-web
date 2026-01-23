import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

const getSessionUserId = async (request: Request) => {
  const cookie = request.headers.get('cookie') ?? ''
  const match = cookie.match(/(?:^|; )netomari_session=([^;]+)/)
  const sessionId = match?.[1]
  if (!sessionId) return null

  const session = await prisma.session.findUnique({
    where: { id: sessionId },
  })

  if (!session || session.expiresAt < new Date()) {
    if (session) {
      await prisma.session.delete({ where: { id: session.id } })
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
    const reservation = await prisma.reservation.findFirst({
      where: { id, userId },
      include: { rentalVehicle: true },
    })
    if (!reservation) {
      return NextResponse.json({ error: '予約が見つかりません。' }, { status: 404 })
    }

    return NextResponse.json({ reservation })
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

    const reservation = await prisma.reservation.findFirst({
      where: { id, userId },
    })
    if (!reservation) {
      return NextResponse.json({ error: '予約が見つかりません。' }, { status: 404 })
    }
    if (reservation.status === 'Cancelled') {
      return NextResponse.json({ reservation })
    }

    const updated = await prisma.$transaction(async (tx) => {
      const cancelled = await tx.reservation.update({
        where: { id },
        data: { status: 'Cancelled' },
      })

      const remaining = await tx.reservation.findMany({
        where: {
          rentalVehicleId: reservation.rentalVehicleId,
          status: 'Confirmed',
        },
      })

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

      await tx.rentalVehicle.update({
        where: { id: reservation.rentalVehicleId },
        data: {
          unavailableDates: Array.from(nextDates),
        },
      })

      return cancelled
    })

    return NextResponse.json({ reservation: updated })
  } catch (error) {
    console.error('Reservation cancel failed', error)
    return NextResponse.json({ error: '予約のキャンセルに失敗しました。' }, { status: 500 })
  }
}
