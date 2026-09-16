// Zod schemas for vehicle requests. Types are derived from the schemas.
import { z } from "zod";

// Turns "ab-12 cd" into "AB12CD" so formatting differences do not create
// accidental duplicates. Applied before validation AND before storing.
export function normalizePlate(raw: string): string {
  return raw.toUpperCase().replace(/[\s-]/g, "");
}

export const createVehicleSchema = z.object({
  plate: z
    .string()
    .transform(normalizePlate)
    // Kept simple for the MVP: letters and digits only, sensible length.
    .pipe(
      z
        .string()
        .min(2, "Plate must be at least 2 characters")
        .max(12, "Plate must be at most 12 characters")
        .regex(/^[A-Z0-9]+$/, "Plate may only contain letters and digits"),
    ),
});

export const vehicleIdParamsSchema = z.object({
  id: z.uuid("Invalid vehicle id"),
});

export type CreateVehicleInput = z.infer<typeof createVehicleSchema>;
