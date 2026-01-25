import type { Activity } from '@/types/domain'
import type { IActivityRepository } from '../interfaces'
import { getSalesforceClient } from '@/lib/salesforce/client'
import { escapeSoql, parseJson, serializeJson, toDate, toDateTime } from './utils'

export class ActivityRepositorySalesforce implements IActivityRepository {
  private sf = getSalesforceClient()

  private toRecordList(records: unknown): SalesforceActivityRecordWithId[] {
    if (!Array.isArray(records)) return []
    return records.filter(isSalesforceActivityRecordWithId)
  }

  async findMany(): Promise<Activity[]> {
    const result = await this.sf.query(
      `SELECT Id, Name, Description__c, Price__c, PriceType__c, Duration__c, Location__c, Provider__c,
              StartDate__c, EndDate__c, MinParticipants__c, MaxParticipants__c,
              Images__c, Tags__c, Included__c, Requirements__c, Status__c,
              CreatedDate, LastModifiedDate
       FROM Activity__c
       ORDER BY StartDate__c ASC`
    )
    return this.toRecordList(result.records).map((record) => this.mapToActivity(record))
  }

  async findById(id: string): Promise<Activity | null> {
    const result = await this.sf.query(
      `SELECT Id, Name, Description__c, Price__c, PriceType__c, Duration__c, Location__c, Provider__c,
              StartDate__c, EndDate__c, MinParticipants__c, MaxParticipants__c,
              Images__c, Tags__c, Included__c, Requirements__c, Status__c,
              CreatedDate, LastModifiedDate
       FROM Activity__c
       WHERE Id = '${escapeSoql(id)}'
       LIMIT 1`
    )
    const records = this.toRecordList(result.records)
    if (records.length === 0) return null
    return this.mapToActivity(records[0])
  }

  async create(data: Omit<Activity, 'id' | 'createdAt' | 'updatedAt'>): Promise<Activity> {
    const created = await this.sf.sobject('Activity__c').create({
      Name: data.name,
      Description__c: data.description,
      Price__c: data.price,
      PriceType__c: data.priceType,
      Duration__c: data.duration,
      Location__c: data.location,
      Provider__c: data.provider,
      StartDate__c: data.startDate,
      EndDate__c: data.endDate,
      MinParticipants__c: data.minParticipants,
      MaxParticipants__c: data.maxParticipants,
      Images__c: serializeJson(data.images ?? []),
      Tags__c: serializeJson(data.tags ?? []),
      Included__c: serializeJson(data.included ?? []),
      Requirements__c: serializeJson(data.requirements ?? []),
      Status__c: data.status,
    })
    const createdId = typeof created.id === 'string' ? created.id : null
    if (!createdId) {
      throw new Error('Activity creation failed')
    }
    const activity = await this.findById(createdId)
    if (!activity) {
      throw new Error('Activity creation failed')
    }
    return activity
  }

  async update(id: string, data: Partial<Activity>): Promise<Activity> {
    const updateData: SalesforceActivityUpdate = { Id: id }
    if (data.name !== undefined) updateData.Name = data.name
    if (data.description !== undefined) updateData.Description__c = data.description
    if (data.price !== undefined) updateData.Price__c = data.price
    if (data.priceType !== undefined) updateData.PriceType__c = data.priceType
    if (data.duration !== undefined) updateData.Duration__c = data.duration
    if (data.location !== undefined) updateData.Location__c = data.location
    if (data.provider !== undefined) updateData.Provider__c = data.provider
    if (data.startDate !== undefined) updateData.StartDate__c = data.startDate
    if (data.endDate !== undefined) updateData.EndDate__c = data.endDate
    if (data.minParticipants !== undefined) updateData.MinParticipants__c = data.minParticipants
    if (data.maxParticipants !== undefined) updateData.MaxParticipants__c = data.maxParticipants
    if (data.images !== undefined) updateData.Images__c = serializeJson(data.images)
    if (data.tags !== undefined) updateData.Tags__c = serializeJson(data.tags)
    if (data.included !== undefined) updateData.Included__c = serializeJson(data.included)
    if (data.requirements !== undefined) updateData.Requirements__c = serializeJson(data.requirements)
    if (data.status !== undefined) updateData.Status__c = data.status

    await this.sf.sobject('Activity__c').update(updateData)
    const activity = await this.findById(id)
    if (!activity) {
      throw new Error('Activity update failed')
    }
    return activity
  }

  async delete(id: string): Promise<void> {
    await this.sf.sobject('Activity__c').delete(id)
  }

  private toNumberOrNull(value: number | string | null | undefined): number | null {
    if (value === null || value === undefined || value === '') return null
    const parsed = Number(value)
    return Number.isNaN(parsed) ? null : parsed
  }

  private mapToActivity(record: SalesforceActivityRecordWithId): Activity {
    return {
      id: record.Id,
      name: record.Name ?? '',
      description: record.Description__c ?? '',
      price: Number(record.Price__c ?? 0),
      priceType: record.PriceType__c ?? '',
      duration: record.Duration__c ?? '',
      location: record.Location__c ?? '',
      provider: record.Provider__c ?? '',
      startDate: toDate(record.StartDate__c),
      endDate: toDate(record.EndDate__c),
      minParticipants: this.toNumberOrNull(record.MinParticipants__c),
      maxParticipants: this.toNumberOrNull(record.MaxParticipants__c),
      images: parseJson<string[]>(record.Images__c, []),
      tags: parseJson<string[]>(record.Tags__c, []),
      included: parseJson<string[]>(record.Included__c, []),
      requirements: parseJson<string[] | null>(record.Requirements__c, null),
      status: record.Status__c ?? '',
      createdAt: toDateTime(record.CreatedDate),
      updatedAt: toDateTime(record.LastModifiedDate),
    }
  }
}

type SalesforceActivityRecord = {
  Id?: string | null
  Name?: string | null
  Description__c?: string | null
  Price__c?: number | string | null
  PriceType__c?: string | null
  Duration__c?: string | null
  Location__c?: string | null
  Provider__c?: string | null
  StartDate__c?: string | null
  EndDate__c?: string | null
  MinParticipants__c?: number | string | null
  MaxParticipants__c?: number | string | null
  Images__c?: string | null
  Tags__c?: string | null
  Included__c?: string | null
  Requirements__c?: string | null
  Status__c?: string | null
  CreatedDate?: string | null
  LastModifiedDate?: string | null
}

type SalesforceActivityRecordWithId = SalesforceActivityRecord & { Id: string }

type SalesforceActivityUpdate = {
  Id: string
  Name?: string | null
  Description__c?: string | null
  Price__c?: number | null
  PriceType__c?: string | null
  Duration__c?: string | null
  Location__c?: string | null
  Provider__c?: string | null
  StartDate__c?: Date | string | null
  EndDate__c?: Date | string | null
  MinParticipants__c?: number | null
  MaxParticipants__c?: number | null
  Images__c?: string | null
  Tags__c?: string | null
  Included__c?: string | null
  Requirements__c?: string | null
  Status__c?: string | null
}

const isSalesforceActivityRecordWithId = (record: unknown): record is SalesforceActivityRecordWithId => {
  if (!record || typeof record !== 'object') return false
  const candidate = record as SalesforceActivityRecord
  return typeof candidate.Id === 'string' && candidate.Id.length > 0
}
