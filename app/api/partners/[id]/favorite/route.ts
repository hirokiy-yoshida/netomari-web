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
    return NextResponse.json({ favorite: false })
  }

  const { id } = await params
  const existing = await prisma.partnerFavorite.findUnique({
    where: {
      partnerId_userId: {
        partnerId: id,
        userId: session.userId,
      },
    },
  })

  return NextResponse.json({ favorite: Boolean(existing) })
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
  const partner = await prisma.partner.findUnique({ where: { id } })
  if (!partner) {
    return NextResponse.json({ error: "スポットが見つかりません。" }, { status: 404 })
  }

  const existing = await prisma.partnerFavorite.findUnique({
    where: {
      partnerId_userId: {
        partnerId: id,
        userId: session.userId,
      },
    },
  })
  if (existing) {
    return NextResponse.json({ favorite: true })
  }

  await prisma.partnerFavorite.create({
    data: {
      partnerId: id,
      userId: session.userId,
    },
  })

  return NextResponse.json({ favorite: true })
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
  const existing = await prisma.partnerFavorite.findUnique({
    where: {
      partnerId_userId: {
        partnerId: id,
        userId: session.userId,
      },
    },
  })

  if (!existing) {
    return NextResponse.json({ favorite: false })
  }

  await prisma.partnerFavorite.delete({
    where: {
      partnerId_userId: {
        partnerId: id,
        userId: session.userId,
      },
    },
  })

  return NextResponse.json({ favorite: false })
}
