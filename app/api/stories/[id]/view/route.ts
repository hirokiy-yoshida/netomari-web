import { NextResponse } from "next/server"
import { createStoryRepository } from "@/lib/repositories/factory"

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const storyRepo = createStoryRepository()
  const story = await storyRepo.findById(id)

  if (!story || story.status !== "Published") {
    return NextResponse.json({ error: "投稿が見つかりません。" }, { status: 404 })
  }

  await storyRepo.incrementViews(id)
  const updated = await storyRepo.findById(id)

  return NextResponse.json({ views: updated?.views ?? story.views })
}
