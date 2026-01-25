import type {
    User,
    CreateUserInput,
} from '@/types/domain'
import type { IUserRepository } from '../interfaces'
import { prisma } from '@/lib/prisma'
import type { User as PrismaUser } from '@prisma/client'

export class UserRepositoryPrisma implements IUserRepository {
    async findById(id: string): Promise<User | null> {
        const user = await prisma.user.findUnique({
            where: { id },
        })
        return user ? this.mapToUser(user) : null
    }

    async findByEmail(email: string): Promise<User | null> {
        const user = await prisma.user.findUnique({
            where: { email },
        })
        return user ? this.mapToUser(user) : null
    }

    async create(data: CreateUserInput): Promise<User> {
        const user = await prisma.user.create({
            data: {
                email: data.email,
                passwordHash: data.passwordHash,
                firstName: data.firstName,
                lastName: data.lastName,
                phoneNumber: data.phoneNumber ?? null,
                dateOfBirth: data.dateOfBirth ?? null,
                postalCode: data.postalCode ?? null,
                prefecture: data.prefecture ?? null,
                city: data.city ?? null,
                address: data.address ?? null,
                building: data.building ?? null,
            },
        })
        return this.mapToUser(user)
    }

    async update(id: string, data: Partial<User>): Promise<User> {
        const user = await prisma.user.update({
            where: { id },
            data,
        })
        return this.mapToUser(user)
    }

    async delete(id: string): Promise<void> {
        await prisma.user.delete({
            where: { id },
        })
    }

    private mapToUser(dbUser: PrismaUser): User {
        return {
            id: dbUser.id,
            email: dbUser.email,
            passwordHash: dbUser.passwordHash,
            firstName: dbUser.firstName,
            lastName: dbUser.lastName,
            phoneNumber: dbUser.phoneNumber,
            dateOfBirth: dbUser.dateOfBirth,
            postalCode: dbUser.postalCode,
            prefecture: dbUser.prefecture,
            city: dbUser.city,
            address: dbUser.address,
            building: dbUser.building,
            rank: dbUser.rank,
            createdAt: dbUser.createdAt,
            updatedAt: dbUser.updatedAt,
        }
    }
}
