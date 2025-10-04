import request from 'supertest';
import app from './testApp';
import { Department } from '../models/Department';
import { Employee } from '../models/Employee';
import mongoose from 'mongoose';

describe('Department Controller', () => {
  let departmentId: string;

  beforeEach(async () => {
    // Create a fresh department for each test
    const department = await Department.create({
      name: 'Engineering',
      code: 'ENG',
      description: 'Software development department',
    });
    departmentId = department._id.toString();
  });

  describe('POST /api/v1/departments', () => {
    it('should create a new department', async () => {
      const departmentData = {
        name: 'Marketing',
        code: 'MKT',
        description: 'Marketing department',
      };

      const response = await request(app)
        .post('/api/v1/departments')
        .send(departmentData);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe('Marketing');
      expect(response.body.data.code).toBe('MKT');
    });


    it('should fail with invalid data', async () => {
      const response = await request(app)
        .post('/api/v1/departments')
        .send({
          name: 'Test',
          // Missing required code field
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should fail with duplicate name', async () => {
      const departmentData = {
        name: 'Engineering', // Same name as beforeEach setup
        code: 'ENG2',
        description: 'Another engineering department',
      };

      const response = await request(app)
        .post('/api/v1/departments')
        .send(departmentData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/v1/departments', () => {
    it('should get all departments', async () => {
      // Create additional departments for testing
      await Department.create({
        name: 'HR Department',
        code: 'HR',
        description: 'Human Resources',
      });

      const response = await request(app)
        .get('/api/v1/departments')

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeInstanceOf(Array);
      expect(response.body.data.length).toBeGreaterThan(0);
    });
  });

  describe('GET /api/v1/departments/:id', () => {
    it('should get department by ID', async () => {
      const response = await request(app)
        .get(`/api/v1/departments/${departmentId}`)

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data._id).toBe(departmentId);
    });

    it('should return 404 for non-existent department', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      const response = await request(app)
        .get(`/api/v1/departments/${fakeId}`)

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });

  describe('PATCH /api/v1/departments/:id', () => {
    it('should update department', async () => {
      const updateData = {
        name: 'Engineering Updated',
        description: 'Updated description',
      };

      const response = await request(app)
        .patch(`/api/v1/departments/${departmentId}`)
        .send(updateData);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe('Engineering Updated');
      expect(response.body.data.description).toBe('Updated description');
    });
  });

  describe('DELETE /api/v1/departments/:id', () => {
    it('should delete department without employees', async () => {
      // Create another department to delete
      const anotherDept = await Department.create({
        name: 'Test Department',
        code: 'TEST',
        description: 'Test department for deletion',
      });

      const response = await request(app)
        .delete(`/api/v1/departments/${anotherDept._id}`)

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('should fail to delete department with employees', async () => {
      // Create an employee in the department
      await Employee.create({
        firstName: 'Test',
        lastName: 'Employee',
        email: 'test.employee@test.com',
        jobTitle: 'Test Job',
        departmentId,
        salary: 50000,
        address: {
          line1: '123 Test St',
          city: 'Test City',
          postcode: '12345',
          country: 'USA',
        },
      });

      const response = await request(app)
        .delete(`/api/v1/departments/${departmentId}`)

      expect(response.status).toBe(409);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('existing employees');
    });
  });

  describe('PATCH /api/v1/departments/:id/manager', () => {
    let employeeId: string;

    beforeEach(async () => {
      // Create an employee to assign as manager
      const employee = await Employee.create({
        firstName: 'Manager',
        lastName: 'Employee',
        email: 'manager.employee@test.com',
        jobTitle: 'Manager',
        departmentId,
        salary: 80000,
        address: {
          line1: '123 Manager St',
          city: 'Manager City',
          postcode: '12345',
          country: 'USA',
        },
      });
      employeeId = employee._id.toString();
    });

    it('should update department manager', async () => {
      const response = await request(app)
        .patch(`/api/v1/departments/${departmentId}/manager`)
        .send({ managerId: employeeId });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.managerId).toBe(employeeId);
    });

    it('should remove department manager', async () => {
      const response = await request(app)
        .patch(`/api/v1/departments/${departmentId}/manager`)
        .send({ managerId: null });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.managerId).toBeUndefined();
    });
  });

  describe('GET /api/v1/departments/:id/stats', () => {
    it('should get department statistics', async () => {
      const response = await request(app)
        .get(`/api/v1/departments/${departmentId}/stats`)

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('employeeCount');
    });
  });
});
