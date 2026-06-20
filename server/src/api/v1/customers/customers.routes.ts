import { Router } from 'express';
import { authMiddleware } from '../../../middleware/auth.middleware';
import { validate } from '../../../middleware/validate';
import { createCustomerSchema, updateCustomerSchema } from './customers.validation';
import * as CustomerController from './customers.controller';
import * as CarrierController from '../carriers/carriers.controller';
import { assignCarrierSchema, updateCarrierLinkSchema } from '../carriers/carriers.validation';

const router = Router();

// ── Customer CRUD ─────────────────────────────────────────────────────────────
router.get('/',    authMiddleware, CustomerController.list);
router.get('/:id', authMiddleware, CustomerController.getById);
router.post('/',   authMiddleware, validate(createCustomerSchema), CustomerController.create);
router.patch('/:id', authMiddleware, validate(updateCustomerSchema), CustomerController.update);
router.delete('/:id', authMiddleware, CustomerController.deactivate);

// ── Customer Setup ────────────────────────────────────────────────────────────
router.post('/:id/activate', authMiddleware, CustomerController.activate);

// ── Customer-Carrier Links ────────────────────────────────────────────────────
router.get(   '/:id/carriers',            authMiddleware, CarrierController.getCustomerCarriers);
router.post(  '/:id/carriers',            authMiddleware, validate(assignCarrierSchema), CarrierController.assignCarrier);
router.patch( '/:id/carriers/:carrierId', authMiddleware, validate(updateCarrierLinkSchema), CarrierController.updateCarrierLink);
router.delete('/:id/carriers/:carrierId', authMiddleware, CarrierController.removeCarrierAssignment);

export default router;
