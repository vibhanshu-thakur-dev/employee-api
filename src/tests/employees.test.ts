import request from 'supertest';
import app from './testApp';
import { Department } from '../models/Department';
import { Employee } from '../models/Employee';
import mongoose from 'mongoose';

describe('Employee Controller', () => {
  let departmentId: string;
  let employeeId: string;

  beforeEach(async () => {
    // Create a fresh test department for each test
    const department = await Department.create({
      name: 'Test Department',
      code: 'TEST',
      description: 'Test department for testing',
    });
    departmentId = department._id.toString();
    
    // Create a fresh test employee for each test
    const employee = await Employee.create({
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@test.com',
      jobTitle: 'Software Engineer',
      departmentId,
      salary: 75000,
      address: {
        line1: '123 Test St',
        city: 'Test City',
        postcode: '12345',
        country: 'USA',
      },
    });
    employeeId = employee._id.toString();
  });

  describe('POST /api/v1/employees', () => {
    it('should create a new employee', async () => {
      const employeeData = {
        firstName: 'Jane',
        lastName: 'Smith',
        email: 'jane.smith@test.com',
        jobTitle: 'Software Engineer',
        departmentId,
        salary: 75000,
        address: {
          line1: '123 Test St',
          city: 'Test City',
          postcode: '12345',
          country: 'USA',
        },
      };

      const response = await request(app)
        .post('/api/v1/employees')
        .send(employeeData);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.firstName).toBe('Jane');
      expect(response.body.data.lastName).toBe('Smith');
      expect(response.body.data.email).toBe('jane.smith@test.com');
    });


    it('should fail with invalid data', async () => {
      const response = await request(app)
        .post('/api/v1/employees')
        .send({
          firstName: 'John',
          // Missing required fields
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should fail with duplicate email', async () => {
      const employeeData = {
        firstName: 'Jane',
        lastName: 'Smith',
        email: 'john.doe@test.com', // Same email as beforeEach setup
        jobTitle: 'Software Engineer',
        departmentId,
        salary: 75000,
        address: {
          line1: '123 Test St',
          city: 'Test City',
          postcode: '12345',
          country: 'USA',
        },
      };

      const response = await request(app)
        .post('/api/v1/employees')
        .send(employeeData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/v1/employees', () => {
    it('should get employees with pagination', async () => {
      const response = await request(app)
        .get('/api/v1/employees')
        .query({ page: 1, limit: 10 });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeInstanceOf(Array);
      expect(response.body.meta).toHaveProperty('page');
      expect(response.body.meta).toHaveProperty('limit');
      expect(response.body.meta).toHaveProperty('totalItems');
    });

    it('should filter employees by department', async () => {
      // First create an employee to filter
      const employee = await Employee.create({
        firstName: 'Filter',
        lastName: 'Test',
        email: 'filter.test@example.com',
        jobTitle: 'Test Engineer',
        departmentId,
        salary: 60000,
        address: {
          line1: '123 Filter St',
          city: 'Filter City',
          postcode: '12345',
          country: 'USA',
        },
      });

      const response = await request(app)
        .get('/api/v1/employees')
        .query({ departmentId });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);
    });

    it('should search employees by text', async () => {
      // First create an employee to search for
      const employee = await Employee.create({
        firstName: 'Search',
        lastName: 'Test',
        email: 'search.test@example.com',
        jobTitle: 'Search Engineer',
        departmentId,
        salary: 60000,
        address: {
          line1: '123 Search St',
          city: 'Search City',
          postcode: '12345',
          country: 'USA',
        },
      });

      const response = await request(app)
        .get('/api/v1/employees')
        .query({ search: 'Search' });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);
    });
  });

  describe('GET /api/v1/employees/:id', () => {
    it('should get employee by ID', async () => {
      const response = await request(app)
        .get(`/api/v1/employees/${employeeId}`)

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data._id).toBe(employeeId);
    });

    it('should return 404 for non-existent employee', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      const response = await request(app)
        .get(`/api/v1/employees/${fakeId}`)

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });

  describe('PATCH /api/v1/employees/:id', () => {
    it('should update employee', async () => {
      const updateData = {
        firstName: 'John Updated',
        salary: 80000,
      };

      const response = await request(app)
        .patch(`/api/v1/employees/${employeeId}`)
        .send(updateData);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.firstName).toBe('John Updated');
      expect(response.body.data.salary).toBe(80000);
    });

    it('should fail with invalid data', async () => {
      const response = await request(app)
        .patch(`/api/v1/employees/${employeeId}`)
        .send({
          salary: -1000, // Invalid negative salary
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('DELETE /api/v1/employees/:id', () => {
    it('should soft delete employee', async () => {
      const response = await request(app)
        .delete(`/api/v1/employees/${employeeId}`)

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);

      // Verify employee is soft deleted
      const deletedEmployee = await Employee.findById(employeeId);
      expect(deletedEmployee?.deletedAt).toBeDefined();
    });

    it('should restore deleted employee', async () => {
      const response = await request(app)
        .post(`/api/v1/employees/${employeeId}/restore`)

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);

      // Verify employee is restored
      const restoredEmployee = await Employee.findById(employeeId);
      expect(restoredEmployee?.deletedAt).toBeUndefined();
    });
  });

  describe('GET /api/v1/employees/stats', () => {
    it('should get employee statistics', async () => {
      const response = await request(app)
        .get('/api/v1/employees/stats')

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('headcountByDepartment');
      expect(response.body.data).toHaveProperty('headcountByStatus');
      expect(response.body.data).toHaveProperty('avgSalaryByDepartment');
      expect(response.body.data).toHaveProperty('topSkills');
    });
  });
});
