// Wires URLs to middleware + controller functions.
// Every vehicle route is protected: requireAuth runs first on all of them.
import { Router } from "express";
import { validateBody, validateParams } from "../../middleware/validate";
import { requireAuth } from "../../middleware/requireAuth";
import { createVehicleSchema, vehicleIdParamsSchema } from "./vehicle.schemas";
import * as vehicleController from "./vehicle.controller";
import { asyncHandler } from "../../utils/asyncHandler";

export const vehicleRouter = Router();

vehicleRouter.use(requireAuth);

vehicleRouter.post("/", validateBody(createVehicleSchema), asyncHandler(vehicleController.create));
vehicleRouter.get("/", asyncHandler(vehicleController.listMine));
vehicleRouter.delete("/:id", validateParams(vehicleIdParamsSchema), asyncHandler(vehicleController.remove));
