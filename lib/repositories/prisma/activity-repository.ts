import type { Activity } from '@/types/domain'
import type { IActivityRepository } from '../interfaces'
import { prisma } from '@/lib/prisma'
import { Prisma, type Activity as PrismaActivity } from '@prisma/client'

export class ActivityRepositoryPrisma implements IActivityRepository {
  private toStringArray(value: Prisma.JsonValue | null): string[] {
    if (!Array.isArray(value)) return []
    return value.filter((item): item is string => typeof item === 'string')
  }
  async findMany(): Promise<Activity[]> {
    const activities = await prisma.activity.findMany({
      orderBy: { startDate: 'asc' },
    })
    return activities.map((activity) => this.mapToActivity(activity))
  }

  async findById(id: string): Promise<Activity | null> {
    const activity = await prisma.activity.findUnique({ where: { id } })
    return activity ? this.mapToActivity(activity) : null
  }

  async create(data: Omit<Activity, 'id' | 'createdAt' | 'updatedAt'>): Promise<Activity> {
    const activity = await prisma.activity.create({
      data: {
        name: data.name,
        description: data.description,
        price: data.price,
        priceType: data.priceType,
        duration: data.duration,
        location: data.location,
        provider: data.provider,
        startDate: data.startDate,
        endDate: data.endDate,
        minParticipants: data.minParticipants,
        maxParticipants: data.maxParticipants,
        images: data.images,
        tags: data.tags,
        included: data.included,
        requirements: data.requirements ?? Prisma.DbNull,
        status: data.status,
      },
    })
    return this.mapToActivity(activity)
  }

  async update(id: string, data: Partial<Activity>): Promise<Activity> {
    const activity = await prisma.activity.update({
      where: { id },
      data: {
        name: data.name,
        description: data.description,
        price: data.price,
        priceType: data.priceType,
        duration: data.duration,
        location: data.location,
        provider: data.provider,
        startDate: data.startDate,
        endDate: data.endDate,
        minParticipants: data.minParticipants,
        maxParticipants: data.maxParticipants,
        images: data.images as Prisma.InputJsonValue,
        tags: data.tags as Prisma.InputJsonValue,
        included: data.included as Prisma.InputJsonValue,
        requirements:
          data.requirements === undefined
            ? undefined
            : (data.requirements ?? Prisma.DbNull),
        status: data.status,
      },
    })
    return this.mapToActivity(activity)
  }

  async delete(id: string): Promise<void> {
    await prisma.activity.delete({ where: { id } })
  }

  private mapToActivity(dbActivity: PrismaActivity): Activity {
    const requirements = Array.isArray(dbActivity.requirements)
      ? this.toStringArray(dbActivity.requirements)
      : null
    return {
      id: dbActivity.id,
      name: dbActivity.name,
      description: dbActivity.description,
      price: dbActivity.price,
      priceType: dbActivity.priceType,
      duration: dbActivity.duration,
      location: dbActivity.location,
      provider: dbActivity.provider,
      startDate: dbActivity.startDate,
      endDate: dbActivity.endDate,
      minParticipants: dbActivity.minParticipants,
      maxParticipants: dbActivity.maxParticipants,
      images: this.toStringArray(dbActivity.images),
      tags: this.toStringArray(dbActivity.tags),
      included: this.toStringArray(dbActivity.included),
      requirements,
      status: dbActivity.status,
      createdAt: dbActivity.createdAt,
      updatedAt: dbActivity.updatedAt,
    }
  }
}
