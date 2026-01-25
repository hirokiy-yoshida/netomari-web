import type {
    Story,
    CreateStoryInput,
    UpdateStoryInput,
    StoryFilter,
} from '@/types/domain'
import type { IStoryRepository } from '../interfaces'
import { prisma } from '@/lib/prisma'
import { Prisma, type Story as PrismaStory } from '@prisma/client'

export class StoryRepositoryPrisma implements IStoryRepository {
    async findMany(filter?: StoryFilter): Promise<Story[]> {
        const where: Prisma.StoryWhereInput = {}

        if (filter?.status) {
            where.status = filter.status
        }
        if (filter?.authorId) {
            where.authorId = filter.authorId
        }

        const stories = await prisma.story.findMany({
            where,
            orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
        })

        return stories.map((story) => this.mapToStory(story))
    }

    async findById(id: string): Promise<Story | null> {
        const story = await prisma.story.findUnique({
            where: { id },
        })
        return story ? this.mapToStory(story) : null
    }

    async create(data: CreateStoryInput): Promise<Story> {
        const excerpt = data.excerpt ?? this.buildExcerpt(data.content)
        const status = data.status ?? 'Published'

        const story = await prisma.story.create({
            data: {
                title: data.title,
                content: data.content,
                excerpt,
                coverImage: data.coverImage ?? null,
                location: data.location ?? null,
                tags: (data.tags ?? []) as Prisma.InputJsonValue,
                status,
                publishedAt: status === 'Published' ? new Date() : null,
                authorId: data.authorId,
            },
        })

        return this.mapToStory(story)
    }

    async update(id: string, data: UpdateStoryInput): Promise<Story> {
        const updateData: Prisma.StoryUpdateInput = {}

        if (data.title !== undefined) updateData.title = data.title
        if (data.content !== undefined) {
            updateData.content = data.content
            updateData.excerpt = data.excerpt ?? this.buildExcerpt(data.content)
        }
        if (data.coverImage !== undefined) updateData.coverImage = data.coverImage
        if (data.location !== undefined) updateData.location = data.location
        if (data.tags !== undefined) updateData.tags = data.tags as Prisma.InputJsonValue
        if (data.status !== undefined) {
            updateData.status = data.status
            if (data.status === 'Published') {
                updateData.publishedAt = new Date()
            }
        }

        const story = await prisma.story.update({
            where: { id },
            data: updateData,
        })

        return this.mapToStory(story)
    }

    async delete(id: string): Promise<void> {
        await prisma.story.delete({
            where: { id },
        })
    }

    async incrementViews(id: string): Promise<void> {
        await prisma.story.update({
            where: { id },
            data: {
                views: {
                    increment: 1,
                },
            },
        })
    }

    async updateLikes(id: string, delta: number): Promise<Story> {
        const story = await prisma.story.update({
            where: { id },
            data: {
                likes: {
                    increment: delta,
                },
            },
        })
        return this.mapToStory(story)
    }

    private buildExcerpt(content: string): string {
        return content.replace(/<[^>]*>/g, '').slice(0, 120)
    }

    private toStringArray(value: Prisma.JsonValue | null): string[] {
        if (!Array.isArray(value)) return []
        return value.filter((item): item is string => typeof item === 'string')
    }

    private mapToStory(dbStory: PrismaStory): Story {
        return {
            id: dbStory.id,
            title: dbStory.title,
            content: dbStory.content,
            excerpt: dbStory.excerpt,
            coverImage: dbStory.coverImage,
            location: dbStory.location,
            tags: this.toStringArray(dbStory.tags),
            status: dbStory.status,
            likes: dbStory.likes,
            views: dbStory.views,
            publishedAt: dbStory.publishedAt,
            createdAt: dbStory.createdAt,
            updatedAt: dbStory.updatedAt,
            authorId: dbStory.authorId,
        }
    }
}
