import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createSessionRepository, createStoryQuestionRepository } from '@/lib/repositories/factory'

const questionSchema = z.object({
  content: z.string().min(1),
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

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string; questionId: string }> }
) {
  try {
    const userId = await getSessionUserId(request)
    if (!userId) {
      return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401 })
    }

    const { id, questionId } = await params
    const questionRepo = createStoryQuestionRepository()
    const question = await questionRepo.findById(questionId)

    if (!question || question.storyId !== id) {
      return NextResponse.json({ error: '質問が見つかりません。' }, { status: 404 })
    }

    if (question.authorId !== userId) {
      return NextResponse.json({ error: '権限がありません。' }, { status: 403 })
    }

    const body = await request.json()
    const data = questionSchema.parse(body)

    const updated = await questionRepo.update(questionId, data.content)

    return NextResponse.json({
      question: {
        id: updated.id,
        content: updated.content,
        createdAt: updated.createdAt.toISOString(),
        updatedAt: updated.updatedAt.toISOString(),
      },
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: '入力内容が不正です。' }, { status: 400 })
    }
    console.error('Question PATCH failed', error)
    return NextResponse.json({ error: '質問の更新に失敗しました。' }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string; questionId: string }> }
) {
  const userId = await getSessionUserId(request)
  if (!userId) {
    return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401 })
  }

  const { id, questionId } = await params
  const questionRepo = createStoryQuestionRepository()
  const question = await questionRepo.findById(questionId)

  if (!question || question.storyId !== id) {
    return NextResponse.json({ error: '質問が見つかりません。' }, { status: 404 })
  }

  if (question.authorId !== userId) {
    return NextResponse.json({ error: '権限がありません。' }, { status: 403 })
  }

  await questionRepo.delete(questionId)
  return NextResponse.json({ success: true })
}
