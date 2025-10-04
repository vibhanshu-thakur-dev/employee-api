import { Router } from 'express';
import employeeRoutes from './employees';
import departmentRoutes from './departments';

const router = Router();

// API v1 routes
router.use('/employees', employeeRoutes);
router.use('/departments', departmentRoutes);

export default router;
