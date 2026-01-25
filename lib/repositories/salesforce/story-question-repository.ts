import type { StoryQuestion } from '@/types/domain'
import type { IStoryQuestionRepository } from '../interfaces'
import { getSalesforceClient } from '@/lib/salesforce/client'
import { escapeSoql, toDateTime } from './utils'

export class StoryQuestionRepositorySalesforce implements IStoryQuestionRepository {
  private sf = getSalesforceClient()

  private toRecordList(records: unknown): SalesforceStoryQuestionRecordWithId[] {
    if (!Array.isArray(records)) return []
    return records.filter(isSalesforceStoryQuestionRecordWithId)
  }

  async findMany(storyId: string): Promise<StoryQuestion[]> {
    const result = await this.sf.query(
      `SELECT Id, Content__c, Story__c, Author__c, CreatedDate, LastModifiedDate
       FROM StoryQuestion__c
       WHERE Story__c = '${escapeSoql(storyId)}'
       ORDER BY CreatedDate DESC`
    )
    return this.toRecordList(result.records).map((record) => this.mapToQuestion(record))
  }

  async findById(id: string): Promise<StoryQuestion | null> {
    const result = await this.sf.query(
      `SELECT Id, Content__c, Story__c, Author__c, CreatedDate, LastModifiedDate
       FROM StoryQuestion__c
       WHERE Id = '${escapeSoql(id)}'
       LIMIT 1`
    )
    const records = this.toRecordList(result.records)
    if (records.length === 0) return null
    return this.mapToQuestion(records[0])
  }

  async create(storyId: string, authorId: string, content: string): Promise<StoryQuestion> {
    const created = await this.sf.sobject('StoryQuestion__c').create({
      Story__c: storyId,
      Author__c: authorId,
      Content__c: content,
    })
    const createdId = typeof created.id === 'string' ? created.id : null
    if (!createdId) {
      throw new Error('Story question creation failed')
    }
    const question = await this.findById(createdId)
    if (!question) {
      throw new Error('Story question creation failed')
    }
    return question
  }

  async update(id: string, content: string): Promise<StoryQuestion> {
    await this.sf.sobject('StoryQuestion__c').update({
      Id: id,
      Content__c: content,
    })
    const question = await this.findById(id)
    if (!question) {
      throw new Error('Story question update failed')
    }
    return question
  }

  async delete(id: string): Promise<void> {
    await this.sf.sobject('StoryQuestion__c').delete(id)
  }

  private mapToQuestion(record: SalesforceStoryQuestionRecordWithId): StoryQuestion {
    return {
      id: record.Id,
      content: record.Content__c ?? '',
      createdAt: toDateTime(record.CreatedDate),
      updatedAt: toDateTime(record.LastModifiedDate),
      storyId: record.Story__c ?? '',
      authorId: record.Author__c ?? '',
    }
  }
}

type SalesforceStoryQuestionRecord = {
  Id?: string | null
  Content__c?: string | null
  Story__c?: string | null
  Author__c?: string | null
  CreatedDate?: string | null
  LastModifiedDate?: string | null
}

type SalesforceStoryQuestionRecordWithId = SalesforceStoryQuestionRecord & { Id: string }

const isSalesforceStoryQuestionRecordWithId = (
  record: unknown
): record is SalesforceStoryQuestionRecordWithId => {
  if (!record || typeof record !== 'object') return false
  const candidate = record as SalesforceStoryQuestionRecord
  return typeof candidate.Id === 'string' && candidate.Id.length > 0
}
