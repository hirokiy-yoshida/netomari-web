import type { StoryQuestion } from '@/types/domain'
import type { IStoryQuestionRepository } from '../interfaces'
import { prisma } from '@/lib/prisma'
import type { StoryQuestion as PrismaStoryQuestion } from '@prisma/client'

export class StoryQuestionRepositoryPrisma implements IStoryQuestionRepository {
  async findMany(storyId: string): Promise<StoryQuestion[]> {
    const questions = await prisma.storyQuestion.findMany({
      where: { storyId },
      orderBy: { createdAt: 'desc' },
    })
    return questions.map((question) => this.mapToQuestion(question))
  }

  async findById(id: string): Promise<StoryQuestion | null> {
    const question = await prisma.storyQuestion.findUnique({ where: { id } })
    return question ? this.mapToQuestion(question) : null
  }

  async create(storyId: string, authorId: string, content: string): Promise<StoryQuestion> {
    const question = await prisma.storyQuestion.create({
      data: { storyId, authorId, content },
    })
    return this.mapToQuestion(question)
  }

  async update(id: string, content: string): Promise<StoryQuestion> {
    const question = await prisma.storyQuestion.update({
      where: { id },
      data: { content },
    })
    return this.mapToQuestion(question)
  }

  async delete(id: string): Promise<void> {
    await prisma.storyQuestion.delete({ where: { id } })
  }

  private mapToQuestion(dbQuestion: PrismaStoryQuestion): StoryQuestion {
    return {
      id: dbQuestion.id,
      content: dbQuestion.content,
      createdAt: dbQuestion.createdAt,
      updatedAt: dbQuestion.updatedAt,
      storyId: dbQuestion.storyId,
      authorId: dbQuestion.authorId,
    }
  }
}
