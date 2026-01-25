import type { Review, CreateReviewInput } from '@/types/domain'
import type { IReviewRepository } from '../interfaces'
import { prisma } from '@/lib/prisma'
import { Prisma, type Review as PrismaReview } from '@prisma/client'

export class ReviewRepositoryPrisma implements IReviewRepository {
  async findMany(targetType?: string, targetId?: string): Promise<Review[]> {
    const where: Prisma.ReviewWhereInput = {}
    if (targetType) where.targetType = targetType as Review['targetType']
    if (targetId) where.targetId = targetId

    const reviews = await prisma.review.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    })
    return reviews.map((review) => this.mapToReview(review))
  }

  async findById(id: string): Promise<Review | null> {
    const review = await prisma.review.findUnique({ where: { id } })
    return review ? this.mapToReview(review) : null
  }

  async create(data: CreateReviewInput): Promise<Review> {
    const review = await prisma.review.create({
      data: {
        targetType: data.targetType,
        targetId: data.targetId,
        rating: data.rating,
        title: data.title,
        content: data.content,
        pros: data.pros,
        cons: data.cons,
        images: data.images,
        authorId: data.authorId,
      },
    })
    return this.mapToReview(review)
  }

  async update(id: string, data: Partial<Review>): Promise<Review> {
    const review = await prisma.review.update({
      where: { id },
      data: {
        rating: data.rating,
        title: data.title,
        content: data.content,
        pros: data.pros as Prisma.InputJsonValue,
        cons: data.cons as Prisma.InputJsonValue,
        images: data.images as Prisma.InputJsonValue,
        helpful: data.helpful,
      },
    })
    return this.mapToReview(review)
  }

  async delete(id: string): Promise<void> {
    await prisma.review.delete({ where: { id } })
  }

  private toStringArray(value: Prisma.JsonValue | null): string[] {
    if (!Array.isArray(value)) return []
    return value.filter((item): item is string => typeof item === 'string')
  }

  private mapToReview(dbReview: PrismaReview): Review {
    return {
      id: dbReview.id,
      targetType: dbReview.targetType,
      targetId: dbReview.targetId,
      rating: dbReview.rating,
      title: dbReview.title,
      content: dbReview.content,
      pros: this.toStringArray(dbReview.pros),
      cons: this.toStringArray(dbReview.cons),
      images: this.toStringArray(dbReview.images),
      helpful: dbReview.helpful,
      createdAt: dbReview.createdAt,
      updatedAt: dbReview.updatedAt,
      authorId: dbReview.authorId,
    }
  }
}
