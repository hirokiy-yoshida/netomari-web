import type {
    Session,
    CreateSessionInput,
} from '@/types/domain'
import type { ISessionRepository } from '../interfaces'
import { prisma } from '@/lib/prisma'
import type { Session as PrismaSession } from '@prisma/client'

export class SessionRepositoryPrisma implements ISessionRepository {
    async findById(id: string): Promise<Session | null> {
        const session = await prisma.session.findUnique({
            where: { id },
        })
        return session ? this.mapToSession(session) : null
    }

    async create(data: CreateSessionInput): Promise<Session> {
        const session = await prisma.session.create({
            data: {
                userId: data.userId,
                expiresAt: data.expiresAt,
            },
        })
        return this.mapToSession(session)
    }

    async delete(id: string): Promise<void> {
        await prisma.session.delete({
            where: { id },
        })
    }

    async deleteExpired(): Promise<void> {
        await prisma.session.deleteMany({
            where: {
                expiresAt: {
                    lt: new Date(),
                },
            },
        })
    }

    private mapToSession(dbSession: PrismaSession): Session {
        return {
            id: dbSession.id,
            userId: dbSession.userId,
            createdAt: dbSession.createdAt,
            expiresAt: dbSession.expiresAt,
        }
    }
}
