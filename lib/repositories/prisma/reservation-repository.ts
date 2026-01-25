import type {
    Reservation,
    CreateReservationInput,
    UpdateReservationInput,
} from '@/types/domain'
import type { IReservationRepository } from '../interfaces'
import { prisma } from '@/lib/prisma'
import { Prisma, type Reservation as PrismaReservation } from '@prisma/client'

export class ReservationRepositoryPrisma implements IReservationRepository {
    async findMany(userId: string): Promise<Reservation[]> {
        const reservations = await prisma.reservation.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
        })

        return reservations.map((reservation) => this.mapToReservation(reservation))
    }

    async findById(id: string): Promise<Reservation | null> {
        const reservation = await prisma.reservation.findUnique({
            where: { id },
        })
        return reservation ? this.mapToReservation(reservation) : null
    }

    async findByRentalVehicleId(rentalVehicleId: string, status?: Reservation['status']): Promise<Reservation[]> {
        const reservations = await prisma.reservation.findMany({
            where: {
                rentalVehicleId,
                ...(status ? { status } : {}),
            },
            orderBy: { createdAt: 'desc' },
        })
        return reservations.map((reservation) => this.mapToReservation(reservation))
    }

    async create(data: CreateReservationInput): Promise<Reservation> {
        const status = data.status ?? 'Pending'

        const reservation = await prisma.reservation.create({
            data: {
                userId: data.userId,
                rentalVehicleId: data.rentalVehicleId,
                startDate: data.startDate,
                endDate: data.endDate,
                days: data.days,
                subtotal: data.subtotal,
                tax: data.tax,
                total: data.total,
                options: (data.options ?? {}) as Prisma.InputJsonValue,
                paymentMethod: data.paymentMethod ?? null,
                paymentStatus: 'pending',
                status,
            },
        })

        return this.mapToReservation(reservation)
    }

    async update(id: string, data: UpdateReservationInput): Promise<Reservation> {
        const updateData: Prisma.ReservationUpdateInput = {}

        if (data.status !== undefined) updateData.status = data.status
        if (data.paymentStatus !== undefined) updateData.paymentStatus = data.paymentStatus
        if (data.stripePaymentIntentId !== undefined) {
            // Note: stripePaymentIntentId は現在のスキーマに未定義だが、将来追加する可能性を考慮
            // updateData.stripePaymentIntentId = data.stripePaymentIntentId
        }
        if (data.paidAt !== undefined) {
            // Note: paidAt も同様
            // updateData.paidAt = data.paidAt
        }

        const reservation = await prisma.reservation.update({
            where: { id },
            data: updateData,
        })

        return this.mapToReservation(reservation)
    }

    async delete(id: string): Promise<void> {
        await prisma.reservation.delete({
            where: { id },
        })
    }

    private mapToReservation(dbReservation: PrismaReservation): Reservation {
        return {
            id: dbReservation.id,
            userId: dbReservation.userId,
            rentalVehicleId: dbReservation.rentalVehicleId,
            startDate: dbReservation.startDate,
            endDate: dbReservation.endDate,
            days: dbReservation.days,
            status: dbReservation.status,
            subtotal: dbReservation.subtotal,
            tax: dbReservation.tax,
            total: dbReservation.total,
            options: dbReservation.options,
            paymentMethod: dbReservation.paymentMethod,
            paymentStatus: dbReservation.paymentStatus,
            createdAt: dbReservation.createdAt,
            updatedAt: dbReservation.updatedAt,
        }
    }
}
