import { NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'

const SESSION_COOKIE = 'netomari_session'

const questionSchema = z.object({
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

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  const story = await prisma.story.findFirst({
    where: { id, status: 'Published' },
  })

  if (!story) {
    return NextResponse.json({ error: '投稿が見つかりません。' }, { status: 404 })
  }

  const questions = await prisma.storyQuestion.findMany({
    where: { storyId: id },
    orderBy: { createdAt: 'desc' },
    include: {
      author: true,
      answers: {
        orderBy: { createdAt: 'asc' },
        include: { author: true },
      },
    },
  })

  return NextResponse.json({
    questions: questions.map((question) => ({
      id: question.id,
      content: question.content,
      createdAt: question.createdAt.toISOString(),
      updatedAt: question.updatedAt.toISOString(),
      author: {
        id: question.author.id,
        name: `${question.author.lastName}${question.author.firstName}`,
      },
      answers: question.answers.map((answer) => ({
        id: answer.id,
        content: answer.content,
        createdAt: answer.createdAt.toISOString(),
        updatedAt: answer.updatedAt.toISOString(),
        author: {
          id: answer.author.id,
          name: `${answer.author.lastName}${answer.author.firstName}`,
        },
      })),
    })),
  })
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionUser(request)
    if (!session) {
      return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401 })
    }

    const { id } = await params
    const story = await prisma.story.findFirst({
      where: { id, status: 'Published' },
    })

    if (!story) {
      return NextResponse.json({ error: '投稿が見つかりません。' }, { status: 404 })
    }

    const body = await request.json()
    const data = questionSchema.parse(body)

    const question = await prisma.storyQuestion.create({
      data: {
        content: data.content,
        storyId: id,
        authorId: session.userId,
      },
      include: { author: true },
    })

    if (story.authorId !== session.userId) {
      await prisma.notification.create({
        data: {
          userId: story.authorId,
          type: 'StoryQuestion',
          message: '新しい質問が届きました。',
          storyId: story.id,
          questionId: question.id,
        },
      })
    }

    return NextResponse.json({
      question: {
        id: question.id,
        content: question.content,
        createdAt: question.createdAt.toISOString(),
        updatedAt: question.updatedAt.toISOString(),
        author: {
          id: question.author.id,
          name: `${question.author.lastName}${question.author.firstName}`,
        },
        answers: [],
      },
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: '入力内容が不正です。' }, { status: 400 })
    }
    console.error('Question POST failed', error)
    return NextResponse.json({ error: '質問の投稿に失敗しました。' }, { status: 500 })
  }
}
