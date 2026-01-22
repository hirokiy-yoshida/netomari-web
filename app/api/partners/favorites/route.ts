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
  const session = await getSessionUser(request)
  if (!session) {
    return NextResponse.json({ favorites: [] })
  }

  const favorites = await prisma.partnerFavorite.findMany({
    where: { userId: session.userId },
    select: { partnerId: true },
  })

  return NextResponse.json({ favorites: favorites.map((item) => item.partnerId) })
}
