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

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string; questionId: string; answerId: string }> }
) {
  try {
    const session = await getSessionUser(request)
    if (!session) {
      return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401 })
    }

    const { id, questionId, answerId } = await params
    const answer = await prisma.storyAnswer.findFirst({
      where: { id: answerId, questionId },
      include: { question: true },
    })

    if (!answer || answer.question.storyId !== id) {
      return NextResponse.json({ error: '回答が見つかりません。' }, { status: 404 })
    }

    if (answer.authorId !== session.userId) {
      return NextResponse.json({ error: '権限がありません。' }, { status: 403 })
    }

    const body = await request.json()
    const data = answerSchema.parse(body)

    const updated = await prisma.storyAnswer.update({
      where: { id: answerId },
      data: { content: data.content },
    })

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
  const session = await getSessionUser(request)
  if (!session) {
    return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401 })
  }

  const { id, questionId, answerId } = await params
  const answer = await prisma.storyAnswer.findFirst({
    where: { id: answerId, questionId },
    include: { question: true },
  })

  if (!answer || answer.question.storyId !== id) {
    return NextResponse.json({ error: '回答が見つかりません。' }, { status: 404 })
  }

  if (answer.authorId !== session.userId) {
    return NextResponse.json({ error: '権限がありません。' }, { status: 403 })
  }

  await prisma.storyAnswer.delete({ where: { id: answerId } })
  return NextResponse.json({ success: true })
}
