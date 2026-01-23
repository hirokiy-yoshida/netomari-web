import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

const SESSION_COOKIE = 'netomari_session'

export async function GET(request: Request) {
  const cookie = request.headers.get('cookie') ?? ''
  const match = cookie.match(/(?:^|; )netomari_session=([^;]+)/)
  const sessionId = match?.[1]

  if (!sessionId) {
    return NextResponse.json({ user: null }, { status: 200 })
  }

  const session = await prisma.session.findUnique({
    where: { id: sessionId },
    include: { user: true },
  })

  if (!session || session.expiresAt < new Date()) {
    if (session) {
      await prisma.session.delete({ where: { id: session.id } })
    }
    return NextResponse.json({ user: null }, { status: 200 })
  }

  const user = session.user
  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      rank: user.rank,
      phoneNumber: user.phoneNumber,
      dateOfBirth: user.dateOfBirth ? user.dateOfBirth.toISOString() : null,
      postalCode: user.postalCode,
      prefecture: user.prefecture,
      city: user.city,
      address: user.address,
      building: user.building,
      createdAt: user.createdAt.toISOString(),
    },
  })
}
