import type { PartnerFavorite } from '@/types/domain'
import type { IPartnerFavoriteRepository } from '../interfaces'
import { prisma } from '@/lib/prisma'
import type { PartnerFavorite as PrismaPartnerFavorite } from '@prisma/client'

export class PartnerFavoriteRepositoryPrisma implements IPartnerFavoriteRepository {
  async findByPartnerAndUser(partnerId: string, userId: string): Promise<PartnerFavorite | null> {
    const favorite = await prisma.partnerFavorite.findUnique({
      where: { partnerId_userId: { partnerId, userId } },
    })
    return favorite ? this.mapToFavorite(favorite) : null
  }

  async findByUser(userId: string): Promise<PartnerFavorite[]> {
    const favorites = await prisma.partnerFavorite.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    })
    return favorites.map((favorite) => this.mapToFavorite(favorite))
  }

  async create(partnerId: string, userId: string): Promise<PartnerFavorite> {
    const favorite = await prisma.partnerFavorite.create({
      data: { partnerId, userId },
    })
    return this.mapToFavorite(favorite)
  }

  async delete(partnerId: string, userId: string): Promise<void> {
    await prisma.partnerFavorite.delete({
      where: { partnerId_userId: { partnerId, userId } },
    })
  }

  private mapToFavorite(dbFavorite: PrismaPartnerFavorite): PartnerFavorite {
    return {
      partnerId: dbFavorite.partnerId,
      userId: dbFavorite.userId,
      createdAt: dbFavorite.createdAt,
    }
  }
}
