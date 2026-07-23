import { v4 as uuidv4 } from 'uuid';
import { db } from './database';

export interface Vehicle {
  id: string;
  make: string;
  model: string;
  category: string;
  price: number;
  quantity: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateVehicleInput {
  make: string;
  model: string;
  category: string;
  price: number;
  quantity: number;
}

export const createVehicle = (input: CreateVehicleInput): Vehicle => {
  const id = uuidv4();
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO vehicles (id, make, model, category, price, quantity, createdAt, updatedAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(id, input.make, input.model, input.category, input.price, input.quantity, now, now);

  return findVehicleById(id) as Vehicle;
};

export const findVehicleById = (id: string): Vehicle | undefined => {
  return db.prepare('SELECT * FROM vehicles WHERE id = ?').get(id) as Vehicle | undefined;
};

export const findAllVehicles = (): Vehicle[] => {
  return db.prepare('SELECT * FROM vehicles ORDER BY createdAt DESC').all() as Vehicle[];
};

export interface SearchFilters {
  make?: string;
  model?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
}

export const searchVehicles = (filters: SearchFilters): Vehicle[] => {
  const clauses: string[] = [];
  const params: (string | number)[] = [];

  if (filters.make) {
    clauses.push('make LIKE ?');
    params.push(`%${filters.make}%`);
  }
  if (filters.model) {
    clauses.push('model LIKE ?');
    params.push(`%${filters.model}%`);
  }
  if (filters.category) {
    clauses.push('category LIKE ?');
    params.push(`%${filters.category}%`);
  }
  if (filters.minPrice !== undefined) {
    clauses.push('price >= ?');
    params.push(filters.minPrice);
  }
  if (filters.maxPrice !== undefined) {
    clauses.push('price <= ?');
    params.push(filters.maxPrice);
  }

  const whereClause = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
  const query = `SELECT * FROM vehicles ${whereClause} ORDER BY createdAt DESC`;

  return db.prepare(query).all(...params) as Vehicle[];
};

export interface UpdateVehicleInput {
  make?: string;
  model?: string;
  category?: string;
  price?: number;
  quantity?: number;
}

export const updateVehicle = (id: string, input: UpdateVehicleInput): Vehicle | undefined => {
  const existing = findVehicleById(id);
  if (!existing) return undefined;

  const merged: Vehicle = { ...existing, ...input, updatedAt: new Date().toISOString() };

  db.prepare(
    `UPDATE vehicles SET make = ?, model = ?, category = ?, price = ?, quantity = ?, updatedAt = ?
     WHERE id = ?`
  ).run(merged.make, merged.model, merged.category, merged.price, merged.quantity, merged.updatedAt, id);

  return findVehicleById(id);
};

export const deleteVehicle = (id: string): boolean => {
  const result = db.prepare('DELETE FROM vehicles WHERE id = ?').run(id);
  return result.changes > 0;
};

export const setVehicleQuantity = (id: string, quantity: number): Vehicle | undefined => {
  db.prepare('UPDATE vehicles SET quantity = ?, updatedAt = ? WHERE id = ?').run(
    quantity,
    new Date().toISOString(),
    id
  );
  return findVehicleById(id);
};
