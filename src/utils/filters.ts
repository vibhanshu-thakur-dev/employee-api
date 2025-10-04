import { Types } from 'mongoose';

export interface EmployeeFilters {
  search?: string;
  departmentId?: string;
  managerId?: string;
  status?: string;
  minSalary?: number;
  maxSalary?: number;
  hiredFrom?: string;
  hiredTo?: string;
  skills?: string[];
  tags?: string[];
  includeDeleted?: boolean;
}

export const buildEmployeeFilters = (query: any): EmployeeFilters => {
  const filters: EmployeeFilters = {};
  
  if (query.search) {
    filters.search = query.search.trim();
  }
  
  if (query.departmentId && Types.ObjectId.isValid(query.departmentId)) {
    filters.departmentId = query.departmentId;
  }
  
  if (query.managerId && Types.ObjectId.isValid(query.managerId)) {
    filters.managerId = query.managerId;
  }
  
  if (query.status && ['active', 'on_leave', 'terminated'].includes(query.status)) {
    filters.status = query.status;
  }
  
  if (query.minSalary) {
    const minSalary = parseFloat(query.minSalary);
    if (!isNaN(minSalary) && minSalary >= 0) {
      filters.minSalary = minSalary;
    }
  }
  
  if (query.maxSalary) {
    const maxSalary = parseFloat(query.maxSalary);
    if (!isNaN(maxSalary) && maxSalary >= 0) {
      filters.maxSalary = maxSalary;
    }
  }
  
  if (query.hiredFrom) {
    const date = new Date(query.hiredFrom);
    if (!isNaN(date.getTime())) {
      filters.hiredFrom = query.hiredFrom;
    }
  }
  
  if (query.hiredTo) {
    const date = new Date(query.hiredTo);
    if (!isNaN(date.getTime())) {
      filters.hiredTo = query.hiredTo;
    }
  }
  
  if (query.skills) {
    const skills = Array.isArray(query.skills) 
      ? query.skills 
      : query.skills.split(',').map((s: string) => s.trim()).filter(Boolean);
    if (skills.length > 0) {
      filters.skills = skills;
    }
  }
  
  if (query.tags) {
    const tags = Array.isArray(query.tags) 
      ? query.tags 
      : query.tags.split(',').map((t: string) => t.trim()).filter(Boolean);
    if (tags.length > 0) {
      filters.tags = tags;
    }
  }
  
  if (query.includeDeleted === 'true') {
    filters.includeDeleted = true;
  }
  
  return filters;
};

export const buildMongoQuery = (filters: EmployeeFilters): any => {
  const query: any = {};
  
  // Soft delete filter
  if (!filters.includeDeleted) {
    query.deletedAt = { $exists: false };
  }
  
  // Text search
  if (filters.search) {
    query.$text = { $search: filters.search };
  }
  
  // Department filter
  if (filters.departmentId) {
    query.departmentId = new Types.ObjectId(filters.departmentId);
  }
  
  // Manager filter
  if (filters.managerId) {
    query.managerId = new Types.ObjectId(filters.managerId);
  }
  
  // Status filter
  if (filters.status) {
    query.status = filters.status;
  }
  
  // Salary range filter
  if (filters.minSalary !== undefined || filters.maxSalary !== undefined) {
    query.salary = {};
    if (filters.minSalary !== undefined) {
      query.salary.$gte = filters.minSalary;
    }
    if (filters.maxSalary !== undefined) {
      query.salary.$lte = filters.maxSalary;
    }
  }
  
  // Hire date range filter
  if (filters.hiredFrom || filters.hiredTo) {
    query.hireDate = {};
    if (filters.hiredFrom) {
      query.hireDate.$gte = new Date(filters.hiredFrom);
    }
    if (filters.hiredTo) {
      query.hireDate.$lte = new Date(filters.hiredTo);
    }
  }
  
  // Skills filter
  if (filters.skills && filters.skills.length > 0) {
    query.skills = { $in: filters.skills };
  }
  
  // Tags filter
  if (filters.tags && filters.tags.length > 0) {
    query.tags = { $in: filters.tags };
  }
  
  return query;
};
