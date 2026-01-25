import type { RentalVehicle } from '@/types/domain'
import type { IRentalVehicleRepository } from '../interfaces'
import { getSalesforceClient } from '@/lib/salesforce/client'
import { escapeSoql, parseJson, serializeJson, toDateTime } from './utils'

export class RentalVehicleRepositorySalesforce implements IRentalVehicleRepository {
  private sf = getSalesforceClient()

  private toRecordList(records: unknown): SalesforceRentalVehicleRecordWithId[] {
    if (!Array.isArray(records)) return []
    return records.filter(isRentalVehicleRecordWithId)
  }

  async findMany(status?: string): Promise<RentalVehicle[]> {
    const where = status ? `WHERE Status__c = '${escapeSoql(status)}'` : ''
    const result = await this.sf.query(
      `SELECT Id, Name, VehicleInfo__c, Location__c, PricePerDay__c,
              AvailableDates__c, UnavailableDates__c, MaintenanceDates__c, Status__c, Options__c,
              CreatedDate, LastModifiedDate
       FROM RentalVehicle__c
       ${where}
       ORDER BY PricePerDay__c ASC`
    )
    return this.toRecordList(result.records).map((record) => this.mapToRentalVehicle(record))
  }

  async findById(id: string): Promise<RentalVehicle | null> {
    const result = await this.sf.query(
      `SELECT Id, Name, VehicleInfo__c, Location__c, PricePerDay__c,
              AvailableDates__c, UnavailableDates__c, MaintenanceDates__c, Status__c, Options__c,
              CreatedDate, LastModifiedDate
       FROM RentalVehicle__c
       WHERE Id = '${escapeSoql(id)}'
       LIMIT 1`
    )
    const records = this.toRecordList(result.records)
    if (records.length === 0) return null
    return this.mapToRentalVehicle(records[0])
  }

  async create(data: Omit<RentalVehicle, 'id' | 'createdAt' | 'updatedAt'>): Promise<RentalVehicle> {
    const created = await this.sf.sobject('RentalVehicle__c').create({
      VehicleInfo__c: serializeJson(data.vehicle ?? {}),
      Location__c: data.location,
      PricePerDay__c: data.pricePerDay,
      AvailableDates__c: serializeJson(data.availableDates ?? []),
      UnavailableDates__c: serializeJson(data.unavailableDates ?? []),
      MaintenanceDates__c: serializeJson(data.maintenanceDates ?? []),
      Status__c: data.status,
      Options__c: serializeJson(data.options ?? {}),
    })
    const createdId = typeof created.id === 'string' ? created.id : null
    if (!createdId) {
      throw new Error('RentalVehicle creation failed')
    }
    const rental = await this.findById(createdId)
    if (!rental) {
      throw new Error('RentalVehicle creation failed')
    }
    return rental
  }

  async update(id: string, data: Partial<RentalVehicle>): Promise<RentalVehicle> {
    const updateData: SalesforceRentalVehicleUpdate = { Id: id }
    if (data.vehicle !== undefined) updateData.VehicleInfo__c = serializeJson(data.vehicle)
    if (data.location !== undefined) updateData.Location__c = data.location
    if (data.pricePerDay !== undefined) updateData.PricePerDay__c = data.pricePerDay
    if (data.availableDates !== undefined) updateData.AvailableDates__c = serializeJson(data.availableDates)
    if (data.unavailableDates !== undefined) updateData.UnavailableDates__c = serializeJson(data.unavailableDates)
    if (data.maintenanceDates !== undefined) updateData.MaintenanceDates__c = serializeJson(data.maintenanceDates)
    if (data.status !== undefined) updateData.Status__c = data.status
    if (data.options !== undefined) updateData.Options__c = serializeJson(data.options)

    await this.sf.sobject('RentalVehicle__c').update(updateData)
    const rental = await this.findById(id)
    if (!rental) {
      throw new Error('RentalVehicle update failed')
    }
    return rental
  }

  async addUnavailableDates(id: string, dates: string[]): Promise<void> {
    const rental = await this.findById(id)
    if (!rental) return
    const nextUnavailable = Array.from(new Set([...rental.unavailableDates, ...dates]))
    await this.sf.sobject('RentalVehicle__c').update({
      Id: id,
      UnavailableDates__c: serializeJson(nextUnavailable),
    })
  }

  private mapToRentalVehicle(record: SalesforceRentalVehicleRecordWithId): RentalVehicle {
    const status = (record.Status__c ?? 'Available') as RentalVehicle['status']
    return {
      id: record.Id,
      vehicle: parseJson(record.VehicleInfo__c, {}),
      location: record.Location__c ?? '',
      pricePerDay: Number(record.PricePerDay__c ?? 0),
      availableDates: parseJson<string[]>(record.AvailableDates__c, []),
      unavailableDates: parseJson<string[]>(record.UnavailableDates__c, []),
      maintenanceDates: parseJson<string[]>(record.MaintenanceDates__c, []),
      status,
      options: parseJson(record.Options__c, {}),
      createdAt: toDateTime(record.CreatedDate),
      updatedAt: toDateTime(record.LastModifiedDate),
    }
  }
}

type SalesforceRentalVehicleRecord = {
  Id?: string | null
  VehicleInfo__c?: string | null
  Location__c?: string | null
  PricePerDay__c?: number | string | null
  AvailableDates__c?: string | null
  UnavailableDates__c?: string | null
  MaintenanceDates__c?: string | null
  Status__c?: string | null
  Options__c?: string | null
  CreatedDate?: string | null
  LastModifiedDate?: string | null
}

type SalesforceRentalVehicleRecordWithId = SalesforceRentalVehicleRecord & {
  Id: string
}

const isRentalVehicleRecordWithId = (record: unknown): record is SalesforceRentalVehicleRecordWithId => {
  if (!record || typeof record !== 'object') return false
  const candidate = record as SalesforceRentalVehicleRecord
  return typeof candidate.Id === 'string' && candidate.Id.length > 0
}

type SalesforceRentalVehicleUpdate = {
  Id: string
  VehicleInfo__c?: string | null
  Location__c?: string | null
  PricePerDay__c?: number | null
  AvailableDates__c?: string | null
  UnavailableDates__c?: string | null
  MaintenanceDates__c?: string | null
  Status__c?: string | null
  Options__c?: string | null
}
