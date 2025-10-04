import { z } from 'zod';

export const addressSchema = z.object({
  line1: z.string().min(1, 'Address line 1 is required').max(100),
  line2: z.string().max(100).optional(),
  city: z.string().min(1, 'City is required').max(50),
  state: z.string().max(50).optional(),
  postcode: z.string().min(1, 'Postcode is required').max(20),
  country: z.string().min(1, 'Country is required').max(50),
});

export const createEmployeeSchema = z.object({
  firstName: z.string().min(1, 'First name is required').max(50),
  lastName: z.string().min(1, 'Last name is required').max(50),
  email: z.string().email('Invalid email format').max(100),
  phone: z.string().regex(/^\+?[1-9]\d{1,14}$/, 'Invalid phone format').optional(),
  dateOfBirth: z.string().datetime().optional().transform((str) => str ? new Date(str) : undefined),
  hireDate: z.string().datetime().optional().transform((str) => str ? new Date(str) : undefined),
  jobTitle: z.string().min(1, 'Job title is required').max(100),
  departmentId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid department ID').optional(),
  managerId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid manager ID').optional(),
  salary: z.number().min(0, 'Salary cannot be negative').max(10000000, 'Salary too high'),
  skills: z.array(z.string().max(50)).max(20, 'Too many skills').default([]),
  tags: z.array(z.string().max(50)).max(10, 'Too many tags').default([]),
  address: addressSchema,
  nationalIdHash: z.string().max(100).optional(),
  status: z.enum(['active', 'on_leave', 'terminated']).default('active'),
});

export const updateEmployeeSchema = createEmployeeSchema.partial();

export const employeeQuerySchema = z.object({
  search: z.string().optional(),
  departmentId: z.string().regex(/^[0-9a-fA-F]{24}$/).optional(),
  managerId: z.string().regex(/^[0-9a-fA-F]{24}$/).optional(),
  status: z.enum(['active', 'on_leave', 'terminated']).optional(),
  minSalary: z.string().regex(/^\d+(\.\d+)?$/).transform(Number).optional(),
  maxSalary: z.string().regex(/^\d+(\.\d+)?$/).transform(Number).optional(),
  hiredFrom: z.string().datetime().optional(),
  hiredTo: z.string().datetime().optional(),
  skills: z.string().optional().transform((str) => str ? str.split(',').map(s => s.trim()) : undefined),
  tags: z.string().optional().transform((str) => str ? str.split(',').map(t => t.trim()) : undefined),
  includeDeleted: z.string().transform((str) => str === 'true').optional(),
  page: z.string().regex(/^\d+$/).transform(Number).default('1'),
  limit: z.string().regex(/^\d+$/).transform(Number).default('20'),
  sort: z.string().optional(),
  projection: z.string().optional(),
});

export const employeeParamsSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid employee ID'),
});

export const bulkCreateEmployeeSchema = z.object({
  employees: z.array(createEmployeeSchema).min(1, 'At least one employee required').max(100, 'Too many employees'),
  atomic: z.boolean().default(true),
});

export const employeeStatsQuerySchema = z.object({
  departmentId: z.string().regex(/^[0-9a-fA-F]{24}$/).optional(),
});
