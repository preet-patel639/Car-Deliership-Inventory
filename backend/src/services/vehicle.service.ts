import * as vehicleModel from '../db/vehicle.model';
import { ApiError } from '../utils/ApiError';
import { CreateVehicleInput, UpdateVehicleInput } from '../utils/validators/vehicle.validator';

export const createVehicle = async (input: CreateVehicleInput) => {
  return vehicleModel.createVehicle(input);
};

export const listVehicles = async () => {
  return vehicleModel.findAllVehicles();
};

export interface SearchFilters {
  make?: string;
  model?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
}

export const searchVehicles = async (filters: SearchFilters) => {
  return vehicleModel.searchVehicles(filters);
};

const getVehicleOrThrow = (id: string) => {
  const vehicle = vehicleModel.findVehicleById(id);
  if (!vehicle) {
    throw new ApiError(404, `Vehicle with id ${id} not found`);
  }
  return vehicle;
};

export const updateVehicle = async (id: string, input: UpdateVehicleInput) => {
  getVehicleOrThrow(id);
  return vehicleModel.updateVehicle(id, input);
};

export const deleteVehicle = async (id: string) => {
  getVehicleOrThrow(id);
  vehicleModel.deleteVehicle(id);
};

export const purchaseVehicle = async (id: string, quantity: number) => {
  const vehicle = getVehicleOrThrow(id);

  if (vehicle.quantity < quantity) {
    throw new ApiError(400, `Insufficient stock. Only ${vehicle.quantity} unit(s) available`);
  }

  return vehicleModel.setVehicleQuantity(id, vehicle.quantity - quantity);
};

export const restockVehicle = async (id: string, quantity: number) => {
  const vehicle = getVehicleOrThrow(id);
  return vehicleModel.setVehicleQuantity(id, vehicle.quantity + quantity);
};
