import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient
}

const prismaFromGlobal = globalForPrisma.prisma
const hasStoryModel =
  prismaFromGlobal && typeof (prismaFromGlobal as { story?: unknown }).story !== 'undefined'

export const prisma =
  prismaFromGlobal && hasStoryModel
    ? prismaFromGlobal
    : new PrismaClient({
        log: ['error'],
      })

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}
