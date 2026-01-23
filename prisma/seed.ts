import { PrismaClient } from '@prisma/client'
import { mockActivities } from '@/lib/mock-data'

const prisma = new PrismaClient()

const toDateOrNull = (value?: string) => {
  if (!value) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

async function main() {
  const activityTasks = mockActivities.map((activity) => {
    return prisma.activity.upsert({
      where: { id: activity.id },
      update: {
        name: activity.name,
        description: activity.description,
        price: activity.price,
        priceType: activity.priceType,
        duration: activity.duration,
        location: activity.location,
        provider: activity.provider,
        startDate: toDateOrNull(activity.startDate),
        endDate: toDateOrNull(activity.endDate),
        minParticipants: activity.minParticipants ?? null,
        maxParticipants: activity.maxParticipants ?? null,
        images: activity.images,
        tags: activity.tags,
        included: activity.included,
        requirements: activity.requirements ?? null,
        status: activity.status,
      },
      create: {
        id: activity.id,
        name: activity.name,
        description: activity.description,
        price: activity.price,
        priceType: activity.priceType,
        duration: activity.duration,
        location: activity.location,
        provider: activity.provider,
        startDate: toDateOrNull(activity.startDate),
        endDate: toDateOrNull(activity.endDate),
        minParticipants: activity.minParticipants ?? null,
        maxParticipants: activity.maxParticipants ?? null,
        images: activity.images,
        tags: activity.tags,
        included: activity.included,
        requirements: activity.requirements ?? null,
        status: activity.status,
      },
    })
  })

  await Promise.all(activityTasks)
}

main()
  .catch((error) => {
    console.error('Seed failed:', error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
