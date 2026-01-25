import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createSessionRepository, createStoryRepository, createUserRepository } from '@/lib/repositories/factory'

const updateStorySchema = z.object({
  title: z.string().min(1).optional(),
  content: z.string().min(1).optional(),
  location: z.string().optional().nullable(),
  coverImage: z.string().url().optional().nullable(),
  tags: z.array(z.string().min(1)).optional(),
  status: z.enum(['Draft', 'Published', 'Archived']).optional(),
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

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { searchParams } = new URL(request.url)
  const mine = searchParams.get('mine') === '1'
  const { id } = await params
  const storyRepo = createStoryRepository()
  const userRepo = createUserRepository()
  const story = await storyRepo.findById(id)

  if (!story) {
    return NextResponse.json({ error: '投稿が見つかりません。' }, { status: 404 })
  }

  if (mine) {
    const userId = await getSessionUserId(request)
    if (!userId) {
      return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401 })
    }
    if (userId !== story.authorId) {
      return NextResponse.json({ error: '権限がありません。' }, { status: 403 })
    }
  } else if (story.status !== 'Published') {
    const userId = await getSessionUserId(request)
    if (!userId || userId !== story.authorId) {
      return NextResponse.json({ error: '投稿が見つかりません。' }, { status: 404 })
    }
  }

  const author = await userRepo.findById(story.authorId)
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
        id: author?.id ?? '',
        name: author ? `${author.lastName}${author.firstName}` : '',
      },
    },
  })
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await getSessionUserId(request)
    if (!userId) {
      return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401 })
    }

    const { id } = await params
    const storyRepo = createStoryRepository()
    const userRepo = createUserRepository()
    const story = await storyRepo.findById(id)

    if (!story || story.authorId !== userId) {
      return NextResponse.json({ error: '権限がありません。' }, { status: 403 })
    }

    const body = await request.json()
    const data = updateStorySchema.parse(body)
    const updatedStory = await storyRepo.update(id, {
      title: data.title,
      content: data.content,
      location: data.location,
      coverImage: data.coverImage,
      tags: data.tags,
      status: data.status,
    })

    const author = await userRepo.findById(updatedStory.authorId)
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
          id: author?.id ?? '',
          name: author ? `${author.lastName}${author.firstName}` : '',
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
  const userId = await getSessionUserId(request)
  if (!userId) {
    return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401 })
  }

  const { id } = await params
  const storyRepo = createStoryRepository()
  const story = await storyRepo.findById(id)

  if (!story || story.authorId !== userId) {
    return NextResponse.json({ error: '権限がありません。' }, { status: 403 })
  }

  await storyRepo.delete(id)
  return NextResponse.json({ success: true })
}
