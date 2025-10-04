import request from 'supertest';
import testApp from './testApp';

describe('Deadlock Resolution Tests', () => {
  describe('Department Creation', () => {
    it('should create a department without a manager', async () => {
      const departmentData = {
        name: 'Test Department',
        code: 'TEST',
        description: 'A test department without a manager',
      };

      const response = await request(testApp)
        .post('/api/v1/departments')
        .send(departmentData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe('Test Department');
      expect(response.body.data.code).toBe('TEST');
      expect(response.body.data.managerId).toBeUndefined();
    });

    it('should create a department with a manager after employee exists', async () => {
      // First create an employee without department
      const employeeData = {
        firstName: 'John',
        lastName: 'Manager',
        email: 'john.manager@test.com',
        jobTitle: 'Senior Manager',
        salary: 75000,
        address: {
          line1: '123 Manager St',
          city: 'Test City',
          postcode: '12345',
          country: 'Test Country',
        },
      };

      const employeeResponse = await request(testApp)
        .post('/api/v1/employees')
        .send(employeeData)
        .expect(201);

      const managerId = employeeResponse.body.data._id;

      // Now create a department with this manager
      const departmentData = {
        name: 'Managed Department',
        code: 'MGR',
        description: 'A department with a manager',
        managerId: managerId,
      };

      const response = await request(testApp)
        .post('/api/v1/departments')
        .send(departmentData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe('Managed Department');
      expect(response.body.data.managerId).toBe(managerId);
    });
  });

  describe('Employee Creation', () => {
    it('should create an employee without a department or manager', async () => {
      const employeeData = {
        firstName: 'Jane',
        lastName: 'Employee',
        email: 'jane.employee@test.com',
        jobTitle: 'Individual Contributor',
        salary: 50000,
        address: {
          line1: '456 Employee Ave',
          city: 'Test City',
          postcode: '12345',
          country: 'Test Country',
        },
      };

      const response = await request(testApp)
        .post('/api/v1/employees')
        .send(employeeData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.firstName).toBe('Jane');
      expect(response.body.data.lastName).toBe('Employee');
      expect(response.body.data.departmentId).toBeUndefined();
      expect(response.body.data.managerId).toBeUndefined();
    });

    it('should create an employee with a department but no manager', async () => {
      // First create a department
      const departmentData = {
        name: 'Engineering',
        code: 'ENG',
        description: 'Engineering department',
      };

      const departmentResponse = await request(testApp)
        .post('/api/v1/departments')
        .send(departmentData)
        .expect(201);

      const departmentId = departmentResponse.body.data._id;

      // Now create an employee with this department
      const employeeData = {
        firstName: 'Bob',
        lastName: 'Engineer',
        email: 'bob.engineer@test.com',
        jobTitle: 'Software Engineer',
        salary: 60000,
        departmentId: departmentId,
        address: {
          line1: '789 Engineer Blvd',
          city: 'Test City',
          postcode: '12345',
          country: 'Test Country',
        },
      };

      const response = await request(testApp)
        .post('/api/v1/employees')
        .send(employeeData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.firstName).toBe('Bob');
      expect(response.body.data.departmentId).toBe(departmentId);
      expect(response.body.data.managerId).toBeUndefined();
    });

    it('should create an employee with both department and manager', async () => {
      // First create a department
      const departmentData = {
        name: 'Marketing',
        code: 'MKT',
        description: 'Marketing department',
      };

      const departmentResponse = await request(testApp)
        .post('/api/v1/departments')
        .send(departmentData)
        .expect(201);

      const departmentId = departmentResponse.body.data._id;

      // Create a manager employee
      const managerData = {
        firstName: 'Alice',
        lastName: 'Manager',
        email: 'alice.manager@test.com',
        jobTitle: 'Marketing Manager',
        salary: 70000,
        departmentId: departmentId,
        address: {
          line1: '321 Manager Dr',
          city: 'Test City',
          postcode: '12345',
          country: 'Test Country',
        },
      };

      const managerResponse = await request(testApp)
        .post('/api/v1/employees')
        .send(managerData)
        .expect(201);

      const managerId = managerResponse.body.data._id;

      // Now create an employee with both department and manager
      const employeeData = {
        firstName: 'Charlie',
        lastName: 'Worker',
        email: 'charlie.worker@test.com',
        jobTitle: 'Marketing Specialist',
        salary: 45000,
        departmentId: departmentId,
        managerId: managerId,
        address: {
          line1: '654 Worker Ln',
          city: 'Test City',
          postcode: '12345',
          country: 'Test Country',
        },
      };

      const response = await request(testApp)
        .post('/api/v1/employees')
        .send(employeeData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.firstName).toBe('Charlie');
      expect(response.body.data.departmentId).toBe(departmentId);
      expect(response.body.data.managerId).toBe(managerId);
    });
  });

  describe('Bootstrap Scenario', () => {
    it('should allow complete bootstrap: department -> manager -> employee', async () => {
      // Step 1: Create department without manager
      const departmentData = {
        name: 'Sales',
        code: 'SALES',
        description: 'Sales department',
      };

      const departmentResponse = await request(testApp)
        .post('/api/v1/departments')
        .send(departmentData)
        .expect(201);

      const departmentId = departmentResponse.body.data._id;

      // Step 2: Create manager employee without manager (but with department)
      const managerData = {
        firstName: 'David',
        lastName: 'SalesManager',
        email: 'david.sales@test.com',
        jobTitle: 'Sales Manager',
        salary: 80000,
        departmentId: departmentId,
        address: {
          line1: '987 Sales St',
          city: 'Test City',
          postcode: '12345',
          country: 'Test Country',
        },
      };

      const managerResponse = await request(testApp)
        .post('/api/v1/employees')
        .send(managerData)
        .expect(201);

      const managerId = managerResponse.body.data._id;

      // Step 3: Update department to have the manager
      await request(testApp)
        .patch(`/api/v1/departments/${departmentId}/manager`)
        .send({ managerId })
        .expect(200);

      // Step 4: Create regular employee with both department and manager
      const employeeData = {
        firstName: 'Eve',
        lastName: 'SalesRep',
        email: 'eve.sales@test.com',
        jobTitle: 'Sales Representative',
        salary: 55000,
        departmentId: departmentId,
        managerId: managerId,
        address: {
          line1: '147 Rep Ave',
          city: 'Test City',
          postcode: '12345',
          country: 'Test Country',
        },
      };

      const employeeResponse = await request(testApp)
        .post('/api/v1/employees')
        .send(employeeData)
        .expect(201);

      expect(employeeResponse.body.success).toBe(true);
      expect(employeeResponse.body.data.departmentId).toBe(departmentId);
      expect(employeeResponse.body.data.managerId).toBe(managerId);

      // Verify the complete setup
      const departmentCheck = await request(testApp)
        .get(`/api/v1/departments/${departmentId}`)
        .expect(200);

      expect(departmentCheck.body.data.managerId._id).toBe(managerId);
    });
  });
});
