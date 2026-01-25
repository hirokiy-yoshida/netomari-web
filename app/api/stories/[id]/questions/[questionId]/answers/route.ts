import { NextResponse } from 'next/server'
import { z } from 'zod'
import {
  createNotificationRepository,
  createSessionRepository,
  createStoryAnswerRepository,
  createStoryQuestionRepository,
  createStoryRepository,
  createUserRepository,
} from '@/lib/repositories/factory'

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

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string; questionId: string }> }
) {
  try {
    const userId = await getSessionUserId(request)
    if (!userId) {
      return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401 })
    }

    const { id, questionId } = await params

    const storyRepo = createStoryRepository()
    const questionRepo = createStoryQuestionRepository()
    const answerRepo = createStoryAnswerRepository()
    const notificationRepo = createNotificationRepository()
    const userRepo = createUserRepository()
    const story = await storyRepo.findById(id)

    if (!story || story.status !== 'Published') {
      return NextResponse.json({ error: '投稿が見つかりません。' }, { status: 404 })
    }

    if (story.authorId !== userId) {
      return NextResponse.json({ error: '回答できるのは投稿者のみです。' }, { status: 403 })
    }

    const question = await questionRepo.findById(questionId)

    if (!question || question.storyId !== id) {
      return NextResponse.json({ error: '質問が見つかりません。' }, { status: 404 })
    }

    const body = await request.json()
    const data = answerSchema.parse(body)

    const answer = await answerRepo.create(questionId, userId, data.content)

    if (question.authorId !== userId) {
      await notificationRepo.create({
        userId: question.authorId,
        type: 'StoryAnswer',
        message: '質問に返信がありました。',
        storyId: id,
        questionId: question.id,
        answerId: answer.id,
        readAt: null,
      })
    }

    const author = await userRepo.findById(answer.authorId)
    return NextResponse.json({
      answer: {
        id: answer.id,
        content: answer.content,
        createdAt: answer.createdAt.toISOString(),
        updatedAt: answer.updatedAt.toISOString(),
        author: {
          id: author?.id ?? '',
          name: author ? `${author.lastName}${author.firstName}` : '',
        },
      },
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: '入力内容が不正です。' }, { status: 400 })
    }
    console.error('Answer POST failed', error)
    return NextResponse.json({ error: '回答の投稿に失敗しました。' }, { status: 500 })
  }
}
