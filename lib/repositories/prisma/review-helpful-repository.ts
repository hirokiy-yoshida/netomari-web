import type { ReviewHelpful } from '@/types/domain'
import type { IReviewHelpfulRepository } from '../interfaces'
import { prisma } from '@/lib/prisma'

export class ReviewHelpfulRepositoryPrisma implements IReviewHelpfulRepository {
  async findByReviewAndUser(reviewId: string, userId: string): Promise<ReviewHelpful | null> {
    const helpful = await prisma.reviewHelpful.findUnique({
      where: { reviewId_userId: { reviewId, userId } },
    })
    return helpful ? this.mapToHelpful(helpful) : null
  }

  async create(reviewId: string, userId: string): Promise<ReviewHelpful> {
    const helpful = await prisma.reviewHelpful.create({
      data: { reviewId, userId },
    })
    return this.mapToHelpful(helpful)
  }

  async delete(reviewId: string, userId: string): Promise<void> {
    await prisma.reviewHelpful.delete({
      where: { reviewId_userId: { reviewId, userId } },
    })
  }

  async countByReview(reviewId: string): Promise<number> {
    return prisma.reviewHelpful.count({ where: { reviewId } })
  }

  private mapToHelpful(dbHelpful: any): ReviewHelpful {
    return {
      reviewId: dbHelpful.reviewId,
      userId: dbHelpful.userId,
      createdAt: dbHelpful.createdAt,
    }
  }
}
