import { api } from './api';
import { SearchFilters, Vehicle, VehicleFormInput } from '../types';

export const fetchVehicles = async (): Promise<Vehicle[]> => {
  const res = await api.get<Vehicle[]>('/vehicles');
  return res.data;
};

export const searchVehiclesRequest = async (filters: SearchFilters): Promise<Vehicle[]> => {
  const params = Object.fromEntries(
    Object.entries(filters).filter(([, value]) => value !== undefined && value !== '')
  );
  const res = await api.get<Vehicle[]>('/vehicles/search', { params });
  return res.data;
};

export const createVehicleRequest = async (input: VehicleFormInput): Promise<Vehicle> => {
  const res = await api.post<Vehicle>('/vehicles', input);
  return res.data;
};

export const updateVehicleRequest = async (
  id: string,
  input: Partial<VehicleFormInput>
): Promise<Vehicle> => {
  const res = await api.put<Vehicle>(`/vehicles/${id}`, input);
  return res.data;
};

export const deleteVehicleRequest = async (id: string): Promise<void> => {
  await api.delete(`/vehicles/${id}`);
};

export const purchaseVehicleRequest = async (id: string, quantity = 1): Promise<Vehicle> => {
  const res = await api.post<Vehicle>(`/vehicles/${id}/purchase`, { quantity });
  return res.data;
};

export const restockVehicleRequest = async (id: string, quantity: number): Promise<Vehicle> => {
  const res = await api.post<Vehicle>(`/vehicles/${id}/restock`, { quantity });
  return res.data;
};
