import { NextResponse } from 'next/server'
import { z } from 'zod'
import { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'

const SESSION_COOKIE = 'netomari_session'

const createStorySchema = z.object({
  title: z.string().min(1),
  content: z.string().min(1),
  location: z.string().optional().nullable(),
  coverImage: z.string().url().optional().nullable(),
  tags: z.array(z.string().min(1)).optional().default([]),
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

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const status = searchParams.get('status') ?? 'Published'
  const mine = searchParams.get('mine') === '1'

  if (mine) {
    const sessionId = getSessionId(request)
    if (!sessionId) {
      return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401 })
    }

    const session = await prisma.session.findUnique({
      where: { id: sessionId },
    })

    if (!session || session.expiresAt < new Date()) {
      if (session) {
        await prisma.session.delete({ where: { id: session.id } })
      }
      return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401 })
    }

    const stories = await prisma.story.findMany({
      where: {
        authorId: session.userId,
        ...(status === 'all' ? {} : { status: status as any }),
      },
      orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
      include: { author: true },
    })

    return NextResponse.json({
      stories: stories.map((story) => ({
        id: story.id,
        title: story.title,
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
      })),
    })
  }

  const stories = await prisma.story.findMany({
    where: { status: status as any },
    orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
    include: { author: true },
  })

  return NextResponse.json({
    stories: stories.map((story) => ({
      id: story.id,
      title: story.title,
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
    })),
  })
}

export async function POST(request: Request) {
  try {
    const sessionId = getSessionId(request)
    if (!sessionId) {
      return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401 })
    }

    const session = await prisma.session.findUnique({
      where: { id: sessionId },
      include: { user: true },
    })

    if (!session || session.expiresAt < new Date()) {
      if (session) {
        await prisma.session.delete({ where: { id: session.id } })
      }
      return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401 })
    }

    const body = await request.json()
    const data = createStorySchema.parse(body)
    const excerpt = buildExcerpt(data.content)
    const status = data.status ?? 'Published'

    const story = await prisma.story.create({
      data: {
        title: data.title,
        content: data.content,
        excerpt,
        coverImage: data.coverImage ?? null,
        location: data.location ?? null,
        tags: data.tags,
        status,
        publishedAt: status === 'Published' ? new Date() : null,
        authorId: session.userId,
      },
    })

    return NextResponse.json({
      story: {
        id: story.id,
        title: story.title,
        excerpt: story.excerpt,
        status: story.status,
        publishedAt: story.publishedAt?.toISOString() ?? null,
        createdAt: story.createdAt.toISOString(),
      },
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: '入力内容が不正です。' }, { status: 400 })
    }

    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2003') {
        return NextResponse.json(
          { error: 'ユーザー情報が見つかりません。再ログインしてください。' },
          { status: 400 }
        )
      }
    }

    console.error('Story POST failed', error)
    return NextResponse.json({ error: '投稿に失敗しました。' }, { status: 500 })
  }
}
