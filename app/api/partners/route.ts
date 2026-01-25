import { NextResponse } from "next/server"
import { createPartnerRepository, createReviewRepository } from "@/lib/repositories/factory"

export async function GET() {
  try {
    const partnerRepo = createPartnerRepository()
    const reviewRepo = createReviewRepository()
    const partners = await partnerRepo.findMany()
    const partnerIds = partners.map((partner) => partner.id)
    const reviews = await reviewRepo.findMany("Partner")

    const reviewStatsMap = new Map<string, { averageRating: number; reviewCount: number; helpfulCount: number }>()
    partnerIds.forEach((id) => {
      reviewStatsMap.set(id, { averageRating: 0, reviewCount: 0, helpfulCount: 0 })
    })
    reviews.forEach((review) => {
      const target = reviewStatsMap.get(review.targetId)
      if (!target) return
      target.reviewCount += 1
      target.helpfulCount += review.helpful ?? 0
      target.averageRating += review.rating
    })
    reviewStatsMap.forEach((stat) => {
      stat.averageRating = stat.reviewCount > 0 ? stat.averageRating / stat.reviewCount : 0
    })
    return NextResponse.json({
      partners: partners.map((partner) => {
        const stats = reviewStatsMap.get(partner.id)
        return {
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
          rating: stats?.averageRating ?? 0,
          reviewCount: stats?.reviewCount ?? 0,
          helpfulCount: stats?.helpfulCount ?? 0,
          openingHours: partner.openingHours,
          createdAt: partner.createdAt.toISOString(),
          updatedAt: partner.updatedAt.toISOString(),
        }
      }),
    })
  } catch (error) {
    console.error("Partner GET failed", error)
    return NextResponse.json({ error: "スポット情報の取得に失敗しました。" }, { status: 500 })
  }
}
