import type { RentalVehicle } from '@/types/domain'
import type { IRentalVehicleRepository } from '../interfaces'
import { prisma } from '@/lib/prisma'
import { Prisma, type RentalVehicle as PrismaRentalVehicle } from '@prisma/client'
import { randomUUID } from 'crypto'

export class RentalVehicleRepositoryPrisma implements IRentalVehicleRepository {
  async findMany(status?: string): Promise<RentalVehicle[]> {
    const rentals = await prisma.rentalVehicle.findMany({
      where: status ? { status: status as RentalVehicle['status'] } : undefined,
      orderBy: { pricePerDay: 'asc' },
    })
    return rentals.map((rental) => this.mapToRentalVehicle(rental))
  }

  async findById(id: string): Promise<RentalVehicle | null> {
    const rental = await prisma.rentalVehicle.findUnique({ where: { id } })
    return rental ? this.mapToRentalVehicle(rental) : null
  }

  async create(data: Omit<RentalVehicle, 'id' | 'createdAt' | 'updatedAt'>): Promise<RentalVehicle> {
    const rental = await prisma.rentalVehicle.create({
      data: {
        id: randomUUID(),
        vehicle: data.vehicle as Prisma.InputJsonValue,
        location: data.location,
        pricePerDay: data.pricePerDay,
        availableDates: data.availableDates as Prisma.InputJsonValue,
        unavailableDates: data.unavailableDates as Prisma.InputJsonValue,
        maintenanceDates:
          data.maintenanceDates === null
            ? Prisma.DbNull
            : (data.maintenanceDates as Prisma.InputJsonValue),
        status: data.status,
        options: data.options as Prisma.InputJsonValue,
      },
    })
    return this.mapToRentalVehicle(rental)
  }

  async update(id: string, data: Partial<RentalVehicle>): Promise<RentalVehicle> {
    const rental = await prisma.rentalVehicle.update({
      where: { id },
      data: {
        vehicle: data.vehicle as Prisma.InputJsonValue,
        location: data.location,
        pricePerDay: data.pricePerDay,
        availableDates: data.availableDates as Prisma.InputJsonValue,
        unavailableDates: data.unavailableDates as Prisma.InputJsonValue,
        maintenanceDates:
          data.maintenanceDates === undefined
            ? undefined
            : data.maintenanceDates === null
              ? Prisma.DbNull
              : (data.maintenanceDates as Prisma.InputJsonValue),
        status: data.status as RentalVehicle['status'],
        options: data.options as Prisma.InputJsonValue,
      },
    })
    return this.mapToRentalVehicle(rental)
  }

  async addUnavailableDates(id: string, dates: string[]): Promise<void> {
    const rental = await prisma.rentalVehicle.findUnique({ where: { id } })
    if (!rental) return
    const existing = Array.isArray(rental.unavailableDates) ? rental.unavailableDates : []
    const nextUnavailable = Array.from(new Set([...existing, ...dates]))
    await prisma.rentalVehicle.update({
      where: { id },
      data: { unavailableDates: nextUnavailable },
    })
  }

  private toStringArray(value: Prisma.JsonValue | null): string[] {
    if (!Array.isArray(value)) return []
    return value.filter((item): item is string => typeof item === 'string')
  }

  private mapToRentalVehicle(dbRental: PrismaRentalVehicle): RentalVehicle {
    return {
      id: dbRental.id,
      vehicle: (dbRental.vehicle ?? {}) as RentalVehicle['vehicle'],
      location: dbRental.location,
      pricePerDay: dbRental.pricePerDay,
      availableDates: this.toStringArray(dbRental.availableDates),
      unavailableDates: this.toStringArray(dbRental.unavailableDates),
      maintenanceDates: Array.isArray(dbRental.maintenanceDates)
        ? this.toStringArray(dbRental.maintenanceDates)
        : null,
      status: dbRental.status,
      options: (dbRental.options ?? {}) as RentalVehicle['options'],
      createdAt: dbRental.createdAt,
      updatedAt: dbRental.updatedAt,
    }
  }
}
