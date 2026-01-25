import type { StoryAnswer } from '@/types/domain'
import type { IStoryAnswerRepository } from '../interfaces'
import { getSalesforceClient } from '@/lib/salesforce/client'
import { escapeSoql, toDateTime } from './utils'

export class StoryAnswerRepositorySalesforce implements IStoryAnswerRepository {
  private sf = getSalesforceClient()

  private toRecordList(records: unknown): SalesforceStoryAnswerRecordWithId[] {
    if (!Array.isArray(records)) return []
    return records.filter(isSalesforceStoryAnswerRecordWithId)
  }

  async findMany(questionId: string): Promise<StoryAnswer[]> {
    const result = await this.sf.query(
      `SELECT Id, Content__c, Question__c, Author__c, CreatedDate, LastModifiedDate
       FROM StoryAnswer__c
       WHERE Question__c = '${escapeSoql(questionId)}'
       ORDER BY CreatedDate ASC`
    )
    return this.toRecordList(result.records).map((record) => this.mapToAnswer(record))
  }

  async findById(id: string): Promise<StoryAnswer | null> {
    const result = await this.sf.query(
      `SELECT Id, Content__c, Question__c, Author__c, CreatedDate, LastModifiedDate
       FROM StoryAnswer__c
       WHERE Id = '${escapeSoql(id)}'
       LIMIT 1`
    )
    const records = this.toRecordList(result.records)
    if (records.length === 0) return null
    return this.mapToAnswer(records[0])
  }

  async create(questionId: string, authorId: string, content: string): Promise<StoryAnswer> {
    const created = await this.sf.sobject('StoryAnswer__c').create({
      Question__c: questionId,
      Author__c: authorId,
      Content__c: content,
    })
    const createdId = typeof created.id === 'string' ? created.id : null
    if (!createdId) {
      throw new Error('Story answer creation failed')
    }
    const answer = await this.findById(createdId)
    if (!answer) {
      throw new Error('Story answer creation failed')
    }
    return answer
  }

  async update(id: string, content: string): Promise<StoryAnswer> {
    await this.sf.sobject('StoryAnswer__c').update({
      Id: id,
      Content__c: content,
    })
    const answer = await this.findById(id)
    if (!answer) {
      throw new Error('Story answer update failed')
    }
    return answer
  }

  async delete(id: string): Promise<void> {
    await this.sf.sobject('StoryAnswer__c').delete(id)
  }

  private mapToAnswer(record: SalesforceStoryAnswerRecordWithId): StoryAnswer {
    return {
      id: record.Id,
      content: record.Content__c ?? '',
      createdAt: toDateTime(record.CreatedDate),
      updatedAt: toDateTime(record.LastModifiedDate),
      questionId: record.Question__c ?? '',
      authorId: record.Author__c ?? '',
    }
  }
}

type SalesforceStoryAnswerRecord = {
  Id?: string | null
  Content__c?: string | null
  Question__c?: string | null
  Author__c?: string | null
  CreatedDate?: string | null
  LastModifiedDate?: string | null
}

type SalesforceStoryAnswerRecordWithId = SalesforceStoryAnswerRecord & { Id: string }

const isSalesforceStoryAnswerRecordWithId = (
  record: unknown
): record is SalesforceStoryAnswerRecordWithId => {
  if (!record || typeof record !== 'object') return false
  const candidate = record as SalesforceStoryAnswerRecord
  return typeof candidate.Id === 'string' && candidate.Id.length > 0
}
