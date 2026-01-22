import { prisma } from "@/lib/prisma"
import { mockPartners } from "@/lib/mock-data"
import { Prisma } from "@prisma/client"

function mapMockPartner(partner: typeof mockPartners[number]) {
  return {
    id: partner.id,
    name: partner.name,
    type: partner.type,
    description: partner.description,
    address: partner.address,
    location: partner.location as Prisma.InputJsonValue,
    contact: partner.contact as Prisma.InputJsonValue,
    images: partner.images as Prisma.InputJsonValue,
    facilities: partner.facilities as Prisma.InputJsonValue,
    pricing: partner.pricing as Prisma.InputJsonValue,
    rating: partner.rating,
    reviewCount: partner.reviewCount,
    openingHours: (partner.openingHours ?? null) as Prisma.InputJsonValue | null,
    createdAt: partner.createdAt ? new Date(partner.createdAt) : undefined,
  }
}

export async function ensurePartnersSeeded() {
  const count = await prisma.partner.count()
  if (count > 0) return

  const data = mockPartners.map((partner) => mapMockPartner(partner))
  await prisma.partner.createMany({ data })
}

export async function getPartners() {
  await ensurePartnersSeeded()
  return prisma.partner.findMany({
    orderBy: { name: "asc" },
  })
}

export async function getPartnerById(id: string) {
  await ensurePartnersSeeded()
  return prisma.partner.findUnique({ where: { id } })
}
