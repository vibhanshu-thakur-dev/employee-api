import { Router } from 'express';
import { DepartmentController } from '../controllers/DepartmentController';
import { validateBody, validateQuery, validateParams } from '../middleware/validation';
import {
  createDepartmentSchema,
  updateDepartmentSchema,
  departmentParamsSchema,
  departmentQuerySchema,
} from '../schemas/departmentSchemas';

const router = Router();
const departmentController = new DepartmentController();

/**
 * @swagger
 * /api/v1/departments:
 *   post:
 *     summary: Create a new department
 *     tags: [Departments]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - code
 *             properties:
 *               name:
 *                 type: string
 *               code:
 *                 type: string
 *               description:
 *                 type: string
 *               managerId:
 *                 type: string
 *     responses:
 *       201:
 *         description: Department created successfully
 *       400:
 *         description: Validation error
 */
router.post(
  '/',
  validateBody(createDepartmentSchema),
  departmentController.createDepartment
);

/**
 * @swagger
 * /api/v1/departments:
 *   get:
 *     summary: Get all departments
 *     tags: [Departments]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *         description: Items per page
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           default: name
 *         description: Sort fields
 *     responses:
 *       200:
 *         description: Departments retrieved successfully
 */
router.get(
  '/',
  validateQuery(departmentQuerySchema),
  departmentController.getDepartments
);

/**
 * @swagger
 * /api/v1/departments/{id}:
 *   get:
 *     summary: Get department by ID
 *     tags: [Departments]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Department ID
 *     responses:
 *       200:
 *         description: Department retrieved successfully
 *       404:
 *         description: Department not found
 */
router.get(
  '/:id',
  validateParams(departmentParamsSchema),
  departmentController.getDepartmentById
);

/**
 * @swagger
 * /api/v1/departments/{id}:
 *   patch:
 *     summary: Update department (partial)
 *     tags: [Departments]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Department ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               code:
 *                 type: string
 *               description:
 *                 type: string
 *               managerId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Department updated successfully
 *       404:
 *         description: Department not found
 */
router.patch(
  '/:id',
  validateParams(departmentParamsSchema),
  validateBody(updateDepartmentSchema),
  departmentController.updateDepartment
);

/**
 * @swagger
 * /api/v1/departments/{id}:
 *   delete:
 *     summary: Delete department
 *     tags: [Departments]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Department ID
 *     responses:
 *       200:
 *         description: Department deleted successfully
 *       404:
 *         description: Department not found
 *       409:
 *         description: Department has employees
 */
router.delete(
  '/:id',
  validateParams(departmentParamsSchema),
  departmentController.deleteDepartment
);

/**
 * @swagger
 * /api/v1/departments/{id}/manager:
 *   patch:
 *     summary: Update department manager
 *     tags: [Departments]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Department ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               managerId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Department manager updated successfully
 *       404:
 *         description: Department not found
 */
router.patch(
  '/:id/manager',
  validateParams(departmentParamsSchema),
  departmentController.updateDepartmentManager
);

/**
 * @swagger
 * /api/v1/departments/{id}/stats:
 *   get:
 *     summary: Get department statistics
 *     tags: [Departments]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Department ID
 *     responses:
 *       200:
 *         description: Department statistics retrieved successfully
 */
router.get(
  '/:id/stats',
  validateParams(departmentParamsSchema),
  departmentController.getDepartmentStats
);

export default router;
