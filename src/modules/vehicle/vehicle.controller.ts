// HTTP layer for vehicles. Thin: pulls the user ID from req.user (set by
// requireAuth), calls the service, sends the response.
import type { Request, Response } from "express";
import * as vehicleService from "./vehicle.service";
import type { CreateVehicleInput } from "./vehicle.schemas";
import { AppError } from "../../utils/AppError";

// requireAuth always runs before these handlers, so req.user is set.
// This helper keeps TypeScript happy without a cast at every call site.
function currentUserId(req: Request): string {
  if (!req.user) {
    throw new AppError(401, "Not authenticated");
  }
  return req.user.id;
}

export async function create(req: Request, res: Response): Promise<void> {
  // Safe to cast: validateBody(createVehicleSchema) already ran on this route.
  const input = req.body as CreateVehicleInput;
  const vehicle = await vehicleService.createVehicle(currentUserId(req), input);

  res.status(201).json({ vehicle });
}

export async function listMine(req: Request, res: Response): Promise<void> {
  const vehicles = await vehicleService.listMyVehicles(currentUserId(req));

  res.status(200).json({ vehicles });
}

export async function remove(req: Request, res: Response): Promise<void> {
  // validateParams(vehicleIdParamsSchema) already confirmed this is a UUID.
  const vehicleId = req.params["id"] as string;
  await vehicleService.deleteMyVehicle(currentUserId(req), vehicleId);

  res.status(204).send();
}
