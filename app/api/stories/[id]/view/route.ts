import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  const story = await prisma.story.findFirst({
    where: { id, status: "Published" },
  })

  if (!story) {
    return NextResponse.json({ error: "投稿が見つかりません。" }, { status: 404 })
  }

  const updated = await prisma.story.update({
    where: { id },
    data: { views: { increment: 1 } },
  })

  return NextResponse.json({ views: updated.views })
}
