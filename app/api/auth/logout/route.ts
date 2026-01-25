import { NextResponse } from 'next/server'
import { createSessionRepository } from '@/lib/repositories/factory'

const SESSION_COOKIE = 'netomari_session'

export async function POST(request: Request) {
  const cookie = request.headers.get('cookie') ?? ''
  const match = cookie.match(/(?:^|; )netomari_session=([^;]+)/)
  const sessionId = match?.[1]

  if (sessionId) {
    const sessionRepo = createSessionRepository()
    await sessionRepo.delete(sessionId)
  }

  const response = NextResponse.json({ ok: true })
  response.cookies.set(SESSION_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires: new Date(0),
  })

  return response
}
