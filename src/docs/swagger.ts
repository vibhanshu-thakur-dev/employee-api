import swaggerJsdoc from 'swagger-jsdoc';
import { envConfig } from '../config/env';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Employee API',
      version: '1.0.0',
      description: 'A comprehensive REST API for employee and department management',
      contact: {
        name: 'Employee API Team',
        email: 'support@employee-api.com',
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT',
      },
    },
    servers: [
      {
        url: `http://localhost:${envConfig.PORT}`,
        description: 'Development server',
      },
    ],
    components: {
      schemas: {
        Error: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false,
            },
            message: {
              type: 'string',
              example: 'Error message',
            },
            code: {
              type: 'string',
              example: 'ERROR_CODE',
            },
            details: {
              type: 'object',
              description: 'Additional error details',
            },
            requestId: {
              type: 'string',
              example: 'uuid-v4-string',
            },
          },
        },
        SuccessResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true,
            },
            data: {
              type: 'object',
              description: 'Response data',
            },
            meta: {
              type: 'object',
              description: 'Pagination metadata',
              properties: {
                page: {
                  type: 'integer',
                  example: 1,
                },
                limit: {
                  type: 'integer',
                  example: 20,
                },
                totalPages: {
                  type: 'integer',
                  example: 5,
                },
                totalItems: {
                  type: 'integer',
                  example: 100,
                },
                hasNext: {
                  type: 'boolean',
                  example: true,
                },
                hasPrev: {
                  type: 'boolean',
                  example: false,
                },
              },
            },
          },
        },
        Employee: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              example: '507f1f77bcf86cd799439011',
            },
            firstName: {
              type: 'string',
              example: 'John',
            },
            lastName: {
              type: 'string',
              example: 'Doe',
            },
            email: {
              type: 'string',
              format: 'email',
              example: 'john.doe@example.com',
            },
            phone: {
              type: 'string',
              example: '+1234567890',
            },
            jobTitle: {
              type: 'string',
              example: 'Software Engineer',
            },
            departmentId: {
              type: 'string',
              example: '507f1f77bcf86cd799439012',
            },
            managerId: {
              type: 'string',
              example: '507f1f77bcf86cd799439013',
            },
            salary: {
              type: 'number',
              example: 75000,
            },
            skills: {
              type: 'array',
              items: {
                type: 'string',
              },
              example: ['JavaScript', 'TypeScript', 'Node.js'],
            },
            tags: {
              type: 'array',
              items: {
                type: 'string',
              },
              example: ['senior', 'backend'],
            },
            status: {
              type: 'string',
              enum: ['active', 'on_leave', 'terminated'],
              example: 'active',
            },
            address: {
              type: 'object',
              properties: {
                line1: {
                  type: 'string',
                  example: '123 Main St',
                },
                line2: {
                  type: 'string',
                  example: 'Apt 4B',
                },
                city: {
                  type: 'string',
                  example: 'New York',
                },
                state: {
                  type: 'string',
                  example: 'NY',
                },
                postcode: {
                  type: 'string',
                  example: '10001',
                },
                country: {
                  type: 'string',
                  example: 'USA',
                },
              },
            },
            hireDate: {
              type: 'string',
              format: 'date-time',
              example: '2023-01-15T00:00:00.000Z',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              example: '2023-01-15T00:00:00.000Z',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              example: '2023-01-15T00:00:00.000Z',
            },
          },
        },
        Department: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              example: '507f1f77bcf86cd799439012',
            },
            name: {
              type: 'string',
              example: 'Engineering',
            },
            code: {
              type: 'string',
              example: 'ENG',
            },
            description: {
              type: 'string',
              example: 'Software development and engineering department',
            },
            managerId: {
              type: 'string',
              example: '507f1f77bcf86cd799439013',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              example: '2023-01-15T00:00:00.000Z',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              example: '2023-01-15T00:00:00.000Z',
            },
          },
        },
      },
    },
    tags: [
      {
        name: 'Health',
        description: 'Health check endpoints',
      },
      {
        name: 'Auth',
        description: 'Authentication endpoints',
      },
      {
        name: 'Employees',
        description: 'Employee management endpoints',
      },
      {
        name: 'Departments',
        description: 'Department management endpoints',
      },
    ],
  },
  apis: ['./src/routes/*.ts'], // Path to the API docs
};

export const swaggerSpec = swaggerJsdoc(options);
