import { Router } from 'express';
import { EmployeeController } from '../controllers/EmployeeController';
import { validateBody, validateQuery, validateParams } from '../middleware/validation';
import {
  createEmployeeSchema,
  updateEmployeeSchema,
  employeeQuerySchema,
  employeeParamsSchema,
  bulkCreateEmployeeSchema,
} from '../schemas/employeeSchemas';

const router = Router();
const employeeController = new EmployeeController();

/**
 * @swagger
 * /api/v1/employees:
 *   post:
 *     summary: Create a new employee
 *     tags: [Employees]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - firstName
 *               - lastName
 *               - email
 *               - jobTitle
 *               - departmentId
 *               - salary
 *               - address
 *             properties:
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               phone:
 *                 type: string
 *               jobTitle:
 *                 type: string
 *               departmentId:
 *                 type: string
 *               managerId:
 *                 type: string
 *               salary:
 *                 type: number
 *               skills:
 *                 type: array
 *                 items:
 *                   type: string
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *               address:
 *                 type: object
 *                 required:
 *                   - line1
 *                   - city
 *                   - postcode
 *                   - country
 *                 properties:
 *                   line1:
 *                     type: string
 *                   line2:
 *                     type: string
 *                   city:
 *                     type: string
 *                   state:
 *                     type: string
 *                   postcode:
 *                     type: string
 *                   country:
 *                     type: string
 *     responses:
 *       201:
 *         description: Employee created successfully
 *       400:
 *         description: Validation error
 */
router.post(
  '/',
  validateBody(createEmployeeSchema),
  employeeController.createEmployee
);

/**
 * @swagger
 * /api/v1/employees:
 *   get:
 *     summary: Get employees with filtering and pagination
 *     tags: [Employees]
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Text search across employee fields
 *       - in: query
 *         name: departmentId
 *         schema:
 *           type: string
 *         description: Filter by department ID
 *       - in: query
 *         name: managerId
 *         schema:
 *           type: string
 *         description: Filter by manager ID
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [active, on_leave, terminated]
 *         description: Filter by status
 *       - in: query
 *         name: minSalary
 *         schema:
 *           type: number
 *         description: Minimum salary filter
 *       - in: query
 *         name: maxSalary
 *         schema:
 *           type: number
 *         description: Maximum salary filter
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
 *           default: -createdAt
 *         description: Sort fields
 *     responses:
 *       200:
 *         description: Employees retrieved successfully
 */
router.get(
  '/',
  validateQuery(employeeQuerySchema),
  employeeController.getEmployees
);

/**
 * @swagger
 * /api/v1/employees/stats:
 *   get:
 *     summary: Get employee statistics
 *     tags: [Employees]
 *     responses:
 *       200:
 *         description: Statistics retrieved successfully
 */
router.get(
  '/stats',
  employeeController.getEmployeeStats
);

/**
 * @swagger
 * /api/v1/employees/export.csv:
 *   get:
 *     summary: Export employees to CSV
 *     tags: [Employees]
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search term
 *       - in: query
 *         name: departmentId
 *         schema:
 *           type: string
 *         description: Filter by department ID
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [active, on_leave, terminated]
 *         description: Filter by status
 *     responses:
 *       200:
 *         description: CSV file
 *         content:
 *           text/csv:
 *             schema:
 *               type: string
 */
router.get(
  '/export.csv',
  employeeController.exportEmployeesCSV
);

/**
 * @swagger
 * /api/v1/employees/{id}:
 *   get:
 *     summary: Get employee by ID
 *     tags: [Employees]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Employee ID
 *     responses:
 *       200:
 *         description: Employee retrieved successfully
 *       404:
 *         description: Employee not found
 */
router.get(
  '/:id',
  validateParams(employeeParamsSchema),
  employeeController.getEmployeeById
);

/**
 * @swagger
 * /api/v1/employees/{id}:
 *   patch:
 *     summary: Update employee (partial)
 *     tags: [Employees]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Employee ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               phone:
 *                 type: string
 *               jobTitle:
 *                 type: string
 *               salary:
 *                 type: number
 *     responses:
 *       200:
 *         description: Employee updated successfully
 *       404:
 *         description: Employee not found
 */
router.patch(
  '/:id',
  validateParams(employeeParamsSchema),
  validateBody(updateEmployeeSchema),
  employeeController.updateEmployee
);

/**
 * @swagger
 * /api/v1/employees/{id}:
 *   delete:
 *     summary: Delete employee (soft delete)
 *     tags: [Employees]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Employee ID
 *     responses:
 *       200:
 *         description: Employee deleted successfully
 *       404:
 *         description: Employee not found
 */
router.delete(
  '/:id',
  validateParams(employeeParamsSchema),
  employeeController.deleteEmployee
);

/**
 * @swagger
 * /api/v1/employees/{id}/restore:
 *   post:
 *     summary: Restore deleted employee
 *     tags: [Employees]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Employee ID
 *     responses:
 *       200:
 *         description: Employee restored successfully
 *       404:
 *         description: Employee not found
 */
router.post(
  '/:id/restore',
  validateParams(employeeParamsSchema),
  employeeController.restoreEmployee
);

/**
 * @swagger
 * /api/v1/employees/{id}/direct-reports:
 *   get:
 *     summary: Get direct reports for an employee
 *     tags: [Employees]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Employee ID
 *     responses:
 *       200:
 *         description: Direct reports retrieved successfully
 */
router.get(
  '/:id/direct-reports',
  validateParams(employeeParamsSchema),
  employeeController.getDirectReports
);

/**
 * @swagger
 * /api/v1/employees/bulk:
 *   post:
 *     summary: Create multiple employees
 *     tags: [Employees]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - employees
 *             properties:
 *               employees:
 *                 type: array
 *                 items:
 *                   type: object
 *               atomic:
 *                 type: boolean
 *                 default: true
 *     responses:
 *       201:
 *         description: Employees created successfully
 */
router.post(
  '/bulk',
  validateBody(bulkCreateEmployeeSchema),
  employeeController.bulkCreateEmployees
);

/**
 * @swagger
 * /api/v1/employees/export.csv:
 *   get:
 *     summary: Export employees to CSV
 *     tags: [Employees]
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Text search across employee fields
 *       - in: query
 *         name: departmentId
 *         schema:
 *           type: string
 *         description: Filter by department ID
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [active, on_leave, terminated]
 *         description: Filter by status
 *     responses:
 *       200:
 *         description: CSV file
 *         content:
 *           text/csv:
 *             schema:
 *               type: string
 */
export default router;
