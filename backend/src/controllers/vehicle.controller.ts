import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiError } from '../utils/ApiError';
import * as vehicleService from '../services/vehicle.service';

export const createVehicle = asyncHandler(async (req: Request, res: Response) => {
  const vehicle = await vehicleService.createVehicle(req.body);
  res.status(201).json(vehicle);
});

export const listVehicles = asyncHandler(async (_req: Request, res: Response) => {
  const vehicles = await vehicleService.listVehicles();
  res.status(200).json(vehicles);
});

export const searchVehicles = asyncHandler(async (req: Request, res: Response) => {
  const { make, model, category, minPrice, maxPrice } = req.query;

  const vehicles = await vehicleService.searchVehicles({
    make: typeof make === 'string' ? make : undefined,
    model: typeof model === 'string' ? model : undefined,
    category: typeof category === 'string' ? category : undefined,
    minPrice: minPrice !== undefined ? Number(minPrice) : undefined,
    maxPrice: maxPrice !== undefined ? Number(maxPrice) : undefined
  });

  res.status(200).json(vehicles);
});

export const updateVehicle = asyncHandler(async (req: Request, res: Response) => {
  const vehicle = await vehicleService.updateVehicle(req.params.id, req.body);
  res.status(200).json(vehicle);
});

export const deleteVehicle = asyncHandler(async (req: Request, res: Response) => {
  await vehicleService.deleteVehicle(req.params.id);
  res.status(204).send();
});

export const purchaseVehicle = asyncHandler(async (req: Request, res: Response) => {
  const quantity = req.body.quantity ?? 1;
  if (typeof quantity !== 'number' || quantity <= 0) {
    throw new ApiError(400, 'Quantity must be a positive number');
  }
  const vehicle = await vehicleService.purchaseVehicle(req.params.id, quantity);
  res.status(200).json(vehicle);
});

export const restockVehicle = asyncHandler(async (req: Request, res: Response) => {
  const { quantity } = req.body;
  const vehicle = await vehicleService.restockVehicle(req.params.id, quantity);
  res.status(200).json(vehicle);
});
