import { NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'

const SESSION_COOKIE = 'netomari_session'

const answerSchema = z.object({
  content: z.string().min(1),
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

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string; questionId: string }> }
) {
  try {
    const session = await getSessionUser(request)
    if (!session) {
      return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401 })
    }

    const { id, questionId } = await params

    const story = await prisma.story.findFirst({
      where: { id, status: 'Published' },
    })

    if (!story) {
      return NextResponse.json({ error: '投稿が見つかりません。' }, { status: 404 })
    }

    if (story.authorId !== session.userId) {
      return NextResponse.json({ error: '回答できるのは投稿者のみです。' }, { status: 403 })
    }

    const question = await prisma.storyQuestion.findFirst({
      where: { id: questionId, storyId: id },
    })

    if (!question) {
      return NextResponse.json({ error: '質問が見つかりません。' }, { status: 404 })
    }

    const body = await request.json()
    const data = answerSchema.parse(body)

    const answer = await prisma.storyAnswer.create({
      data: {
        content: data.content,
        questionId,
        authorId: session.userId,
      },
      include: { author: true },
    })

    if (question.authorId !== session.userId) {
      await prisma.notification.create({
        data: {
          userId: question.authorId,
          type: 'StoryAnswer',
          message: '質問に返信がありました。',
          storyId: id,
          questionId: question.id,
          answerId: answer.id,
        },
      })
    }

    return NextResponse.json({
      answer: {
        id: answer.id,
        content: answer.content,
        createdAt: answer.createdAt.toISOString(),
        updatedAt: answer.updatedAt.toISOString(),
        author: {
          id: answer.author.id,
          name: `${answer.author.lastName}${answer.author.firstName}`,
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
