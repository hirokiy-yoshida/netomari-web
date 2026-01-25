import { NextResponse } from "next/server"
import { createPartnerFavoriteRepository, createPartnerRepository, createSessionRepository } from "@/lib/repositories/factory"

const getSessionUserId = async (request: Request) => {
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
    return NextResponse.json({ favorite: false })
  }

  const { id } = await params
  const favoriteRepo = createPartnerFavoriteRepository()
  const existing = await favoriteRepo.findByPartnerAndUser(id, userId)

  return NextResponse.json({ favorite: Boolean(existing) })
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
  const partnerRepo = createPartnerRepository()
  const partner = await partnerRepo.findById(id)
  if (!partner) {
    return NextResponse.json({ error: "スポットが見つかりません。" }, { status: 404 })
  }

  const favoriteRepo = createPartnerFavoriteRepository()
  const existing = await favoriteRepo.findByPartnerAndUser(id, userId)
  if (existing) {
    return NextResponse.json({ favorite: true })
  }

  await favoriteRepo.create(id, userId)

  return NextResponse.json({ favorite: true })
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
  const favoriteRepo = createPartnerFavoriteRepository()
  const existing = await favoriteRepo.findByPartnerAndUser(id, userId)

  if (!existing) {
    return NextResponse.json({ favorite: false })
  }

  await favoriteRepo.delete(id, userId)

  return NextResponse.json({ favorite: false })
}
