import type { StoryLike } from '@/types/domain'
import type { IStoryLikeRepository } from '../interfaces'
import { prisma } from '@/lib/prisma'
import type { StoryLike as PrismaStoryLike } from '@prisma/client'

export class StoryLikeRepositoryPrisma implements IStoryLikeRepository {
  async findByStoryAndUser(storyId: string, userId: string): Promise<StoryLike | null> {
    const like = await prisma.storyLike.findUnique({
      where: { storyId_userId: { storyId, userId } },
    })
    return like ? this.mapToLike(like) : null
  }

  async create(storyId: string, userId: string): Promise<StoryLike> {
    const like = await prisma.storyLike.create({
      data: { storyId, userId },
    })
    return this.mapToLike(like)
  }

  async delete(storyId: string, userId: string): Promise<void> {
    await prisma.storyLike.delete({
      where: { storyId_userId: { storyId, userId } },
    })
  }

  async countByStory(storyId: string): Promise<number> {
    return prisma.storyLike.count({ where: { storyId } })
  }

  private mapToLike(dbLike: PrismaStoryLike): StoryLike {
    return {
      storyId: dbLike.storyId,
      userId: dbLike.userId,
      createdAt: dbLike.createdAt,
    }
  }
}
