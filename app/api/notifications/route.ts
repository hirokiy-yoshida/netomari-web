import { NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'

const SESSION_COOKIE = 'netomari_session'

const markReadSchema = z.object({
  ids: z.array(z.string()).optional(),
  storyId: z.string().optional(),
  all: z.boolean().optional(),
})

function getSessionId(request: Request) {
  const cookie = request.headers.get('cookie') ?? ''
  const match = cookie.match(/(?:^|; )netomari_session=([^;]+)/)
  return match?.[1]
}

async function getSessionUser(request: Request) {
  const sessionId = getSessionId(request)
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
  return session
}

export async function GET(request: Request) {
  const session = await getSessionUser(request)
  if (!session) {
    return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const status = searchParams.get('status')
  const storyId = searchParams.get('storyId')

  const notifications = await prisma.notification.findMany({
    where: {
      userId: session.userId,
      ...(status === 'unread' ? { readAt: null } : {}),
      ...(storyId ? { storyId } : {}),
    },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json({
    notifications: notifications.map((item) => ({
      id: item.id,
      type: item.type,
      message: item.message,
      storyId: item.storyId,
      questionId: item.questionId,
      answerId: item.answerId,
      createdAt: item.createdAt.toISOString(),
      readAt: item.readAt?.toISOString() ?? null,
    })),
  })
}

export async function PATCH(request: Request) {
  try {
    const session = await getSessionUser(request)
    if (!session) {
      return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401 })
    }

    const body = await request.json()
    const data = markReadSchema.parse(body)

    if (data.all) {
      await prisma.notification.updateMany({
        where: { userId: session.userId, readAt: null },
        data: { readAt: new Date() },
      })
    } else if (data.storyId) {
      await prisma.notification.updateMany({
        where: { userId: session.userId, storyId: data.storyId, readAt: null },
        data: { readAt: new Date() },
      })
    } else if (data.ids?.length) {
      await prisma.notification.updateMany({
        where: { userId: session.userId, id: { in: data.ids }, readAt: null },
        data: { readAt: new Date() },
      })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: '入力内容が不正です。' }, { status: 400 })
    }
    console.error('Notification PATCH failed', error)
    return NextResponse.json({ error: '通知の更新に失敗しました。' }, { status: 500 })
  }
}
