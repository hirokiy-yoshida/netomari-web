import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createSessionRepository, createStoryAnswerRepository, createStoryQuestionRepository } from '@/lib/repositories/factory'

const answerSchema = z.object({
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
  { params }: { params: Promise<{ id: string; questionId: string; answerId: string }> }
) {
  try {
    const userId = await getSessionUserId(request)
    if (!userId) {
      return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401 })
    }

    const { id, questionId, answerId } = await params
    const answerRepo = createStoryAnswerRepository()
    const questionRepo = createStoryQuestionRepository()
    const answer = await answerRepo.findById(answerId)
    const question = await questionRepo.findById(questionId)

    if (!answer || !question || answer.questionId !== questionId || question.storyId !== id) {
      return NextResponse.json({ error: '回答が見つかりません。' }, { status: 404 })
    }

    if (answer.authorId !== userId) {
      return NextResponse.json({ error: '権限がありません。' }, { status: 403 })
    }

    const body = await request.json()
    const data = answerSchema.parse(body)

    const updated = await answerRepo.update(answerId, data.content)

    return NextResponse.json({
      answer: {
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
    console.error('Answer PATCH failed', error)
    return NextResponse.json({ error: '回答の更新に失敗しました。' }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string; questionId: string; answerId: string }> }
) {
  const userId = await getSessionUserId(request)
  if (!userId) {
    return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401 })
  }

  const { id, questionId, answerId } = await params
  const answerRepo = createStoryAnswerRepository()
  const questionRepo = createStoryQuestionRepository()
  const answer = await answerRepo.findById(answerId)
  const question = await questionRepo.findById(questionId)

  if (!answer || !question || answer.questionId !== questionId || question.storyId !== id) {
    return NextResponse.json({ error: '回答が見つかりません。' }, { status: 404 })
  }

  if (answer.authorId !== userId) {
    return NextResponse.json({ error: '権限がありません。' }, { status: 403 })
  }

  await answerRepo.delete(answerId)
  return NextResponse.json({ success: true })
}
