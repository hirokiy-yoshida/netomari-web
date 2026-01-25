import { NextResponse } from "next/server"
import { createPartnerRepository, createReviewRepository, createSessionRepository, createUserRepository } from "@/lib/repositories/factory"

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

export async function GET(request: Request) {
  const url = new URL(request.url)
  const targetType = url.searchParams.get("targetType") ?? undefined
  const targetId = url.searchParams.get("targetId") ?? undefined
  const mine = url.searchParams.get("mine") === "1"

  if (mine) {
    const userId = await getSessionUserId(request)
    if (!userId) {
      return NextResponse.json({ error: "ログインが必要です。" }, { status: 401 })
    }

    const reviewRepo = createReviewRepository()
    const reviews = await reviewRepo.findMany(undefined, undefined)
    const mineReviews = reviews.filter((review) => review.authorId === userId)

    return NextResponse.json({
      reviews: mineReviews.map((review) => ({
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
      })),
    })
  }

  const reviewRepo = createReviewRepository()
  const userRepo = createUserRepository()
  const reviews = await reviewRepo.findMany(targetType ?? undefined, targetId ?? undefined)
  const reviewsWithAuthor = await Promise.all(
    reviews.map(async (review) => {
      const author = await userRepo.findById(review.authorId)
      return {
        ...review,
        author,
      }
    })
  )

  return NextResponse.json({
    reviews: reviewsWithAuthor.map((review) => ({
      id: review.id,
      targetType: review.targetType,
      targetId: review.targetId,
      author: {
        id: review.author?.id ?? "",
        name: review.author ? `${review.author.lastName}${review.author.firstName}` : "",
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
    })),
  })
}

export async function POST(request: Request) {
  const userId = await getSessionUserId(request)
  if (!userId) {
    return NextResponse.json({ error: "ログインが必要です。" }, { status: 401 })
  }

  const body = await request.json().catch(() => ({}))
  const targetType = body?.targetType
  const targetId = body?.targetId
  const rating = Number(body?.rating)
  const title = (body?.title ?? "").trim()
  const content = (body?.content ?? "").trim()
  const pros = Array.isArray(body?.pros) ? body.pros : []
  const cons = Array.isArray(body?.cons) ? body.cons : []
  const images = Array.isArray(body?.images) ? body.images : []

  if (!targetType || !targetId || !title || !content) {
    return NextResponse.json({ error: "必須項目が不足しています。" }, { status: 400 })
  }
  if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
    return NextResponse.json({ error: "評価は1〜5で入力してください。" }, { status: 400 })
  }

  if (targetType !== "Partner") {
    return NextResponse.json({ error: "現在はスポットのみ対応しています。" }, { status: 400 })
  }

  const partnerRepo = createPartnerRepository()
  const partner = await partnerRepo.findById(targetId)
  if (!partner) {
    return NextResponse.json({ error: "スポットが見つかりません。" }, { status: 404 })
  }

  const reviewRepo = createReviewRepository()
  const review = await reviewRepo.create({
    targetType: targetType as "Partner",
    targetId,
    rating,
    title,
    content,
    pros,
    cons,
    images,
    authorId: userId,
  })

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
