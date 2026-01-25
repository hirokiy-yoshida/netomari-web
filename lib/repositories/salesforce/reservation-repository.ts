import type { CreateReservationInput, Reservation, UpdateReservationInput } from '@/types/domain'
import type { IReservationRepository } from '../interfaces'
import { getSalesforceClient } from '@/lib/salesforce/client'
import { escapeSoql, parseJson, serializeJson, toDate, toDateTime } from './utils'

export class ReservationRepositorySalesforce implements IReservationRepository {
  private sf = getSalesforceClient()

  private toRecordList(records: unknown): SalesforceReservationRecordWithId[] {
    if (!Array.isArray(records)) return []
    return records.filter(isSalesforceReservationRecordWithId)
  }

  async findMany(userId: string): Promise<Reservation[]> {
    const result = await this.sf.query(
      `SELECT Id, User__c, RentalVehicle__c, StartDate__c, EndDate__c, Days__c, Status__c,
              Subtotal__c, Tax__c, Total__c, Options__c, PaymentMethod__c, PaymentStatus__c,
              CreatedDate, LastModifiedDate
       FROM Reservation__c
       WHERE User__c = '${escapeSoql(userId)}'
       ORDER BY CreatedDate DESC`
    )
    return this.toRecordList(result.records).map((record) => this.mapToReservation(record))
  }

  async findById(id: string): Promise<Reservation | null> {
    const result = await this.sf.query(
      `SELECT Id, User__c, RentalVehicle__c, StartDate__c, EndDate__c, Days__c, Status__c,
              Subtotal__c, Tax__c, Total__c, Options__c, PaymentMethod__c, PaymentStatus__c,
              CreatedDate, LastModifiedDate
       FROM Reservation__c
       WHERE Id = '${escapeSoql(id)}'
       LIMIT 1`
    )
    const records = this.toRecordList(result.records)
    if (records.length === 0) return null
    return this.mapToReservation(records[0])
  }

  async findByRentalVehicleId(rentalVehicleId: string, status?: Reservation['status']): Promise<Reservation[]> {
    const whereStatus = status ? ` AND Status__c = '${escapeSoql(status)}'` : ''
    const result = await this.sf.query(
      `SELECT Id, User__c, RentalVehicle__c, StartDate__c, EndDate__c, Days__c, Status__c,
              Subtotal__c, Tax__c, Total__c, Options__c, PaymentMethod__c, PaymentStatus__c,
              CreatedDate, LastModifiedDate
       FROM Reservation__c
       WHERE RentalVehicle__c = '${escapeSoql(rentalVehicleId)}'${whereStatus}
       ORDER BY CreatedDate DESC`
    )
    return this.toRecordList(result.records).map((record) => this.mapToReservation(record))
  }

  async create(data: CreateReservationInput): Promise<Reservation> {
    const created = await this.sf.sobject('Reservation__c').create({
      User__c: data.userId,
      RentalVehicle__c: data.rentalVehicleId,
      StartDate__c: data.startDate,
      EndDate__c: data.endDate,
      Days__c: data.days,
      Status__c: data.status ?? 'Pending',
      Subtotal__c: data.subtotal,
      Tax__c: data.tax,
      Total__c: data.total,
      Options__c: serializeJson(data.options ?? []),
      PaymentMethod__c: data.paymentMethod ?? null,
    })

    const createdId = typeof created.id === 'string' ? created.id : null
    if (!createdId) {
      throw new Error('Reservation creation failed')
    }
    const reservation = await this.findById(createdId)
    if (!reservation) {
      throw new Error('Reservation creation failed')
    }
    return reservation
  }

  async update(id: string, data: UpdateReservationInput): Promise<Reservation> {
    const updateData: SalesforceReservationUpdate = { Id: id }
    if (data.status !== undefined) updateData.Status__c = data.status
    if (data.paymentStatus !== undefined) updateData.PaymentStatus__c = data.paymentStatus
    if (data.stripePaymentIntentId !== undefined) updateData.StripePaymentIntentId__c = data.stripePaymentIntentId
    if (data.paidAt !== undefined) updateData.PaidAt__c = data.paidAt

    await this.sf.sobject('Reservation__c').update(updateData)
    const reservation = await this.findById(id)
    if (!reservation) {
      throw new Error('Reservation update failed')
    }
    return reservation
  }

  async delete(id: string): Promise<void> {
    await this.sf.sobject('Reservation__c').delete(id)
  }

  private mapToReservation(record: SalesforceReservationRecordWithId): Reservation {
    return {
      id: record.Id,
      userId: record.User__c ?? '',
      rentalVehicleId: record.RentalVehicle__c ?? '',
      startDate: toDate(record.StartDate__c) ?? new Date(),
      endDate: toDate(record.EndDate__c) ?? new Date(),
      days: Number(record.Days__c ?? 0),
      status: record.Status__c ?? 'Pending',
      subtotal: Number(record.Subtotal__c ?? 0),
      tax: Number(record.Tax__c ?? 0),
      total: Number(record.Total__c ?? 0),
      options: parseJson<Reservation['options']>(record.Options__c, []),
      paymentMethod: record.PaymentMethod__c ?? null,
      paymentStatus: record.PaymentStatus__c ?? null,
      createdAt: toDateTime(record.CreatedDate),
      updatedAt: toDateTime(record.LastModifiedDate),
    }
  }
}

type SalesforceReservationRecord = {
  Id?: string | null
  User__c?: string | null
  RentalVehicle__c?: string | null
  StartDate__c?: string | null
  EndDate__c?: string | null
  Days__c?: number | string | null
  Status__c?: Reservation['status'] | null
  Subtotal__c?: number | string | null
  Tax__c?: number | string | null
  Total__c?: number | string | null
  Options__c?: string | null
  PaymentMethod__c?: string | null
  PaymentStatus__c?: string | null
  CreatedDate?: string | null
  LastModifiedDate?: string | null
}

type SalesforceReservationRecordWithId = SalesforceReservationRecord & { Id: string }

type SalesforceReservationUpdate = {
  Id: string
  Status__c?: Reservation['status'] | null
  PaymentStatus__c?: string | null
  StripePaymentIntentId__c?: string | null
  PaidAt__c?: Date | string | null
}

const isSalesforceReservationRecordWithId = (
  record: unknown
): record is SalesforceReservationRecordWithId => {
  if (!record || typeof record !== 'object') return false
  const candidate = record as SalesforceReservationRecord
  return typeof candidate.Id === 'string' && candidate.Id.length > 0
}
