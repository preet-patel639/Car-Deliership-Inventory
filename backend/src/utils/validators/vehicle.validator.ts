import { z } from 'zod';

export const createVehicleSchema = z.object({
  body: z.object({
    make: z.string().min(1, 'Make is required'),
    model: z.string().min(1, 'Model is required'),
    category: z.string().min(1, 'Category is required'),
    price: z.number().positive('Price must be a positive number'),
    quantity: z.number().int().min(0, 'Quantity cannot be negative')
  })
});

export const updateVehicleSchema = z.object({
  body: z.object({
    make: z.string().min(1).optional(),
    model: z.string().min(1).optional(),
    category: z.string().min(1).optional(),
    price: z.number().positive().optional(),
    quantity: z.number().int().min(0).optional()
  })
});

export const quantityChangeSchema = z.object({
  body: z.object({
    quantity: z.number().int().positive('Quantity must be a positive integer')
  })
});

export type CreateVehicleInput = z.infer<typeof createVehicleSchema>['body'];
export type UpdateVehicleInput = z.infer<typeof updateVehicleSchema>['body'];
