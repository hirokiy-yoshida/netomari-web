import { NextResponse } from "next/server"
import { getPartnerById } from "@/lib/partners"

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const partner = await getPartnerById(id)
    if (!partner) {
      return NextResponse.json({ error: "スポットが見つかりません。" }, { status: 404 })
    }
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
        rating: partner.rating,
        reviewCount: partner.reviewCount,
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
