import { Types } from 'mongoose';
import { Employee, IEmployee } from '../models/Employee';
import { BaseRepositoryImpl, QueryOptions } from './BaseRepository';
import { EmployeeFilters, buildMongoQuery } from '../utils/filters';
import { PaginationOptions, buildSortObject, buildProjectionObject } from '../utils/pagination';

export class EmployeeRepository extends BaseRepositoryImpl<IEmployee> {
  constructor() {
    super(Employee);
  }

  async findActive(filter: any = {}): Promise<IEmployee[]> {
    return this.model.find({ ...filter, deletedAt: { $exists: false } }).lean<IEmployee[]>();
  }

  async findDeleted(filter: any = {}): Promise<IEmployee[]> {
    return this.model.find({ ...filter, deletedAt: { $exists: true } }).lean<IEmployee[]>();
  }

  async findWithFilters(
    filters: EmployeeFilters,
    pagination: PaginationOptions
  ): Promise<{ employees: IEmployee[]; total: number }> {
    const query = buildMongoQuery(filters);
    const sort = buildSortObject(pagination.sort || '-createdAt');
    const projection = buildProjectionObject(pagination.projection);
    const skip = (pagination.page - 1) * pagination.limit;

    const [employees, total] = await Promise.all([
      this.model
        .find(query)
        .sort(sort)
        .skip(skip)
        .limit(pagination.limit)
        .select(projection || {})
        .populate('departmentId', 'name code')
        .populate('managerId', 'firstName lastName email')
        .lean<IEmployee[]>(),
      this.model.countDocuments(query),
    ]);

    return { employees, total };
  }

  async findByIdWithPopulate(id: string): Promise<IEmployee | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }

    return this.model
      .findById(id)
      .populate('departmentId', 'name code')
      .populate('managerId', 'firstName lastName email')
      .lean<IEmployee>();
  }

  async findDirectReports(managerId: string): Promise<IEmployee[]> {
    if (!Types.ObjectId.isValid(managerId)) {
      return [];
    }

    return this.model
      .find({
        managerId: new Types.ObjectId(managerId),
        deletedAt: { $exists: false },
      })
      .populate('departmentId', 'name code')
      .lean<IEmployee[]>();
  }

  async softDelete(id: string): Promise<IEmployee | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }

    return this.model
      .findByIdAndUpdate(
        id,
        { deletedAt: new Date() },
        { new: true }
      )
      .lean<IEmployee>();
  }

  async restore(id: string): Promise<IEmployee | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }

    return this.model
      .findByIdAndUpdate(
        id,
        { $unset: { deletedAt: 1 } },
        { new: true }
      )
      .lean<IEmployee>();
  }

  async bulkCreate(employees: Partial<IEmployee>[]): Promise<IEmployee[]> {
    return this.model.insertMany(employees) as any;
  }

  async bulkCreateWithSession(
    employees: Partial<IEmployee>[],
    session: any
  ): Promise<IEmployee[]> {
    return this.model.insertMany(employees, { session }) as any;
  }

  async getStats(): Promise<{
    headcountByDepartment: Array<{ _id: string; count: number; departmentName: string }>;
    headcountByStatus: Array<{ _id: string; count: number }>;
    avgSalaryByDepartment: Array<{ _id: string; avgSalary: number; departmentName: string }>;
    topSkills: Array<{ _id: string; count: number }>;
  }> {
    const [headcountByDepartment, headcountByStatus, avgSalaryByDepartment, topSkills] = await Promise.all([
      // Headcount by department
      this.model.aggregate([
        { $match: { deletedAt: { $exists: false } } },
        {
          $lookup: {
            from: 'departments',
            localField: 'departmentId',
            foreignField: '_id',
            as: 'department',
          },
        },
        { $unwind: '$department' },
        {
          $group: {
            _id: '$departmentId',
            count: { $sum: 1 },
            departmentName: { $first: '$department.name' },
          },
        },
        { $sort: { count: -1 } },
      ]),

      // Headcount by status
      this.model.aggregate([
        { $match: { deletedAt: { $exists: false } } },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1 } },
      ]),

      // Average salary by department
      this.model.aggregate([
        { $match: { deletedAt: { $exists: false } } },
        {
          $lookup: {
            from: 'departments',
            localField: 'departmentId',
            foreignField: '_id',
            as: 'department',
          },
        },
        { $unwind: '$department' },
        {
          $group: {
            _id: '$departmentId',
            avgSalary: { $avg: '$salary' },
            departmentName: { $first: '$department.name' },
          },
        },
        { $sort: { avgSalary: -1 } },
      ]),

      // Top skills
      this.model.aggregate([
        { $match: { deletedAt: { $exists: false } } },
        { $unwind: '$skills' },
        {
          $group: {
            _id: '$skills',
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
    ]);

    return {
      headcountByDepartment,
      headcountByStatus,
      avgSalaryByDepartment,
      topSkills,
    };
  }

  async findByEmail(email: string): Promise<IEmployee | null> {
    return this.model.findOne({ email: email.toLowerCase() }).lean<IEmployee>();
  }

  async findByIdsWithPopulate(ids: string[]): Promise<IEmployee[]> {
    const validIds = ids.filter(id => Types.ObjectId.isValid(id));
    if (validIds.length === 0) return [];

    return this.model
      .find({ _id: { $in: validIds } })
      .populate('departmentId', 'name code')
      .populate('managerId', 'firstName lastName email')
      .lean<IEmployee[]>();
  }
}
