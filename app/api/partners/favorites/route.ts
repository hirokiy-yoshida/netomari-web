import { NextResponse } from "next/server"
import { createPartnerFavoriteRepository, createSessionRepository } from "@/lib/repositories/factory"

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

export async function GET(request: Request) {
  const userId = await getSessionUserId(request)
  if (!userId) {
    return NextResponse.json({ favorites: [] })
  }

  const favoriteRepo = createPartnerFavoriteRepository()
  const favorites = await favoriteRepo.findByUser(userId)
  return NextResponse.json({ favorites: favorites.map((item) => item.partnerId) })
}
