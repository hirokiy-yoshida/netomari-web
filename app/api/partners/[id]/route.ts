import { NextResponse } from "next/server"
import { createPartnerRepository, createReviewRepository } from "@/lib/repositories/factory"

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const partnerRepo = createPartnerRepository()
    const reviewRepo = createReviewRepository()
    const partner = await partnerRepo.findById(id)
    if (!partner) {
      return NextResponse.json({ error: "スポットが見つかりません。" }, { status: 404 })
    }
    const reviews = await reviewRepo.findMany("Partner", id)
    const reviewCount = reviews.length
    const rating = reviewCount
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviewCount
      : 0
    return NextResponse.json({
      partner: {
        id: partner.id,
        name: partner.name,
        type: partner.type,
        description: partner.description,
        address: partner.address,
        location: partner.location,
        contact: partner.contact,
        images: partner.images,
        facilities: partner.facilities,
        pricing: partner.pricing,
        rating,
        reviewCount,
        openingHours: partner.openingHours,
        createdAt: partner.createdAt.toISOString(),
        updatedAt: partner.updatedAt.toISOString(),
      },
    })
  } catch (error) {
    console.error("Partner detail GET failed", error)
    return NextResponse.json({ error: "スポット情報の取得に失敗しました。" }, { status: 500 })
  }
}
