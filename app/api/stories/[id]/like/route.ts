import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

const SESSION_COOKIE = "netomari_session"

function getSessionId(request: Request) {
  const cookie = request.headers.get("cookie") ?? ""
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
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSessionUser(request)
  if (!session) {
    return NextResponse.json({ liked: false })
  }

  const { id } = await params
  const existing = await prisma.storyLike.findUnique({
    where: {
      storyId_userId: {
        storyId: id,
        userId: session.userId,
      },
    },
  })

  return NextResponse.json({ liked: Boolean(existing) })
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSessionUser(request)
  if (!session) {
    return NextResponse.json({ error: "ログインが必要です。" }, { status: 401 })
  }

  const { id } = await params

  const story = await prisma.story.findFirst({
    where: { id, status: "Published" },
  })

  if (!story) {
    return NextResponse.json({ error: "投稿が見つかりません。" }, { status: 404 })
  }

  const existing = await prisma.storyLike.findUnique({
    where: {
      storyId_userId: {
        storyId: id,
        userId: session.userId,
      },
    },
  })

  if (existing) {
    return NextResponse.json({ likes: story.likes, liked: true })
  }

  const [, updated] = await prisma.$transaction([
    prisma.storyLike.create({
      data: {
        storyId: id,
        userId: session.userId,
      },
    }),
    prisma.story.update({
      where: { id },
      data: { likes: { increment: 1 } },
    }),
  ])

  return NextResponse.json({ likes: updated.likes, liked: true })
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSessionUser(request)
  if (!session) {
    return NextResponse.json({ error: "ログインが必要です。" }, { status: 401 })
  }

  const { id } = await params

  const story = await prisma.story.findFirst({
    where: { id, status: "Published" },
  })

  if (!story) {
    return NextResponse.json({ error: "投稿が見つかりません。" }, { status: 404 })
  }

  const existing = await prisma.storyLike.findUnique({
    where: {
      storyId_userId: {
        storyId: id,
        userId: session.userId,
      },
    },
  })

  if (!existing) {
    return NextResponse.json({ likes: story.likes, liked: false })
  }

  const [, updated] = await prisma.$transaction([
    prisma.storyLike.delete({
      where: {
        storyId_userId: {
          storyId: id,
          userId: session.userId,
        },
      },
    }),
    prisma.story.update({
      where: { id },
      data: {
        likes: story.likes > 0 ? { decrement: 1 } : undefined,
      },
    }),
  ])

  return NextResponse.json({ likes: updated.likes, liked: false })
}
