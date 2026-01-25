import { NextResponse } from "next/server"
import { createReviewHelpfulRepository, createReviewRepository, createSessionRepository } from "@/lib/repositories/factory"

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
    return NextResponse.json({ helpful: false })
  }

  const { id } = await params
  const helpfulRepo = createReviewHelpfulRepository()
  const existing = await helpfulRepo.findByReviewAndUser(id, userId)

  return NextResponse.json({ helpful: Boolean(existing) })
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
  const reviewRepo = createReviewRepository()
  const helpfulRepo = createReviewHelpfulRepository()
  const review = await reviewRepo.findById(id)
  if (!review) {
    return NextResponse.json({ error: "レビューが見つかりません。" }, { status: 404 })
  }

  const existing = await helpfulRepo.findByReviewAndUser(id, userId)
  if (existing) {
    return NextResponse.json({ helpful: true, helpfulCount: review.helpful })
  }

  await helpfulRepo.create(id, userId)
  const updated = await reviewRepo.update(id, { helpful: review.helpful + 1 })

  return NextResponse.json({ helpful: true, helpfulCount: updated.helpful })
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
  const reviewRepo = createReviewRepository()
  const helpfulRepo = createReviewHelpfulRepository()
  const review = await reviewRepo.findById(id)
  if (!review) {
    return NextResponse.json({ error: "レビューが見つかりません。" }, { status: 404 })
  }

  const existing = await helpfulRepo.findByReviewAndUser(id, userId)
  if (!existing) {
    return NextResponse.json({ helpful: false, helpfulCount: review.helpful })
  }

  await helpfulRepo.delete(id, userId)
  const nextHelpful = review.helpful > 0 ? review.helpful - 1 : review.helpful
  const updated = await reviewRepo.update(id, { helpful: nextHelpful })

  return NextResponse.json({ helpful: false, helpfulCount: updated.helpful })
}
