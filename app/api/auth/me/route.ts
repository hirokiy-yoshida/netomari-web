import { NextResponse } from 'next/server'
import { createSessionRepository, createUserRepository } from '@/lib/repositories/factory'

export async function GET(request: Request) {
  const cookie = request.headers.get('cookie') ?? ''
  const match = cookie.match(/(?:^|; )netomari_session=([^;]+)/)
  const sessionId = match?.[1]

  if (!sessionId) {
    return NextResponse.json({ user: null }, { status: 200 })
  }

  const sessionRepo = createSessionRepository()
  const session = await sessionRepo.findById(sessionId)

  if (!session || session.expiresAt < new Date()) {
    if (session) {
      await sessionRepo.delete(session.id)
    }
    return NextResponse.json({ user: null }, { status: 200 })
  }

  // Fetch user from the appropriate data source (Prisma or Salesforce)
  const userRepository = createUserRepository()
  const user = await userRepository.findById(session.userId)

  if (!user) {
    // User not found, clean up the session
    await sessionRepo.delete(session.id)
    return NextResponse.json({ user: null }, { status: 200 })
  }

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
