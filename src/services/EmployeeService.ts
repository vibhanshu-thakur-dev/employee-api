import { Types } from 'mongoose';
import { EmployeeRepository } from '../repositories/EmployeeRepository';
import { DepartmentRepository } from '../repositories/DepartmentRepository';
import { IEmployee, IAddress } from '../models/Employee';
import { EmployeeFilters } from '../utils/filters';
import { PaginationOptions, PaginationResult } from '../utils/pagination';
import { normalizeEmail, normalizePhone } from '../utils/normalizers';
import logger from '../config/logger';

export class EmployeeService {
  private employeeRepository: EmployeeRepository;
  private departmentRepository: DepartmentRepository;

  constructor() {
    this.employeeRepository = new EmployeeRepository();
    this.departmentRepository = new DepartmentRepository();
  }

  async createEmployee(employeeData: Partial<IEmployee>): Promise<IEmployee> {
    // Validate department exists
    if (employeeData.departmentId) {
      const department = await this.departmentRepository.findById(employeeData.departmentId.toString());
      if (!department) {
        throw new Error('Department not found');
      }
    }

    // Validate manager exists if provided
    if (employeeData.managerId) {
      const manager = await this.employeeRepository.findById(employeeData.managerId.toString());
      if (!manager) {
        throw new Error('Manager not found');
      }
    }

    // Normalize data
    if (employeeData.email) {
      employeeData.email = normalizeEmail(employeeData.email);
    }
    if (employeeData.phone) {
      employeeData.phone = normalizePhone(employeeData.phone);
    }

    // Check for duplicate email
    const existingEmployee = await this.employeeRepository.findByEmail(employeeData.email!);
    if (existingEmployee) {
      const error = new Error('Employee with this email already exists');
      (error as any).statusCode = 400;
      (error as any).code = 'DUPLICATE_EMAIL';
      throw error;
    }

    const employee = await this.employeeRepository.create(employeeData);
    logger.info('Employee created', { employeeId: employee._id });
    
    return employee;
  }

  async getEmployees(
    filters: EmployeeFilters,
    pagination: PaginationOptions
  ): Promise<PaginationResult<IEmployee>> {
    const { employees, total } = await this.employeeRepository.findWithFilters(filters, pagination);
    const meta = {
      page: pagination.page,
      limit: pagination.limit,
      totalPages: Math.ceil(total / pagination.limit),
      totalItems: total,
      hasNext: pagination.page < Math.ceil(total / pagination.limit),
      hasPrev: pagination.page > 1,
    };

    return { data: employees, meta };
  }

  async getEmployeeById(id: string): Promise<IEmployee | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }

    return this.employeeRepository.findByIdWithPopulate(id);
  }

  async updateEmployee(
    id: string,
    updateData: Partial<IEmployee>
  ): Promise<IEmployee | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }

    // Check if employee exists
    const existingEmployee = await this.employeeRepository.findById(id);
    if (!existingEmployee) {
      return null;
    }

    // Validate department if provided
    if (updateData.departmentId) {
      const department = await this.departmentRepository.findById(updateData.departmentId.toString());
      if (!department) {
        throw new Error('Department not found');
      }
    }

    // Validate manager if provided
    if (updateData.managerId) {
      const manager = await this.employeeRepository.findById(updateData.managerId.toString());
      if (!manager) {
        throw new Error('Manager not found');
      }
    }

    // Normalize data
    if (updateData.email) {
      updateData.email = normalizeEmail(updateData.email);
      
      // Check for duplicate email (excluding current employee)
      const existingEmployeeWithEmail = await this.employeeRepository.findByEmail(updateData.email);
      if (existingEmployeeWithEmail && existingEmployeeWithEmail._id.toString() !== id) {
        throw new Error('Employee with this email already exists');
      }
    }
    if (updateData.phone) {
      updateData.phone = normalizePhone(updateData.phone);
    }

    const updatedEmployee = await this.employeeRepository.updateById(id, updateData);
    if (updatedEmployee) {
      logger.info('Employee updated', { employeeId: id });
    }
    
    return updatedEmployee;
  }

  async deleteEmployee(id: string): Promise<boolean> {
    if (!Types.ObjectId.isValid(id)) {
      return false;
    }

    const result = await this.employeeRepository.softDelete(id);
    if (result) {
      logger.info('Employee soft deleted', { employeeId: id });
    }
    
    return result !== null;
  }

  async restoreEmployee(id: string): Promise<IEmployee | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }

    const result = await this.employeeRepository.restore(id);
    if (result) {
      logger.info('Employee restored', { employeeId: id });
    }
    
    return result;
  }

  async getDirectReports(managerId: string): Promise<IEmployee[]> {
    if (!Types.ObjectId.isValid(managerId)) {
      return [];
    }

    return this.employeeRepository.findDirectReports(managerId);
  }

  async bulkCreateEmployees(
    employeesData: Partial<IEmployee>[],
    useTransaction = true
  ): Promise<{ created: IEmployee[]; errors: Array<{ index: number; error: string }> }> {
    const errors: Array<{ index: number; error: string }> = [];
    const validEmployees: Partial<IEmployee>[] = [];

    // Validate each employee
    for (let i = 0; i < employeesData.length; i++) {
      const employeeData = employeesData[i];
      
      try {
        // Validate required fields
        if (!employeeData.firstName || !employeeData.lastName || !employeeData.email) {
          throw new Error('Missing required fields: firstName, lastName, email');
        }

        // Normalize data
        if (employeeData.email) {
          employeeData.email = normalizeEmail(employeeData.email);
        }
        if (employeeData.phone) {
          employeeData.phone = normalizePhone(employeeData.phone);
        }

        // Check for duplicate email
        const existingEmployee = await this.employeeRepository.findByEmail(employeeData.email);
        if (existingEmployee) {
          throw new Error('Employee with this email already exists');
        }


        validEmployees.push(employeeData);
      } catch (error) {
        errors.push({
          index: i,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    }

    if (validEmployees.length === 0) {
      return { created: [], errors };
    }

    let created: IEmployee[] = [];

    if (useTransaction) {
      const session = await this.employeeRepository['model'].db.startSession();
      try {
        await session.withTransaction(async () => {
          created = await this.employeeRepository.bulkCreateWithSession(validEmployees, session);
        });
      } finally {
        await session.endSession();
      }
    } else {
      created = await this.employeeRepository.bulkCreate(validEmployees);
    }

    logger.info('Bulk employees created', { 
      total: employeesData.length, 
      created: created.length, 
      errors: errors.length,
    });

    return { created, errors };
  }

  async getEmployeeStats(): Promise<any> {
    return this.employeeRepository.getStats();
  }

  async exportEmployeesCSV(filters: EmployeeFilters): Promise<IEmployee[]> {
    const { employees } = await this.employeeRepository.findWithFilters(filters, {
      page: 1,
      limit: 10000, // Large limit for export
    });

    logger.info('Employees exported to CSV', { count: employees.length });
    return employees;
  }
}
