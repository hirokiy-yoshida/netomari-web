import { NextResponse } from "next/server"
import { getPartners } from "@/lib/partners"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const partners = await getPartners()
    const partnerIds = partners.map((partner) => partner.id)
    const reviewStats = partnerIds.length
      ? await prisma.review.groupBy({
          by: ["targetId"],
          where: {
            targetType: "Partner",
            targetId: { in: partnerIds },
          },
          _avg: { rating: true },
          _count: { _all: true },
          _sum: { helpful: true },
        })
      : []
    const reviewStatsMap = new Map(
      reviewStats.map((stat) => [
        stat.targetId,
        {
          averageRating: stat._avg.rating ?? null,
          reviewCount: stat._count._all ?? 0,
          helpfulCount: stat._sum.helpful ?? 0,
        },
      ])
    )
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
