import type { Partner } from '@/types/domain'
import type { IPartnerRepository } from '../interfaces'
import { getSalesforceClient } from '@/lib/salesforce/client'
import { escapeSoql, parseJson, serializeJson, toDateTime } from './utils'

export class PartnerRepositorySalesforce implements IPartnerRepository {
  private sf = getSalesforceClient()

  private toRecordList(records: unknown): SalesforcePartnerRecordWithId[] {
    if (!Array.isArray(records)) return []
    return records.filter(isSalesforcePartnerRecordWithId)
  }

  async findMany(type?: string): Promise<Partner[]> {
    const where = type ? `WHERE Type__c = '${escapeSoql(type)}'` : ''
    const result = await this.sf.query(
      `SELECT Id, Name, Type__c, Description__c, Address__c,
              Latitude__c, Longitude__c, Contact__c, Images__c, Facilities__c,
              Pricing__c, Rating__c, ReviewCount__c, OpeningHours__c,
              CreatedDate, LastModifiedDate
       FROM Partner__c
       ${where}
       ORDER BY Name ASC`
    )
    return this.toRecordList(result.records).map((record) => this.mapToPartner(record))
  }

  async findById(id: string): Promise<Partner | null> {
    const result = await this.sf.query(
      `SELECT Id, Name, Type__c, Description__c, Address__c,
              Latitude__c, Longitude__c, Contact__c, Images__c, Facilities__c,
              Pricing__c, Rating__c, ReviewCount__c, OpeningHours__c,
              CreatedDate, LastModifiedDate
       FROM Partner__c
       WHERE Id = '${escapeSoql(id)}'
       LIMIT 1`
    )
    const records = this.toRecordList(result.records)
    if (records.length === 0) return null
    return this.mapToPartner(records[0])
  }

  async create(data: Omit<Partner, 'id' | 'createdAt' | 'updatedAt'>): Promise<Partner> {
    const created = await this.sf.sobject('Partner__c').create({
      Name: data.name,
      Type__c: data.type,
      Description__c: data.description,
      Address__c: data.address,
      Latitude__c: data.location?.lat,
      Longitude__c: data.location?.lng,
      Contact__c: serializeJson(data.contact ?? {}),
      Images__c: serializeJson(data.images ?? []),
      Facilities__c: serializeJson(data.facilities ?? []),
      Pricing__c: serializeJson(data.pricing ?? {}),
      Rating__c: data.rating,
      ReviewCount__c: data.reviewCount,
      OpeningHours__c: serializeJson(data.openingHours ?? null),
    })
    const createdId = typeof created.id === 'string' ? created.id : null
    if (!createdId) {
      throw new Error('Partner creation failed')
    }
    const partner = await this.findById(createdId)
    if (!partner) {
      throw new Error('Partner creation failed')
    }
    return partner
  }

  async update(id: string, data: Partial<Partner>): Promise<Partner> {
    const updateData: SalesforcePartnerUpdate = { Id: id }
    if (data.name !== undefined) updateData.Name = data.name
    if (data.type !== undefined) updateData.Type__c = data.type
    if (data.description !== undefined) updateData.Description__c = data.description
    if (data.address !== undefined) updateData.Address__c = data.address
    if (data.location !== undefined) {
      updateData.Latitude__c = data.location.lat
      updateData.Longitude__c = data.location.lng
    }
    if (data.contact !== undefined) updateData.Contact__c = serializeJson(data.contact)
    if (data.images !== undefined) updateData.Images__c = serializeJson(data.images)
    if (data.facilities !== undefined) updateData.Facilities__c = serializeJson(data.facilities)
    if (data.pricing !== undefined) updateData.Pricing__c = serializeJson(data.pricing)
    if (data.rating !== undefined) updateData.Rating__c = data.rating
    if (data.reviewCount !== undefined) updateData.ReviewCount__c = data.reviewCount
    if (data.openingHours !== undefined) updateData.OpeningHours__c = serializeJson(data.openingHours)

    await this.sf.sobject('Partner__c').update(updateData)
    const partner = await this.findById(id)
    if (!partner) {
      throw new Error('Partner update failed')
    }
    return partner
  }

  async delete(id: string): Promise<void> {
    await this.sf.sobject('Partner__c').delete(id)
  }

  private mapToPartner(record: SalesforcePartnerRecordWithId): Partner {
    return {
      id: record.Id,
      name: record.Name ?? '',
      type: (record.Type__c ?? 'Other') as Partner['type'],
      description: record.Description__c ?? '',
      address: record.Address__c ?? '',
      location: {
        lat: Number(record.Latitude__c ?? 0),
        lng: Number(record.Longitude__c ?? 0),
      },
      contact: parseJson(record.Contact__c, {}),
      images: parseJson<string[]>(record.Images__c, []),
      facilities: parseJson<string[]>(record.Facilities__c, []),
      pricing: parseJson(record.Pricing__c, {}),
      rating: Number(record.Rating__c ?? 0),
      reviewCount: Number(record.ReviewCount__c ?? 0),
      openingHours: parseJson(record.OpeningHours__c, null),
      createdAt: toDateTime(record.CreatedDate),
      updatedAt: toDateTime(record.LastModifiedDate),
    }
  }
}

type SalesforcePartnerRecord = {
  Id?: string | null
  Name?: string | null
  Type__c?: Partner['type'] | null
  Description__c?: string | null
  Address__c?: string | null
  Latitude__c?: number | string | null
  Longitude__c?: number | string | null
  Contact__c?: string | null
  Images__c?: string | null
  Facilities__c?: string | null
  Pricing__c?: string | null
  Rating__c?: number | string | null
  ReviewCount__c?: number | string | null
  OpeningHours__c?: string | null
  CreatedDate?: string | null
  LastModifiedDate?: string | null
}

type SalesforcePartnerRecordWithId = SalesforcePartnerRecord & { Id: string }

type SalesforcePartnerUpdate = {
  Id: string
  Name?: string | null
  Type__c?: Partner['type'] | null
  Description__c?: string | null
  Address__c?: string | null
  Latitude__c?: number | null
  Longitude__c?: number | null
  Contact__c?: string | null
  Images__c?: string | null
  Facilities__c?: string | null
  Pricing__c?: string | null
  Rating__c?: number | null
  ReviewCount__c?: number | null
  OpeningHours__c?: string | null
}

const isSalesforcePartnerRecordWithId = (record: unknown): record is SalesforcePartnerRecordWithId => {
  if (!record || typeof record !== 'object') return false
  const candidate = record as SalesforcePartnerRecord
  return typeof candidate.Id === 'string' && candidate.Id.length > 0
}
