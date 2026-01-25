import type { Partner } from '@/types/domain'
import type { IPartnerRepository } from '../interfaces'
import { prisma } from '@/lib/prisma'
import { Prisma, type Partner as PrismaPartner } from '@prisma/client'
import { randomUUID } from 'crypto'

export class PartnerRepositoryPrisma implements IPartnerRepository {
  async findMany(type?: string): Promise<Partner[]> {
    const partners = await prisma.partner.findMany({
      where: type ? { type: type as Partner['type'] } : undefined,
      orderBy: { name: 'asc' },
    })
    return partners.map((partner) => this.mapToPartner(partner))
  }

  async findById(id: string): Promise<Partner | null> {
    const partner = await prisma.partner.findUnique({ where: { id } })
    return partner ? this.mapToPartner(partner) : null
  }

  async create(data: Omit<Partner, 'id' | 'createdAt' | 'updatedAt'>): Promise<Partner> {
    const partner = await prisma.partner.create({
      data: {
        id: randomUUID(),
        name: data.name,
        type: data.type,
        description: data.description,
        address: data.address,
        location: data.location as Prisma.InputJsonValue,
        contact: data.contact as Prisma.InputJsonValue,
        images: data.images as Prisma.InputJsonValue,
        facilities: data.facilities as Prisma.InputJsonValue,
        pricing: data.pricing as Prisma.InputJsonValue,
        rating: data.rating,
        reviewCount: data.reviewCount,
        openingHours:
          data.openingHours === null
            ? Prisma.DbNull
            : (data.openingHours as Prisma.InputJsonValue),
      },
    })
    return this.mapToPartner(partner)
  }

  async update(id: string, data: Partial<Partner>): Promise<Partner> {
    const partner = await prisma.partner.update({
      where: { id },
      data: {
        name: data.name,
        type: data.type as Partner['type'],
        description: data.description,
        address: data.address,
        location: data.location as Prisma.InputJsonValue,
        contact: data.contact as Prisma.InputJsonValue,
        images: data.images as Prisma.InputJsonValue,
        facilities: data.facilities as Prisma.InputJsonValue,
        pricing: data.pricing as Prisma.InputJsonValue,
        rating: data.rating,
        reviewCount: data.reviewCount,
        openingHours:
          data.openingHours === undefined
            ? undefined
            : data.openingHours === null
              ? Prisma.DbNull
              : (data.openingHours as Prisma.InputJsonValue),
      },
    })
    return this.mapToPartner(partner)
  }

  async delete(id: string): Promise<void> {
    await prisma.partner.delete({ where: { id } })
  }

  private mapToPartner(dbPartner: PrismaPartner): Partner {
    return {
      id: dbPartner.id,
      name: dbPartner.name,
      type: dbPartner.type,
      description: dbPartner.description,
      address: dbPartner.address,
      location: dbPartner.location as Partner['location'],
      contact: dbPartner.contact as Partner['contact'],
      images: Array.isArray(dbPartner.images) ? (dbPartner.images as string[]) : [],
      facilities: Array.isArray(dbPartner.facilities) ? (dbPartner.facilities as string[]) : [],
      pricing: (dbPartner.pricing ?? {}) as Partner['pricing'],
      rating: dbPartner.rating,
      reviewCount: dbPartner.reviewCount,
      openingHours: (dbPartner.openingHours ?? null) as Partner['openingHours'],
      createdAt: dbPartner.createdAt,
      updatedAt: dbPartner.updatedAt,
    }
  }
}
