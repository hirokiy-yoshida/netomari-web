import type { StoryAnswer } from '@/types/domain'
import type { IStoryAnswerRepository } from '../interfaces'
import { prisma } from '@/lib/prisma'
import type { StoryAnswer as PrismaStoryAnswer } from '@prisma/client'

export class StoryAnswerRepositoryPrisma implements IStoryAnswerRepository {
  async findMany(questionId: string): Promise<StoryAnswer[]> {
    const answers = await prisma.storyAnswer.findMany({
      where: { questionId },
      orderBy: { createdAt: 'asc' },
    })
    return answers.map((answer) => this.mapToAnswer(answer))
  }

  async findById(id: string): Promise<StoryAnswer | null> {
    const answer = await prisma.storyAnswer.findUnique({ where: { id } })
    return answer ? this.mapToAnswer(answer) : null
  }

  async create(questionId: string, authorId: string, content: string): Promise<StoryAnswer> {
    const answer = await prisma.storyAnswer.create({
      data: { questionId, authorId, content },
    })
    return this.mapToAnswer(answer)
  }

  async update(id: string, content: string): Promise<StoryAnswer> {
    const answer = await prisma.storyAnswer.update({
      where: { id },
      data: { content },
    })
    return this.mapToAnswer(answer)
  }

  async delete(id: string): Promise<void> {
    await prisma.storyAnswer.delete({ where: { id } })
  }

  private mapToAnswer(dbAnswer: PrismaStoryAnswer): StoryAnswer {
    return {
      id: dbAnswer.id,
      content: dbAnswer.content,
      createdAt: dbAnswer.createdAt,
      updatedAt: dbAnswer.updatedAt,
      questionId: dbAnswer.questionId,
      authorId: dbAnswer.authorId,
    }
  }
}
