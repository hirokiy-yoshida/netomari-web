import { NextResponse } from "next/server"
import { createSessionRepository, createStoryLikeRepository, createStoryRepository } from "@/lib/repositories/factory"

async function getSessionUserId(request: Request) {
  const sessionRepo = createSessionRepository()
  const cookie = request.headers.get("cookie") ?? ""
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
  const userId = await getSessionUserId(request)
  if (!userId) {
    return NextResponse.json({ liked: false })
  }

  const { id } = await params
  const likeRepo = createStoryLikeRepository()
  const existing = await likeRepo.findByStoryAndUser(id, userId)

  return NextResponse.json({ liked: Boolean(existing) })
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = await getSessionUserId(request)
  if (!userId) {
    return NextResponse.json({ error: "ログインが必要です。" }, { status: 401 })
  }

  const { id } = await params

  const storyRepo = createStoryRepository()
  const story = await storyRepo.findById(id)

  if (!story || story.status !== "Published") {
    return NextResponse.json({ error: "投稿が見つかりません。" }, { status: 404 })
  }

  const likeRepo = createStoryLikeRepository()
  const existing = await likeRepo.findByStoryAndUser(id, userId)

  if (existing) {
    return NextResponse.json({ likes: story.likes, liked: true })
  }

  await likeRepo.create(id, userId)
  const updated = await storyRepo.updateLikes(id, 1)

  return NextResponse.json({ likes: updated.likes, liked: true })
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = await getSessionUserId(request)
  if (!userId) {
    return NextResponse.json({ error: "ログインが必要です。" }, { status: 401 })
  }

  const { id } = await params

  const storyRepo = createStoryRepository()
  const story = await storyRepo.findById(id)

  if (!story || story.status !== "Published") {
    return NextResponse.json({ error: "投稿が見つかりません。" }, { status: 404 })
  }

  const likeRepo = createStoryLikeRepository()
  const existing = await likeRepo.findByStoryAndUser(id, userId)

  if (!existing) {
    return NextResponse.json({ likes: story.likes, liked: false })
  }

  await likeRepo.delete(id, userId)
  const updated = await storyRepo.updateLikes(id, -1)

  return NextResponse.json({ likes: updated.likes, liked: false })
}
