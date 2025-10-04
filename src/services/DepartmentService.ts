import { Types } from 'mongoose';
import { DepartmentRepository } from '../repositories/DepartmentRepository';
import { EmployeeRepository } from '../repositories/EmployeeRepository';
import { IDepartment } from '../models/Department';
import logger from '../config/logger';

export class DepartmentService {
  private departmentRepository: DepartmentRepository;
  private employeeRepository: EmployeeRepository;

  constructor() {
    this.departmentRepository = new DepartmentRepository();
    this.employeeRepository = new EmployeeRepository();
  }

  async createDepartment(departmentData: Partial<IDepartment>): Promise<IDepartment> {
    // Check for duplicate name
    const existingByName = await this.departmentRepository.findByName(departmentData.name!);
    if (existingByName) {
      const error = new Error('Department with this name already exists');
      (error as any).statusCode = 400;
      (error as any).code = 'DUPLICATE_NAME';
      throw error;
    }

    // Check for duplicate code
    const existingByCode = await this.departmentRepository.findByCode(departmentData.code!);
    if (existingByCode) {
      const error = new Error('Department with this code already exists');
      (error as any).statusCode = 400;
      (error as any).code = 'DUPLICATE_CODE';
      throw error;
    }

    // Validate manager if provided
    if (departmentData.managerId) {
      const manager = await this.employeeRepository.findById(departmentData.managerId.toString());
      if (!manager) {
        throw new Error('Manager not found');
      }
    }

    const department = await this.departmentRepository.create(departmentData);
    logger.info('Department created', { departmentId: department._id, name: department.name });
    
    return department;
  }

  async getDepartments(): Promise<IDepartment[]> {
    return this.departmentRepository.findAllWithManager();
  }

  async getDepartmentById(id: string): Promise<IDepartment | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }

    return this.departmentRepository.findByIdWithPopulate(id);
  }

  async updateDepartment(
    id: string,
    updateData: Partial<IDepartment>
  ): Promise<IDepartment | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }

    // Check if department exists
    const existingDepartment = await this.departmentRepository.findById(id);
    if (!existingDepartment) {
      return null;
    }

    // Check for duplicate name (excluding current department)
    if (updateData.name && updateData.name !== existingDepartment.name) {
      const existingByName = await this.departmentRepository.findByName(updateData.name);
      if (existingByName && existingByName._id.toString() !== id) {
        throw new Error('Department with this name already exists');
      }
    }

    // Check for duplicate code (excluding current department)
    if (updateData.code && updateData.code !== existingDepartment.code) {
      const existingByCode = await this.departmentRepository.findByCode(updateData.code);
      if (existingByCode && existingByCode._id.toString() !== id) {
        throw new Error('Department with this code already exists');
      }
    }

    // Validate manager if provided
    if (updateData.managerId) {
      const manager = await this.employeeRepository.findById(updateData.managerId.toString());
      if (!manager) {
        throw new Error('Manager not found');
      }
    }

    const updatedDepartment = await this.departmentRepository.updateById(id, updateData);
    if (updatedDepartment) {
      logger.info('Department updated', { departmentId: id, name: updatedDepartment.name });
    }
    
    return updatedDepartment;
  }

  async deleteDepartment(id: string): Promise<boolean> {
    if (!Types.ObjectId.isValid(id)) {
      return false;
    }

    // Check if department has employees
    const hasEmployees = await this.departmentRepository.hasEmployees(id);
    if (hasEmployees) {
      throw new Error('Cannot delete department with existing employees');
    }

    const result = await this.departmentRepository.deleteById(id);
    if (result) {
      logger.info('Department deleted', { departmentId: id });
    }
    
    return result;
  }

  async updateDepartmentManager(
    departmentId: string,
    managerId?: string
  ): Promise<IDepartment | null> {
    if (!Types.ObjectId.isValid(departmentId)) {
      return null;
    }

    // Validate manager if provided
    if (managerId) {
      const manager = await this.employeeRepository.findById(managerId);
      if (!manager) {
        throw new Error('Manager not found');
      }
    }

    const updatedDepartment = await this.departmentRepository.updateManager(departmentId, managerId);
    if (updatedDepartment) {
      logger.info('Department manager updated', { 
        departmentId, 
        managerId: managerId || 'removed' 
      });
    }
    
    return updatedDepartment;
  }

  async getDepartmentStats(departmentId: string): Promise<{
    employeeCount: number;
    avgSalary?: number;
    manager?: any;
  }> {
    if (!Types.ObjectId.isValid(departmentId)) {
      return { employeeCount: 0 };
    }

    const [employeeCount, department] = await Promise.all([
      this.departmentRepository.getEmployeeCount(departmentId),
      this.departmentRepository.findByIdWithPopulate(departmentId),
    ]);

    return {
      employeeCount,
      manager: department?.managerId,
    };
  }
}
