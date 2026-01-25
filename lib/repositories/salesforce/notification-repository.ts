import type { Notification } from '@/types/domain'
import type { INotificationRepository } from '../interfaces'
import { getSalesforceClient } from '@/lib/salesforce/client'
import { escapeSoql, toDate, toDateTime } from './utils'

export class NotificationRepositorySalesforce implements INotificationRepository {
  private sf = getSalesforceClient()

  private toRecordList(records: unknown): SalesforceNotificationRecordWithId[] {
    if (!Array.isArray(records)) return []
    return records.filter(isSalesforceNotificationRecordWithId)
  }

  async findMany(userId: string): Promise<Notification[]> {
    const result = await this.sf.query(
      `SELECT Id, Type__c, Message__c, ReadAt__c, User__c, Story__c, Question__c, Answer__c, CreatedDate
       FROM Notification__c
       WHERE User__c = '${escapeSoql(userId)}'
       ORDER BY CreatedDate DESC`
    )
    return this.toRecordList(result.records).map((record) => this.mapToNotification(record))
  }

  async findUnread(userId: string): Promise<Notification[]> {
    const result = await this.sf.query(
      `SELECT Id, Type__c, Message__c, ReadAt__c, User__c, Story__c, Question__c, Answer__c, CreatedDate
       FROM Notification__c
       WHERE User__c = '${escapeSoql(userId)}' AND ReadAt__c = NULL
       ORDER BY CreatedDate DESC`
    )
    return this.toRecordList(result.records).map((record) => this.mapToNotification(record))
  }

  async markAsRead(id: string): Promise<void> {
    await this.sf.sobject('Notification__c').update({
      Id: id,
      ReadAt__c: new Date().toISOString(),
    })
  }

  async markAllAsRead(userId: string): Promise<void> {
    const notifications = await this.findUnread(userId)
    if (notifications.length === 0) return
    await Promise.all(
      notifications.map((notification) =>
        this.sf.sobject('Notification__c').update({
          Id: notification.id,
          ReadAt__c: new Date().toISOString(),
        })
      )
    )
  }

  async create(data: Omit<Notification, 'id' | 'createdAt'>): Promise<Notification> {
    const created = await this.sf.sobject('Notification__c').create({
      Type__c: data.type,
      Message__c: data.message,
      ReadAt__c: data.readAt ? data.readAt.toISOString() : null,
      User__c: data.userId,
      Story__c: data.storyId,
      Question__c: data.questionId,
      Answer__c: data.answerId,
    })
    const createdId = typeof created.id === 'string' ? created.id : null
    if (!createdId) {
      throw new Error('Notification creation failed')
    }
    const notification = await this.findById(createdId)
    if (!notification) {
      throw new Error('Notification creation failed')
    }
    return notification
  }

  private async findById(id: string): Promise<Notification | null> {
    const result = await this.sf.query(
      `SELECT Id, Type__c, Message__c, ReadAt__c, User__c, Story__c, Question__c, Answer__c, CreatedDate
       FROM Notification__c
       WHERE Id = '${escapeSoql(id)}'
       LIMIT 1`
    )
    const records = this.toRecordList(result.records)
    if (records.length === 0) return null
    return this.mapToNotification(records[0])
  }

  private mapToNotification(record: SalesforceNotificationRecordWithId): Notification {
    return {
      id: record.Id,
      type: record.Type__c ?? 'StoryQuestion',
      message: record.Message__c ?? '',
      readAt: toDate(record.ReadAt__c),
      createdAt: toDateTime(record.CreatedDate),
      userId: record.User__c ?? '',
      storyId: record.Story__c ?? null,
      questionId: record.Question__c ?? null,
      answerId: record.Answer__c ?? null,
    }
  }
}

type SalesforceNotificationRecord = {
  Id?: string | null
  Type__c?: Notification['type'] | null
  Message__c?: string | null
  ReadAt__c?: string | null
  User__c?: string | null
  Story__c?: string | null
  Question__c?: string | null
  Answer__c?: string | null
  CreatedDate?: string | null
}

type SalesforceNotificationRecordWithId = SalesforceNotificationRecord & { Id: string }

const isSalesforceNotificationRecordWithId = (
  record: unknown
): record is SalesforceNotificationRecordWithId => {
  if (!record || typeof record !== 'object') return false
  const candidate = record as SalesforceNotificationRecord
  return typeof candidate.Id === 'string' && candidate.Id.length > 0
}
