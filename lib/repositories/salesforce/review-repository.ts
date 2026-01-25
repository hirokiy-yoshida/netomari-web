import type { CreateReviewInput, Review } from '@/types/domain'
import type { IReviewRepository } from '../interfaces'
import { getSalesforceClient } from '@/lib/salesforce/client'
import { escapeSoql, parseJson, serializeJson, toDateTime } from './utils'

export class ReviewRepositorySalesforce implements IReviewRepository {
  private sf = getSalesforceClient()

  private toRecordList(records: unknown): SalesforceReviewRecordWithId[] {
    if (!Array.isArray(records)) return []
    return records.filter(isSalesforceReviewRecordWithId)
  }

  async findMany(targetType?: string, targetId?: string): Promise<Review[]> {
    const where: string[] = []
    if (targetType) where.push(`TargetType__c = '${escapeSoql(targetType)}'`)
    if (targetId) where.push(`TargetId__c = '${escapeSoql(targetId)}'`)
    const whereClause = where.length ? `WHERE ${where.join(' AND ')}` : ''

    const result = await this.sf.query(
      `SELECT Id, TargetType__c, TargetId__c, Rating__c, Title__c, Content__c,
              Pros__c, Cons__c, Images__c, Helpful__c, Author__c,
              CreatedDate, LastModifiedDate
       FROM Review__c
       ${whereClause}
       ORDER BY CreatedDate DESC`
    )
    return this.toRecordList(result.records).map((record) => this.mapToReview(record))
  }

  async findById(id: string): Promise<Review | null> {
    const result = await this.sf.query(
      `SELECT Id, TargetType__c, TargetId__c, Rating__c, Title__c, Content__c,
              Pros__c, Cons__c, Images__c, Helpful__c, Author__c,
              CreatedDate, LastModifiedDate
       FROM Review__c
       WHERE Id = '${escapeSoql(id)}'
       LIMIT 1`
    )
    const records = this.toRecordList(result.records)
    if (records.length === 0) return null
    return this.mapToReview(records[0])
  }

  async create(data: CreateReviewInput): Promise<Review> {
    const created = await this.sf.sobject('Review__c').create({
      TargetType__c: data.targetType,
      TargetId__c: data.targetId,
      Rating__c: data.rating,
      Title__c: data.title,
      Content__c: data.content,
      Pros__c: serializeJson(data.pros ?? []),
      Cons__c: serializeJson(data.cons ?? []),
      Images__c: serializeJson(data.images ?? []),
      Author__c: data.authorId,
    })
    const createdId = typeof created.id === 'string' ? created.id : null
    if (!createdId) {
      throw new Error('Review creation failed')
    }
    const review = await this.findById(createdId)
    if (!review) {
      throw new Error('Review creation failed')
    }
    return review
  }

  async update(id: string, data: Partial<Review>): Promise<Review> {
    const updateData: SalesforceReviewUpdate = { Id: id }
    if (data.rating !== undefined) updateData.Rating__c = data.rating
    if (data.title !== undefined) updateData.Title__c = data.title
    if (data.content !== undefined) updateData.Content__c = data.content
    if (data.pros !== undefined) updateData.Pros__c = serializeJson(data.pros)
    if (data.cons !== undefined) updateData.Cons__c = serializeJson(data.cons)
    if (data.images !== undefined) updateData.Images__c = serializeJson(data.images)
    if (data.helpful !== undefined) updateData.Helpful__c = data.helpful

    await this.sf.sobject('Review__c').update(updateData)
    const review = await this.findById(id)
    if (!review) {
      throw new Error('Review update failed')
    }
    return review
  }

  async delete(id: string): Promise<void> {
    await this.sf.sobject('Review__c').delete(id)
  }

  private mapToReview(record: SalesforceReviewRecordWithId): Review {
    return {
      id: record.Id,
      targetType: record.TargetType__c ?? 'Partner',
      targetId: record.TargetId__c ?? '',
      rating: Number(record.Rating__c ?? 0),
      title: record.Title__c ?? '',
      content: record.Content__c ?? '',
      pros: parseJson<string[]>(record.Pros__c, []),
      cons: parseJson<string[]>(record.Cons__c, []),
      images: parseJson<string[]>(record.Images__c, []),
      helpful: Number(record.Helpful__c ?? 0),
      createdAt: toDateTime(record.CreatedDate),
      updatedAt: toDateTime(record.LastModifiedDate),
      authorId: record.Author__c ?? '',
    }
  }
}

type SalesforceReviewRecord = {
  Id?: string | null
  TargetType__c?: Review['targetType'] | null
  TargetId__c?: string | null
  Rating__c?: number | string | null
  Title__c?: string | null
  Content__c?: string | null
  Pros__c?: string | null
  Cons__c?: string | null
  Images__c?: string | null
  Helpful__c?: number | string | null
  Author__c?: string | null
  CreatedDate?: string | null
  LastModifiedDate?: string | null
}

type SalesforceReviewRecordWithId = SalesforceReviewRecord & { Id: string }

type SalesforceReviewUpdate = {
  Id: string
  Rating__c?: number | null
  Title__c?: string | null
  Content__c?: string | null
  Pros__c?: string | null
  Cons__c?: string | null
  Images__c?: string | null
  Helpful__c?: number | null
}

const isSalesforceReviewRecordWithId = (record: unknown): record is SalesforceReviewRecordWithId => {
  if (!record || typeof record !== 'object') return false
  const candidate = record as SalesforceReviewRecord
  return typeof candidate.Id === 'string' && candidate.Id.length > 0
}
