import { Router } from 'express';
import authRouter      from './api/v1/auth/auth.routes';
import customersRouter from './api/v1/customers/customers.routes';
import carriersRouter  from './api/v1/carriers/carriers.routes';
import mappingRoutes from './api/v1/invoice-mapping/mapping.routes'
// Add feature routers here as they are built — one line each.
// import invoicesRouter  from './api/v1/invoices/invoices.routes';
// import dashboardRouter from './api/v1/dashboard/dashboard.routes';

const router = Router();

router.use('/api/v1/auth',      authRouter);
router.use('/api/v1/customers', customersRouter);
router.use('/api/v1/carriers',  carriersRouter);
// router.use('/api/v1/invoices',  invoicesRouter);
// router.use('/api/v1/dashboard', dashboardRouter);
router.use("/api/v1/invoice-mapping",mappingRoutes)
export default router;
