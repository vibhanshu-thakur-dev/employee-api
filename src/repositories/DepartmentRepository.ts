import { Types } from 'mongoose';
import { Department, IDepartment } from '../models/Department';
import { BaseRepositoryImpl } from './BaseRepository';

export class DepartmentRepository extends BaseRepositoryImpl<IDepartment> {
  constructor() {
    super(Department);
  }

  async findByIdWithPopulate(id: string): Promise<IDepartment | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }

    return this.model
      .findById(id)
      .populate('managerId', 'firstName lastName email jobTitle')
      .lean<IDepartment>();
  }

  async findAllWithManager(): Promise<IDepartment[]> {
    return this.model
      .find()
      .populate('managerId', 'firstName lastName email jobTitle')
      .lean<IDepartment[]>();
  }

  async findByCode(code: string): Promise<IDepartment | null> {
    return this.model.findOne({ code: code.toUpperCase() }).lean<IDepartment>();
  }

  async findByName(name: string): Promise<IDepartment | null> {
    return this.model.findOne({ name }).lean<IDepartment>();
  }

  async hasEmployees(departmentId: string): Promise<boolean> {
    if (!Types.ObjectId.isValid(departmentId)) {
      return false;
    }

    const count = await this.model.db.collection('employees').countDocuments({
      departmentId: new Types.ObjectId(departmentId),
      deletedAt: { $exists: false },
    });

    return count > 0;
  }

  async getEmployeeCount(departmentId: string): Promise<number> {
    if (!Types.ObjectId.isValid(departmentId)) {
      return 0;
    }

    return this.model.db.collection('employees').countDocuments({
      departmentId: new Types.ObjectId(departmentId),
      deletedAt: { $exists: false },
    });
  }

  async updateManager(departmentId: string, managerId?: string): Promise<IDepartment | null> {
    if (!Types.ObjectId.isValid(departmentId)) {
      return null;
    }

    const updateData: any = {};
    if (managerId) {
      if (!Types.ObjectId.isValid(managerId)) {
        return null;
      }
      updateData.managerId = new Types.ObjectId(managerId);
    } else {
      updateData.$unset = { managerId: 1 };
    }

    return this.model
      .findByIdAndUpdate(departmentId, updateData, { new: true })
      .lean<IDepartment>();
  }
}
