import { Request, Response } from 'express';
import { EmployeeService } from '../services/EmployeeService';
import { asyncHandler } from '../middleware/errorHandler';
import { buildEmployeeFilters } from '../utils/filters';
import { parsePaginationOptions } from '../utils/pagination';
import { createEmployeeCSVStream, getCSVFilename } from '../utils/csvExport';
import logger from '../config/logger';

export class EmployeeController {
  private employeeService: EmployeeService;

  constructor() {
    this.employeeService = new EmployeeService();
  }

  createEmployee = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const employeeData = req.body;

    const employee = await this.employeeService.createEmployee(employeeData);

    logger.info('Employee created', {
      employeeId: employee._id,
      requestId: req.requestId,
    });

    res.status(201).json({
      success: true,
      data: employee,
    });
  });

  getEmployees = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const filters = buildEmployeeFilters(req.query);
    const pagination = parsePaginationOptions(req.query);

    const result = await this.employeeService.getEmployees(filters, pagination);

    logger.info('Employees retrieved', {
      count: result.data.length,
      total: result.meta.totalItems,
      page: result.meta.page,
      requestId: req.requestId,
    });

    res.status(200).json({
      success: true,
      data: result.data,
      meta: result.meta,
    });
  });

  getEmployeeById = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;

    const employee = await this.employeeService.getEmployeeById(id);

    if (!employee) {
      res.status(404).json({
        success: false,
        message: 'Employee not found',
        code: 'EMPLOYEE_NOT_FOUND',
        requestId: req.requestId,
      });
      return;
    }

    logger.info('Employee retrieved', {
      employeeId: id,
      requestId: req.requestId,
    });

    res.status(200).json({
      success: true,
      data: employee,
    });
  });

  updateEmployee = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const updateData = req.body;

    const employee = await this.employeeService.updateEmployee(id, updateData);

    if (!employee) {
      res.status(404).json({
        success: false,
        message: 'Employee not found',
        code: 'EMPLOYEE_NOT_FOUND',
        requestId: req.requestId,
      });
      return;
    }

    logger.info('Employee updated', {
      employeeId: id,
      requestId: req.requestId,
    });

    res.status(200).json({
      success: true,
      data: employee,
    });
  });

  deleteEmployee = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;

    const success = await this.employeeService.deleteEmployee(id);

    if (!success) {
      res.status(404).json({
        success: false,
        message: 'Employee not found',
        code: 'EMPLOYEE_NOT_FOUND',
        requestId: req.requestId,
      });
      return;
    }

    logger.info('Employee deleted', {
      employeeId: id,
      requestId: req.requestId,
    });

    res.status(200).json({
      success: true,
      message: 'Employee deleted successfully',
    });
  });

  restoreEmployee = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;

    const employee = await this.employeeService.restoreEmployee(id);

    if (!employee) {
      res.status(404).json({
        success: false,
        message: 'Employee not found or not deleted',
        code: 'EMPLOYEE_NOT_FOUND',
        requestId: req.requestId,
      });
      return;
    }

    logger.info('Employee restored', {
      employeeId: id,
      requestId: req.requestId,
    });

    res.status(200).json({
      success: true,
      data: employee,
    });
  });

  getDirectReports = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;

    const directReports = await this.employeeService.getDirectReports(id);

    logger.info('Direct reports retrieved', {
      managerId: id,
      count: directReports.length,
      requestId: req.requestId,
    });

    res.status(200).json({
      success: true,
      data: directReports,
    });
  });

  bulkCreateEmployees = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { employees, atomic } = req.body;

    const result = await this.employeeService.bulkCreateEmployees(employees, atomic);

    logger.info('Bulk employees created', {
      total: employees.length,
      created: result.created.length,
      errors: result.errors.length,
      requestId: req.requestId,
    });

    res.status(201).json({
      success: true,
      data: {
        created: result.created,
        errors: result.errors,
        summary: {
          total: employees.length,
          created: result.created.length,
          failed: result.errors.length,
        },
      },
    });
  });

  exportEmployeesCSV = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const filters = buildEmployeeFilters(req.query);
    const employees = await this.employeeService.exportEmployeesCSV(filters);

    const filename = getCSVFilename('employees');
    const csvStream = createEmployeeCSVStream(employees);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    logger.info('Employees exported to CSV', {
      count: employees.length,
      filename,
      requestId: req.requestId,
    });

    csvStream.pipe(res);
  });

  getEmployeeStats = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const stats = await this.employeeService.getEmployeeStats();

    logger.info('Employee stats retrieved', {
      requestId: req.requestId,
    });

    res.status(200).json({
      success: true,
      data: stats,
    });
  });
}
