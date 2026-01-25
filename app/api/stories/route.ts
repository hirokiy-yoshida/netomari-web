import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createStoryRepository, createSessionRepository, createUserRepository } from '@/lib/repositories/factory'
import type { StoryStatus } from '@/types/domain'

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

export async function GET(request: Request) {
  const storyRepo = createStoryRepository()
  const sessionRepo = createSessionRepository()
  const userRepo = createUserRepository()

  const { searchParams } = new URL(request.url)
  const status = searchParams.get('status') ?? 'Published'
  const mine = searchParams.get('mine') === '1'

  if (mine) {
    const sessionId = getSessionId(request)
    if (!sessionId) {
      return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401 })
    }

    const session = await sessionRepo.findById(sessionId)

    if (!session || session.expiresAt < new Date()) {
      if (session) {
        await sessionRepo.delete(session.id)
      }
      return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401 })
    }

    const filter = {
      authorId: session.userId,
      ...(status === 'all' ? {} : { status: status as StoryStatus }),
    }
    const stories = await storyRepo.findMany(filter)

    const storiesWithAuthor = await Promise.all(
      stories.map(async (story) => {
        const author = await userRepo.findById(story.authorId)
        return {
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
            id: author?.id ?? '',
            name: author ? `${author.lastName}${author.firstName}` : '',
          },
        }
      })
    )

    return NextResponse.json({ stories: storiesWithAuthor })
  }

  const filter = { status: status as StoryStatus }
  const stories = await storyRepo.findMany(filter)

  const storiesWithAuthor = await Promise.all(
    stories.map(async (story) => {
      const author = await userRepo.findById(story.authorId)
      return {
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
          id: author?.id ?? '',
          name: author ? `${author.lastName}${author.firstName}` : '',
        },
      }
    })
  )

  return NextResponse.json({ stories: storiesWithAuthor })
}

export async function POST(request: Request) {
  try {
    const storyRepo = createStoryRepository()
    const sessionRepo = createSessionRepository()

    const sessionId = getSessionId(request)
    if (!sessionId) {
      return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401 })
    }

    const session = await sessionRepo.findById(sessionId)

    if (!session || session.expiresAt < new Date()) {
      if (session) {
        await sessionRepo.delete(session.id)
      }
      return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401 })
    }

    const body = await request.json()
    const data = createStorySchema.parse(body)

    const story = await storyRepo.create({
      title: data.title,
      content: data.content,
      coverImage: data.coverImage ?? null,
      location: data.location ?? null,
      tags: data.tags,
      status: data.status,
      authorId: session.userId,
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

    console.error('Story POST failed', error)
    return NextResponse.json({ error: '投稿に失敗しました。' }, { status: 500 })
  }
}
