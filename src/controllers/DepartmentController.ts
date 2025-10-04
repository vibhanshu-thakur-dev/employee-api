import { Request, Response } from 'express';
import { DepartmentService } from '../services/DepartmentService';
import { asyncHandler } from '../middleware/errorHandler';
import logger from '../config/logger';

export class DepartmentController {
  private departmentService: DepartmentService;

  constructor() {
    this.departmentService = new DepartmentService();
  }

  createDepartment = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const departmentData = req.body;

    const department = await this.departmentService.createDepartment(departmentData);

    logger.info('Department created', {
      departmentId: department._id,
      name: department.name,
      requestId: req.requestId,
    });

    res.status(201).json({
      success: true,
      data: department,
    });
  });

  getDepartments = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const departments = await this.departmentService.getDepartments();

    logger.info('Departments retrieved', {
      count: departments.length,
      requestId: req.requestId,
    });

    res.status(200).json({
      success: true,
      data: departments,
    });
  });

  getDepartmentById = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;

    const department = await this.departmentService.getDepartmentById(id);

    if (!department) {
      res.status(404).json({
        success: false,
        message: 'Department not found',
        code: 'DEPARTMENT_NOT_FOUND',
        requestId: req.requestId,
      });
      return;
    }

    logger.info('Department retrieved', {
      departmentId: id,
      requestId: req.requestId,
    });

    res.status(200).json({
      success: true,
      data: department,
    });
  });

  updateDepartment = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const updateData = req.body;

    const department = await this.departmentService.updateDepartment(id, updateData);

    if (!department) {
      res.status(404).json({
        success: false,
        message: 'Department not found',
        code: 'DEPARTMENT_NOT_FOUND',
        requestId: req.requestId,
      });
      return;
    }

    logger.info('Department updated', {
      departmentId: id,
      name: department.name,
      requestId: req.requestId,
    });

    res.status(200).json({
      success: true,
      data: department,
    });
  });

  deleteDepartment = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;

    try {
      const success = await this.departmentService.deleteDepartment(id);

      if (!success) {
        res.status(404).json({
          success: false,
          message: 'Department not found',
          code: 'DEPARTMENT_NOT_FOUND',
          requestId: req.requestId,
        });
        return;
      }

      logger.info('Department deleted', {
        departmentId: id,
        requestId: req.requestId,
      });

      res.status(200).json({
        success: true,
        message: 'Department deleted successfully',
      });
    } catch (error) {
      if (error instanceof Error && error.message.includes('existing employees')) {
        res.status(409).json({
          success: false,
          message: 'Cannot delete department with existing employees',
          code: 'DEPARTMENT_HAS_EMPLOYEES',
          requestId: req.requestId,
        });
        return;
      }

      throw error;
    }
  });

  updateDepartmentManager = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const { managerId } = req.body;

    const department = await this.departmentService.updateDepartmentManager(id, managerId);

    if (!department) {
      res.status(404).json({
        success: false,
        message: 'Department not found',
        code: 'DEPARTMENT_NOT_FOUND',
        requestId: req.requestId,
      });
      return;
    }

    logger.info('Department manager updated', {
      departmentId: id,
      managerId: managerId || 'removed',
      requestId: req.requestId,
    });

    res.status(200).json({
      success: true,
      data: department,
    });
  });

  getDepartmentStats = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;

    const stats = await this.departmentService.getDepartmentStats(id);

    logger.info('Department stats retrieved', {
      departmentId: id,
      requestId: req.requestId,
    });

    res.status(200).json({
      success: true,
      data: stats,
    });
  });
}
