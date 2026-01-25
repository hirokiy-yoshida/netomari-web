import type { Notification } from '@/types/domain'
import type { INotificationRepository } from '../interfaces'
import { prisma } from '@/lib/prisma'
import type { Notification as PrismaNotification } from '@prisma/client'

export class NotificationRepositoryPrisma implements INotificationRepository {
  async findMany(userId: string): Promise<Notification[]> {
    const notifications = await prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    })
    return notifications.map((item) => this.mapToNotification(item))
  }

  async findUnread(userId: string): Promise<Notification[]> {
    const notifications = await prisma.notification.findMany({
      where: { userId, readAt: null },
      orderBy: { createdAt: 'desc' },
    })
    return notifications.map((item) => this.mapToNotification(item))
  }

  async markAsRead(id: string): Promise<void> {
    await prisma.notification.update({
      where: { id },
      data: { readAt: new Date() },
    })
  }

  async markAllAsRead(userId: string): Promise<void> {
    await prisma.notification.updateMany({
      where: { userId, readAt: null },
      data: { readAt: new Date() },
    })
  }

  async create(data: Omit<Notification, 'id' | 'createdAt'>): Promise<Notification> {
    const notification = await prisma.notification.create({
      data: {
        type: data.type,
        message: data.message,
        readAt: data.readAt,
        userId: data.userId,
        storyId: data.storyId,
        questionId: data.questionId,
        answerId: data.answerId,
      },
    })
    return this.mapToNotification(notification)
  }

  private mapToNotification(dbNotification: PrismaNotification): Notification {
    return {
      id: dbNotification.id,
      type: dbNotification.type,
      message: dbNotification.message,
      readAt: dbNotification.readAt,
      createdAt: dbNotification.createdAt,
      userId: dbNotification.userId,
      storyId: dbNotification.storyId,
      questionId: dbNotification.questionId,
      answerId: dbNotification.answerId,
    }
  }
}
