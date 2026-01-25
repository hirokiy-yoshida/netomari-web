import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { createUserRepository, createSessionRepository } from '@/lib/repositories/factory'

const optionalTrimmed = z.preprocess((value) => {
  if (typeof value !== 'string') return value
  const trimmed = value.trim()
  return trimmed === '' ? null : trimmed
}, z.string().optional().nullable())

const registerSchema = z
  .object({
    email: z.string().trim().email(),
    password: z
      .string()
      .min(8)
      .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/, {
        message: 'パスワードは英字の大文字・小文字、数字、記号を含めてください。',
      }),
    firstName: z.string().trim().min(1),
    lastName: z.string().trim().min(1),
    phoneNumber: optionalTrimmed.refine((value) => !value || /^[0-9-]+$/.test(value)),
    dateOfBirth: optionalTrimmed,
    postalCode: optionalTrimmed.refine((value) => !value || /^\d{3}-?\d{4}$/.test(value)),
    prefecture: optionalTrimmed,
    city: optionalTrimmed,
    address: optionalTrimmed,
    building: optionalTrimmed,
  })
  .superRefine((data, ctx) => {
    if (data.postalCode) {
      if (!data.prefecture || !data.city || !data.address) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: '住所（都道府県・市区町村・番地）は必須です。',
        })
      }
    }
  })

const SESSION_COOKIE = 'netomari_session'
const SESSION_DAYS = 30

export async function POST(request: Request) {
  try {
    const userRepo = createUserRepository()
    const sessionRepo = createSessionRepository()

    const body = await request.json()
    const data = registerSchema.parse(body)

    const existing = await userRepo.findByEmail(data.email)

    if (existing) {
      return NextResponse.json(
        { error: 'このメールアドレスは既に登録されています。' },
        { status: 409 }
      )
    }

    const passwordHash = await bcrypt.hash(data.password, 10)
    const dateOfBirth = data.dateOfBirth ? new Date(data.dateOfBirth) : null

    if (dateOfBirth && Number.isNaN(dateOfBirth.getTime())) {
      return NextResponse.json({ error: '生年月日が不正です。' }, { status: 400 })
    }

    const user = await userRepo.create({
      email: data.email,
      passwordHash,
      firstName: data.firstName,
      lastName: data.lastName,
      phoneNumber: data.phoneNumber ?? null,
      dateOfBirth,
      postalCode: data.postalCode ?? null,
      prefecture: data.prefecture ?? null,
      city: data.city ?? null,
      address: data.address ?? null,
      building: data.building ?? null,
    })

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
        createdAt: user.createdAt.toISOString(),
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
    console.error('[/api/auth/register] Error occurred:', error)

    if (error instanceof z.ZodError) {
      const message = error.issues?.[0]?.message ?? '入力内容が不正です。'
      console.error('[/api/auth/register] Validation error:', error.issues)
      return NextResponse.json({ error: message }, { status: 400 })
    }

    // Salesforceエラーの詳細ログ
    if (error instanceof Error) {
      console.error('[/api/auth/register] Error message:', error.message)
      console.error('[/api/auth/register] Error stack:', error.stack)
    }

    return NextResponse.json({ error: '登録に失敗しました。' }, { status: 500 })
  }
}
