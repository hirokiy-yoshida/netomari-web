import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createSessionRepository, createUserRepository } from '@/lib/repositories/factory'

const profileSchema = z.object({
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  phoneNumber: z.string().optional().nullable(),
  dateOfBirth: z.string().optional().nullable(),
  postalCode: z.string().optional().nullable(),
  prefecture: z.string().optional().nullable(),
  city: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
  building: z.string().optional().nullable(),
})

function getSessionId(request: Request) {
  const cookie = request.headers.get('cookie') ?? ''
  const match = cookie.match(/(?:^|; )netomari_session=([^;]+)/)
  return match?.[1]
}

export async function GET(request: Request) {
  const sessionId = getSessionId(request)
  if (!sessionId) {
    return NextResponse.json({ user: null }, { status: 401 })
  }

  const sessionRepo = createSessionRepository()
  const session = await sessionRepo.findById(sessionId)

  if (!session || session.expiresAt < new Date()) {
    if (session) {
      await sessionRepo.delete(session.id)
    }
    return NextResponse.json({ user: null }, { status: 401 })
  }

  // Fetch user from the appropriate data source (Prisma or Salesforce)
  const userRepository = createUserRepository()
  const user = await userRepository.findById(session.userId)

  if (!user) {
    // User not found, clean up the session
    await sessionRepo.delete(session.id)
    return NextResponse.json({ user: null }, { status: 401 })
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

export async function PATCH(request: Request) {
  try {
    const sessionId = getSessionId(request)
    if (!sessionId) {
      return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401 })
    }

    const sessionRepo = createSessionRepository()
    const session = await sessionRepo.findById(sessionId)

    if (!session || session.expiresAt < new Date()) {
      if (session) {
        await sessionRepo.delete(session.id)
      }
      return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401 })
    }

    const body = await request.json()
    const data = profileSchema.parse(body)
    const dateOfBirth = data.dateOfBirth ? new Date(data.dateOfBirth) : undefined

    if (dateOfBirth && Number.isNaN(dateOfBirth.getTime())) {
      return NextResponse.json({ error: '生年月日が不正です。' }, { status: 400 })
    }

    // Update user using repository pattern
    const userRepository = createUserRepository()
    const user = await userRepository.update(session.userId, {
      firstName: data.firstName,
      lastName: data.lastName,
      phoneNumber: data.phoneNumber ?? null,
      dateOfBirth: dateOfBirth,
      postalCode: data.postalCode ?? null,
      prefecture: data.prefecture ?? null,
      city: data.city ?? null,
      address: data.address ?? null,
      building: data.building ?? null,
    })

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
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: '入力内容が不正です。' }, { status: 400 })
    }
    return NextResponse.json({ error: '更新に失敗しました。' }, { status: 500 })
  }
}
