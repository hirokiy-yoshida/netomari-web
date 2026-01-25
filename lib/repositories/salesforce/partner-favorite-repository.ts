import type { PartnerFavorite } from '@/types/domain'
import type { IPartnerFavoriteRepository } from '../interfaces'
import { getSalesforceClient } from '@/lib/salesforce/client'
import { escapeSoql, toDateTime } from './utils'

export class PartnerFavoriteRepositorySalesforce implements IPartnerFavoriteRepository {
  private sf = getSalesforceClient()

  private toRecordList(records: unknown): SalesforcePartnerFavoriteRecordWithId[] {
    if (!Array.isArray(records)) return []
    return records.filter(isSalesforcePartnerFavoriteRecordWithId)
  }

  async findByPartnerAndUser(partnerId: string, userId: string): Promise<PartnerFavorite | null> {
    const result = await this.sf.query(
      `SELECT Id, Partner__c, User__c, CreatedDate
       FROM PartnerFavorite__c
       WHERE Partner__c = '${escapeSoql(partnerId)}' AND User__c = '${escapeSoql(userId)}'
       LIMIT 1`
    )
    const records = this.toRecordList(result.records)
    if (records.length === 0) return null
    return this.mapToFavorite(records[0])
  }

  async findByUser(userId: string): Promise<PartnerFavorite[]> {
    const result = await this.sf.query(
      `SELECT Id, Partner__c, User__c, CreatedDate
       FROM PartnerFavorite__c
       WHERE User__c = '${escapeSoql(userId)}'
       ORDER BY CreatedDate DESC`
    )
    return this.toRecordList(result.records).map((record) => this.mapToFavorite(record))
  }

  async create(partnerId: string, userId: string): Promise<PartnerFavorite> {
    await this.sf.sobject('PartnerFavorite__c').create({
      Partner__c: partnerId,
      User__c: userId,
    })
    const favorite = await this.findByPartnerAndUser(partnerId, userId)
    if (!favorite) {
      throw new Error('Partner favorite creation failed')
    }
    return favorite
  }

  async delete(partnerId: string, userId: string): Promise<void> {
    const recordId = await this.findRecordId(partnerId, userId)
    if (!recordId) return
    await this.sf.sobject('PartnerFavorite__c').delete(recordId)
  }

  private async findRecordId(partnerId: string, userId: string): Promise<string | null> {
    const result = await this.sf.query(
      `SELECT Id
       FROM PartnerFavorite__c
       WHERE Partner__c = '${escapeSoql(partnerId)}' AND User__c = '${escapeSoql(userId)}'
       LIMIT 1`
    )
    const records = this.toRecordList(result.records)
    if (records.length === 0) return null
    return records[0].Id
  }

  private mapToFavorite(record: SalesforcePartnerFavoriteRecordWithId): PartnerFavorite {
    return {
      partnerId: record.Partner__c ?? '',
      userId: record.User__c ?? '',
      createdAt: toDateTime(record.CreatedDate),
    }
  }
}

type SalesforcePartnerFavoriteRecord = {
  Id?: string | null
  Partner__c?: string | null
  User__c?: string | null
  CreatedDate?: string | null
}

type SalesforcePartnerFavoriteRecordWithId = SalesforcePartnerFavoriteRecord & { Id: string }

const isSalesforcePartnerFavoriteRecordWithId = (
  record: unknown
): record is SalesforcePartnerFavoriteRecordWithId => {
  if (!record || typeof record !== 'object') return false
  const candidate = record as SalesforcePartnerFavoriteRecord
  return typeof candidate.Id === 'string' && candidate.Id.length > 0
}
