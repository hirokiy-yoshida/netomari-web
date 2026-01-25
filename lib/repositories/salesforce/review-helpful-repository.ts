import type { ReviewHelpful } from '@/types/domain'
import type { IReviewHelpfulRepository } from '../interfaces'
import { getSalesforceClient } from '@/lib/salesforce/client'
import { escapeSoql, toDateTime } from './utils'

export class ReviewHelpfulRepositorySalesforce implements IReviewHelpfulRepository {
  private sf = getSalesforceClient()

  private toRecordList(records: unknown): SalesforceReviewHelpfulRecordWithId[] {
    if (!Array.isArray(records)) return []
    return records.filter(isSalesforceReviewHelpfulRecordWithId)
  }

  async findByReviewAndUser(reviewId: string, userId: string): Promise<ReviewHelpful | null> {
    const result = await this.sf.query(
      `SELECT Id, Review__c, User__c, CreatedDate
       FROM ReviewHelpful__c
       WHERE Review__c = '${escapeSoql(reviewId)}' AND User__c = '${escapeSoql(userId)}'
       LIMIT 1`
    )
    const records = this.toRecordList(result.records)
    if (records.length === 0) return null
    return this.mapToHelpful(records[0])
  }

  async create(reviewId: string, userId: string): Promise<ReviewHelpful> {
    await this.sf.sobject('ReviewHelpful__c').create({
      Review__c: reviewId,
      User__c: userId,
    })
    const helpful = await this.findByReviewAndUser(reviewId, userId)
    if (!helpful) {
      throw new Error('Review helpful creation failed')
    }
    return helpful
  }

  async delete(reviewId: string, userId: string): Promise<void> {
    const recordId = await this.findRecordId(reviewId, userId)
    if (!recordId) return
    await this.sf.sobject('ReviewHelpful__c').delete(recordId)
  }

  async countByReview(reviewId: string): Promise<number> {
    const result = await this.sf.query(
      `SELECT count()
       FROM ReviewHelpful__c
       WHERE Review__c = '${escapeSoql(reviewId)}'`
    )
    return Number(result.totalSize ?? 0)
  }

  private async findRecordId(reviewId: string, userId: string): Promise<string | null> {
    const result = await this.sf.query(
      `SELECT Id
       FROM ReviewHelpful__c
       WHERE Review__c = '${escapeSoql(reviewId)}' AND User__c = '${escapeSoql(userId)}'
       LIMIT 1`
    )
    const records = this.toRecordList(result.records)
    if (records.length === 0) return null
    return records[0].Id
  }

  private mapToHelpful(record: SalesforceReviewHelpfulRecordWithId): ReviewHelpful {
    return {
      reviewId: record.Review__c ?? '',
      userId: record.User__c ?? '',
      createdAt: toDateTime(record.CreatedDate),
    }
  }
}

type SalesforceReviewHelpfulRecord = {
  Id?: string | null
  Review__c?: string | null
  User__c?: string | null
  CreatedDate?: string | null
}

type SalesforceReviewHelpfulRecordWithId = SalesforceReviewHelpfulRecord & { Id: string }

const isSalesforceReviewHelpfulRecordWithId = (
  record: unknown
): record is SalesforceReviewHelpfulRecordWithId => {
  if (!record || typeof record !== 'object') return false
  const candidate = record as SalesforceReviewHelpfulRecord
  return typeof candidate.Id === 'string' && candidate.Id.length > 0
}
