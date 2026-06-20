import { Router } from 'express';
import { authMiddleware } from '../../../middleware/auth.middleware';
import { validate } from '../../../middleware/validate';
import {
  createCarrierSchema,
  updateCarrierSchema,
  createCarrierServiceSchema,
  updateCarrierServiceSchema,
} from './carriers.validation';
import * as CarrierController from './carriers.controller';

const router = Router();

// ── Carrier CRUD ──────────────────────────────────────────────────────────────
router.get('/',    authMiddleware, CarrierController.list);
router.get('/:id', authMiddleware, CarrierController.getById);
router.post('/',   authMiddleware, validate(createCarrierSchema), CarrierController.create);
router.patch('/:id', authMiddleware, validate(updateCarrierSchema), CarrierController.update);
router.delete('/:id', authMiddleware, CarrierController.deactivate);

// ── Carrier Services (nested) ─────────────────────────────────────────────────
router.post(  '/:id/services',              authMiddleware, validate(createCarrierServiceSchema), CarrierController.addService);
router.patch( '/:id/services/:serviceId',   authMiddleware, validate(updateCarrierServiceSchema), CarrierController.updateService);
router.delete('/:id/services/:serviceId',   authMiddleware, CarrierController.deactivateService);

export default router;
