import { prisma } from "@/lib/prisma"

export async function getRentals() {
  return prisma.rentalVehicle.findMany({
    orderBy: { pricePerDay: "asc" },
  })
}

export async function getRentalById(id: string) {
  return prisma.rentalVehicle.findUnique({ where: { id } })
}
