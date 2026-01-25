import type { StoryLike } from '@/types/domain'
import type { IStoryLikeRepository } from '../interfaces'
import { getSalesforceClient } from '@/lib/salesforce/client'
import { escapeSoql, toDateTime } from './utils'

export class StoryLikeRepositorySalesforce implements IStoryLikeRepository {
  private sf = getSalesforceClient()

  private toRecordList(records: unknown): SalesforceStoryLikeRecordWithId[] {
    if (!Array.isArray(records)) return []
    return records.filter(isSalesforceStoryLikeRecordWithId)
  }

  async findByStoryAndUser(storyId: string, userId: string): Promise<StoryLike | null> {
    const result = await this.sf.query(
      `SELECT Id, Story__c, User__c, CreatedDate
       FROM StoryLike__c
       WHERE Story__c = '${escapeSoql(storyId)}' AND User__c = '${escapeSoql(userId)}'
       LIMIT 1`
    )
    const records = this.toRecordList(result.records)
    if (records.length === 0) return null
    return this.mapToLike(records[0])
  }

  async create(storyId: string, userId: string): Promise<StoryLike> {
    await this.sf.sobject('StoryLike__c').create({
      Story__c: storyId,
      User__c: userId,
    })
    const like = await this.findByStoryAndUser(storyId, userId)
    if (!like) {
      throw new Error('Story like creation failed')
    }
    return like
  }

  async delete(storyId: string, userId: string): Promise<void> {
    const recordId = await this.findRecordId(storyId, userId)
    if (!recordId) return
    await this.sf.sobject('StoryLike__c').delete(recordId)
  }

  async countByStory(storyId: string): Promise<number> {
    const result = await this.sf.query(
      `SELECT count()
       FROM StoryLike__c
       WHERE Story__c = '${escapeSoql(storyId)}'`
    )
    return Number(result.totalSize ?? 0)
  }

  private async findRecordId(storyId: string, userId: string): Promise<string | null> {
    const result = await this.sf.query(
      `SELECT Id
       FROM StoryLike__c
       WHERE Story__c = '${escapeSoql(storyId)}' AND User__c = '${escapeSoql(userId)}'
       LIMIT 1`
    )
    const records = this.toRecordList(result.records)
    if (records.length === 0) return null
    return records[0].Id
  }

  private mapToLike(record: SalesforceStoryLikeRecordWithId): StoryLike {
    return {
      storyId: record.Story__c ?? '',
      userId: record.User__c ?? '',
      createdAt: toDateTime(record.CreatedDate),
    }
  }
}

type SalesforceStoryLikeRecord = {
  Id?: string | null
  Story__c?: string | null
  User__c?: string | null
  CreatedDate?: string | null
}

type SalesforceStoryLikeRecordWithId = SalesforceStoryLikeRecord & { Id: string }

const isSalesforceStoryLikeRecordWithId = (record: unknown): record is SalesforceStoryLikeRecordWithId => {
  if (!record || typeof record !== 'object') return false
  const candidate = record as SalesforceStoryLikeRecord
  return typeof candidate.Id === 'string' && candidate.Id.length > 0
}
