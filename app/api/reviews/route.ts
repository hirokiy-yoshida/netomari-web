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

export async function GET(request: Request) {
  const url = new URL(request.url)
  const targetType = url.searchParams.get("targetType") ?? undefined
  const targetId = url.searchParams.get("targetId") ?? undefined
  const mine = url.searchParams.get("mine") === "1"

  if (mine) {
    const session = await getSessionUser(request)
    if (!session) {
      return NextResponse.json({ error: "ログインが必要です。" }, { status: 401 })
    }

    const reviews = await prisma.review.findMany({
      where: { authorId: session.userId },
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json({
      reviews: reviews.map((review) => ({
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

  const reviews = await prisma.review.findMany({
    where: {
      ...(targetType ? { targetType } : {}),
      ...(targetId ? { targetId } : {}),
    },
    orderBy: { createdAt: "desc" },
    include: {
      author: true,
    },
  })

  return NextResponse.json({
    reviews: reviews.map((review) => ({
      id: review.id,
      targetType: review.targetType,
      targetId: review.targetId,
      author: {
        id: review.author.id,
        name: `${review.author.lastName}${review.author.firstName}`,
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
  const session = await getSessionUser(request)
  if (!session) {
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

  const partner = await prisma.partner.findUnique({ where: { id: targetId } })
  if (!partner) {
    return NextResponse.json({ error: "スポットが見つかりません。" }, { status: 404 })
  }

  const review = await prisma.review.create({
    data: {
      targetType,
      targetId,
      rating,
      title,
      content,
      pros,
      cons,
      images,
      authorId: session.userId,
    },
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
