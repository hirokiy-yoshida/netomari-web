import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { createUserRepository, createSessionRepository } from '@/lib/repositories/factory'

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
})

const SESSION_COOKIE = 'netomari_session'
const SESSION_DAYS = 30

export async function POST(request: Request) {
  try {
    const userRepo = createUserRepository()
    const sessionRepo = createSessionRepository()

    const body = await request.json()
    const data = loginSchema.parse(body)

    const user = await userRepo.findByEmail(data.email)

    if (!user) {
      return NextResponse.json(
        { error: 'メールアドレスまたはパスワードが正しくありません。' },
        { status: 401 }
      )
    }

    const passwordOk = await bcrypt.compare(data.password, user.passwordHash)
    if (!passwordOk) {
      return NextResponse.json(
        { error: 'メールアドレスまたはパスワードが正しくありません。' },
        { status: 401 }
      )
    }

    const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000)
    const session = await sessionRepo.create({
      userId: user.id,
      expiresAt,
    })

    const response = NextResponse.json({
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
      },
    })

    response.cookies.set(SESSION_COOKIE, session.id, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      expires: expiresAt,
    })

    return response
  } catch (error) {
    console.error('[/api/auth/login] Error occurred:', error)

    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: '入力内容が不正です。' }, { status: 400 })
    }

    if (error instanceof Error) {
      console.error('[/api/auth/login] Error message:', error.message)
      console.error('[/api/auth/login] Error stack:', error.stack)
    }

    return NextResponse.json({ error: 'ログインに失敗しました。' }, { status: 500 })
  }
}
