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
    return NextResponse.json({ helpful: false })
  }

  const { id } = await params
  const existing = await prisma.reviewHelpful.findUnique({
    where: {
      reviewId_userId: {
        reviewId: id,
        userId: session.userId,
      },
    },
  })

  return NextResponse.json({ helpful: Boolean(existing) })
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
  const review = await prisma.review.findUnique({ where: { id } })
  if (!review) {
    return NextResponse.json({ error: "レビューが見つかりません。" }, { status: 404 })
  }

  const existing = await prisma.reviewHelpful.findUnique({
    where: {
      reviewId_userId: {
        reviewId: id,
        userId: session.userId,
      },
    },
  })
  if (existing) {
    return NextResponse.json({ helpful: true, helpfulCount: review.helpful })
  }

  const [, updated] = await prisma.$transaction([
    prisma.reviewHelpful.create({
      data: {
        reviewId: id,
        userId: session.userId,
      },
    }),
    prisma.review.update({
      where: { id },
      data: { helpful: { increment: 1 } },
    }),
  ])

  return NextResponse.json({ helpful: true, helpfulCount: updated.helpful })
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
  const review = await prisma.review.findUnique({ where: { id } })
  if (!review) {
    return NextResponse.json({ error: "レビューが見つかりません。" }, { status: 404 })
  }

  const existing = await prisma.reviewHelpful.findUnique({
    where: {
      reviewId_userId: {
        reviewId: id,
        userId: session.userId,
      },
    },
  })
  if (!existing) {
    return NextResponse.json({ helpful: false, helpfulCount: review.helpful })
  }

  const [, updated] = await prisma.$transaction([
    prisma.reviewHelpful.delete({
      where: {
        reviewId_userId: {
          reviewId: id,
          userId: session.userId,
        },
      },
    }),
    prisma.review.update({
      where: { id },
      data: {
        helpful: review.helpful > 0 ? { decrement: 1 } : undefined,
      },
    }),
  ])

  return NextResponse.json({ helpful: false, helpfulCount: updated.helpful })
}
