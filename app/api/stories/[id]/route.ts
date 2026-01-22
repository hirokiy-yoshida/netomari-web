import { NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'

const SESSION_COOKIE = 'netomari_session'

const updateStorySchema = z.object({
  title: z.string().min(1).optional(),
  content: z.string().min(1).optional(),
  location: z.string().optional().nullable(),
  coverImage: z.string().url().optional().nullable(),
  tags: z.array(z.string().min(1)).optional(),
  status: z.enum(['Draft', 'Published', 'Archived']).optional(),
})

function getSessionId(request: Request) {
  const cookie = request.headers.get('cookie') ?? ''
  const match = cookie.match(/(?:^|; )netomari_session=([^;]+)/)
  return match?.[1]
}

function buildExcerpt(content: string) {
  return content.replace(/<[^>]*>/g, '').slice(0, 120)
}

async function getSessionUser(request: Request) {
  const sessionId = getSessionId(request)
  if (!sessionId) return null
  const session = await prisma.session.findUnique({
    where: { id: sessionId },
    include: { user: true },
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
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { searchParams } = new URL(request.url)
  const mine = searchParams.get('mine') === '1'
  const { id } = await params

  const story = await prisma.story.findUnique({
    where: { id },
    include: { author: true },
  })

  if (!story) {
    return NextResponse.json({ error: '投稿が見つかりません。' }, { status: 404 })
  }

  if (mine) {
    const session = await getSessionUser(request)
    if (!session) {
      return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401 })
    }
    if (session.userId !== story.authorId) {
      return NextResponse.json({ error: '権限がありません。' }, { status: 403 })
    }
  } else if (story.status !== 'Published') {
    const session = await getSessionUser(request)
    if (!session || session.userId !== story.authorId) {
      return NextResponse.json({ error: '投稿が見つかりません。' }, { status: 404 })
    }
  }

  return NextResponse.json({
    story: {
      id: story.id,
      title: story.title,
      content: story.content,
      excerpt: story.excerpt,
      coverImage: story.coverImage,
      location: story.location,
      tags: story.tags,
      likes: story.likes,
      views: story.views,
      status: story.status,
      publishedAt: story.publishedAt?.toISOString() ?? null,
      createdAt: story.createdAt.toISOString(),
      updatedAt: story.updatedAt.toISOString(),
      author: {
        id: story.author.id,
        name: `${story.author.lastName}${story.author.firstName}`,
      },
    },
  })
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionUser(request)
    if (!session) {
      return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401 })
    }

    const { id } = await params
    const story = await prisma.story.findUnique({ where: { id } })

    if (!story || story.authorId !== session.userId) {
      return NextResponse.json({ error: '権限がありません。' }, { status: 403 })
    }

    const body = await request.json()
    const data = updateStorySchema.parse(body)
    const nextStatus = data.status ?? story.status
    const nextPublishedAt =
      nextStatus === 'Published' ? story.publishedAt ?? new Date() : story.publishedAt

    const updatedStory = await prisma.story.update({
      where: { id },
      data: {
        title: data.title,
        content: data.content,
        excerpt: data.content ? buildExcerpt(data.content) : undefined,
        location: data.location,
        coverImage: data.coverImage,
        tags: data.tags,
        status: nextStatus,
        publishedAt: nextPublishedAt,
      },
      include: { author: true },
    })

    return NextResponse.json({
      story: {
        id: updatedStory.id,
        title: updatedStory.title,
        excerpt: updatedStory.excerpt,
        content: updatedStory.content,
        location: updatedStory.location,
        coverImage: updatedStory.coverImage,
        tags: updatedStory.tags,
        status: updatedStory.status,
        publishedAt: updatedStory.publishedAt?.toISOString() ?? null,
        createdAt: updatedStory.createdAt.toISOString(),
        updatedAt: updatedStory.updatedAt.toISOString(),
        author: {
          id: updatedStory.author.id,
          name: `${updatedStory.author.lastName}${updatedStory.author.firstName}`,
        },
      },
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: '入力内容が不正です。' }, { status: 400 })
    }
    console.error('Story PATCH failed', error)
    return NextResponse.json({ error: '更新に失敗しました。' }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSessionUser(request)
  if (!session) {
    return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401 })
  }

  const { id } = await params
  const story = await prisma.story.findUnique({ where: { id } })

  if (!story || story.authorId !== session.userId) {
    return NextResponse.json({ error: '権限がありません。' }, { status: 403 })
  }

  await prisma.story.delete({ where: { id } })
  return NextResponse.json({ success: true })
}
