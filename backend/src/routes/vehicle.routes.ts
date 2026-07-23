import { Router } from 'express';
import * as vehicleController from '../controllers/vehicle.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { validateRequest } from '../middleware/validateRequest';
import {
  createVehicleSchema,
  updateVehicleSchema,
  quantityChangeSchema
} from '../utils/validators/vehicle.validator';

const router = Router();

// All vehicle routes require authentication
router.use(authenticate);

// IMPORTANT: /search must be declared before /:id so it isn't
// swallowed by the dynamic :id route.
router.get('/search', vehicleController.searchVehicles);

router.get('/', vehicleController.listVehicles);
router.post('/', validateRequest(createVehicleSchema), vehicleController.createVehicle);
router.put('/:id', validateRequest(updateVehicleSchema), vehicleController.updateVehicle);
router.delete('/:id', authorize('ADMIN'), vehicleController.deleteVehicle);

router.post('/:id/purchase', vehicleController.purchaseVehicle);
router.post(
  '/:id/restock',
  authorize('ADMIN'),
  validateRequest(quantityChangeSchema),
  vehicleController.restockVehicle
);

export default router;
