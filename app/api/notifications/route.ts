import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createNotificationRepository, createSessionRepository } from '@/lib/repositories/factory'

const markReadSchema = z.object({
  ids: z.array(z.string()).optional(),
  storyId: z.string().optional(),
  all: z.boolean().optional(),
})

async function getSessionUserId(request: Request) {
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

  const { searchParams } = new URL(request.url)
  const status = searchParams.get('status')
  const storyId = searchParams.get('storyId')

  const notificationRepo = createNotificationRepository()
  const notifications = status === 'unread'
    ? await notificationRepo.findUnread(userId)
    : await notificationRepo.findMany(userId)
  const filtered = storyId ? notifications.filter((item) => item.storyId === storyId) : notifications

  return NextResponse.json({
    notifications: filtered.map((item) => ({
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
    const userId = await getSessionUserId(request)
    if (!userId) {
      return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401 })
    }

    const body = await request.json()
    const data = markReadSchema.parse(body)
    const notificationRepo = createNotificationRepository()

    if (data.all) {
      await notificationRepo.markAllAsRead(userId)
    } else if (data.storyId) {
      const notifications = await notificationRepo.findUnread(userId)
      const targets = notifications.filter((item) => item.storyId === data.storyId)
      await Promise.all(targets.map((item) => notificationRepo.markAsRead(item.id)))
    } else if (data.ids?.length) {
      await Promise.all(data.ids.map((id) => notificationRepo.markAsRead(id)))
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
