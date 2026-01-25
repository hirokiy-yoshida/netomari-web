import { NextResponse } from "next/server"
import { createReviewRepository, createSessionRepository, createUserRepository } from "@/lib/repositories/factory"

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
  const url = new URL(request.url)
  const mine = url.searchParams.get("mine") === "1"
  const { id } = await params

  if (mine) {
    const userId = await getSessionUserId(request)
    if (!userId) {
      return NextResponse.json({ error: "ログインが必要です。" }, { status: 401 })
    }

    const reviewRepo = createReviewRepository()
    const review = await reviewRepo.findById(id)

    if (!review || review.authorId !== userId) {
      return NextResponse.json({ error: "レビューが見つかりません。" }, { status: 404 })
    }

    return NextResponse.json({
      review: {
        id: review.id,
        targetType: review.targetType,
        targetId: review.targetId,
        rating: review.rating,
        title: review.title,
        content: review.content,
        pros: Array.isArray(review.pros) ? review.pros : [],
        cons: Array.isArray(review.cons) ? review.cons : [],
        images: Array.isArray(review.images) ? review.images : [],
        helpful: review.helpful,
        createdAt: review.createdAt.toISOString(),
        updatedAt: review.updatedAt.toISOString(),
      },
    })
  }

  const reviewRepo = createReviewRepository()
  const userRepo = createUserRepository()
  const review = await reviewRepo.findById(id)

  if (!review) {
    return NextResponse.json({ error: "レビューが見つかりません。" }, { status: 404 })
  }
  const author = await userRepo.findById(review.authorId)

  return NextResponse.json({
    review: {
      id: review.id,
      targetType: review.targetType,
      targetId: review.targetId,
      author: {
        id: author?.id ?? "",
        name: author ? `${author.lastName}${author.firstName}` : "",
      },
      rating: review.rating,
      title: review.title,
      content: review.content,
      pros: Array.isArray(review.pros) ? review.pros : [],
      cons: Array.isArray(review.cons) ? review.cons : [],
      images: Array.isArray(review.images) ? review.images : [],
      helpful: review.helpful,
      createdAt: review.createdAt.toISOString(),
      updatedAt: review.updatedAt.toISOString(),
    },
  })
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = await getSessionUserId(request)
  if (!userId) {
    return NextResponse.json({ error: "ログインが必要です。" }, { status: 401 })
  }

  const { id } = await params
  const reviewRepo = createReviewRepository()
  const review = await reviewRepo.findById(id)
  if (!review || review.authorId !== userId) {
    return NextResponse.json({ error: "レビューが見つかりません。" }, { status: 404 })
  }

  const body = await request.json().catch(() => ({}))
  const rating = Number(body?.rating ?? review.rating)
  const title = (body?.title ?? review.title).trim()
  const content = (body?.content ?? review.content).trim()
  const pros = Array.isArray(body?.pros) ? body.pros : Array.isArray(review.pros) ? review.pros : []
  const cons = Array.isArray(body?.cons) ? body.cons : Array.isArray(review.cons) ? review.cons : []
  const images = Array.isArray(body?.images) ? body.images : Array.isArray(review.images) ? review.images : []

  if (!title || !content) {
    return NextResponse.json({ error: "必須項目が不足しています。" }, { status: 400 })
  }
  if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
    return NextResponse.json({ error: "評価は1〜5で入力してください。" }, { status: 400 })
  }

  const updated = await reviewRepo.update(id, { rating, title, content, pros, cons, images })

  return NextResponse.json({
    review: {
      id: updated.id,
      targetType: updated.targetType,
      targetId: updated.targetId,
      rating: updated.rating,
      title: updated.title,
      content: updated.content,
      pros: Array.isArray(updated.pros) ? updated.pros : [],
      cons: Array.isArray(updated.cons) ? updated.cons : [],
      images: Array.isArray(updated.images) ? updated.images : [],
      helpful: updated.helpful,
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
    },
  })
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
  const review = await reviewRepo.findById(id)
  if (!review || review.authorId !== userId) {
    return NextResponse.json({ error: "レビューが見つかりません。" }, { status: 404 })
  }

  await reviewRepo.delete(id)
  return NextResponse.json({ success: true })
}
