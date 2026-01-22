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

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string; questionId: string }> }
) {
  try {
    const session = await getSessionUser(request)
    if (!session) {
      return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401 })
    }

    const { id, questionId } = await params
    const question = await prisma.storyQuestion.findFirst({
      where: { id: questionId, storyId: id },
    })

    if (!question) {
      return NextResponse.json({ error: '質問が見つかりません。' }, { status: 404 })
    }

    if (question.authorId !== session.userId) {
      return NextResponse.json({ error: '権限がありません。' }, { status: 403 })
    }

    const body = await request.json()
    const data = questionSchema.parse(body)

    const updated = await prisma.storyQuestion.update({
      where: { id: questionId },
      data: { content: data.content },
    })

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
  const session = await getSessionUser(request)
  if (!session) {
    return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401 })
  }

  const { id, questionId } = await params
  const question = await prisma.storyQuestion.findFirst({
    where: { id: questionId, storyId: id },
  })

  if (!question) {
    return NextResponse.json({ error: '質問が見つかりません。' }, { status: 404 })
  }

  if (question.authorId !== session.userId) {
    return NextResponse.json({ error: '権限がありません。' }, { status: 403 })
  }

  await prisma.storyQuestion.delete({ where: { id: questionId } })
  return NextResponse.json({ success: true })
}
