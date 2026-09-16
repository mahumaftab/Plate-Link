// Business logic for vehicles. Knows about the database, nothing about HTTP.
// Every function takes ownerId from the caller (the controller gets it from
// req.user), never from the request body.
import { Prisma } from "../../generated/prisma/client";
import { prisma } from "../../lib/prisma";
import { AppError } from "../../utils/AppError";
import type { CreateVehicleInput } from "./vehicle.schemas";

// What we send back to the client.
export interface PublicVehicle {
  id: string;
  plate: string;
  createdAt: Date;
}

// Only these columns are ever returned (no ownerId, no relations).
const publicVehicleSelect = { id: true, plate: true, createdAt: true } as const;

export async function createVehicle(ownerId: string, input: CreateVehicleInput): Promise<PublicVehicle> {
  try {
    return await prisma.vehicle.create({
      data: { plate: input.plate, ownerId },
      select: publicVehicleSelect,
    });
  } catch (err) {
    // P2002 = unique constraint violation -> this plate is already registered
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      throw new AppError(409, "This plate is already registered");
    }
    throw err;
  }
}

export async function listMyVehicles(ownerId: string): Promise<PublicVehicle[]> {
  return prisma.vehicle.findMany({
    where: { ownerId },
    select: publicVehicleSelect,
    orderBy: { createdAt: "desc" },
  });
}

export async function deleteMyVehicle(ownerId: string, vehicleId: string): Promise<void> {
  // The ownerId in the WHERE clause is the ownership check: a vehicle that
  // exists but belongs to someone else simply does not match, so it is
  // never deleted. deleteMany lets us check the row count instead of
  // catching a "not found" error.
  const result = await prisma.vehicle.deleteMany({
    where: { id: vehicleId, ownerId },
  });

  if (result.count === 0) {
    // Same response whether the vehicle does not exist or is not theirs,
    // so users cannot probe for other people's vehicle IDs.
    throw new AppError(404, "Vehicle not found");
  }
}
