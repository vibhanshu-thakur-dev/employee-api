# Employee API

A comprehensive, production-ready REST API for employee and department management built with Node.js, Express, TypeScript, and MongoDB.

## 🚀 Features

- **Complete CRUD Operations** for employees and departments
- **Role-based Authentication** (ADMIN, MANAGER, USER)
- **Advanced Filtering & Pagination** with text search
- **Soft Delete** functionality with restore capability
- **Bulk Operations** with transaction support
- **CSV Export** functionality
- **Comprehensive Statistics** and analytics
- **Idempotency Support** for safe retries
- **Request Validation** with Zod schemas
- **OpenAPI Documentation** with Swagger UI
- **Comprehensive Testing** with Jest
- **Docker Support** for easy deployment
- **Security Features** (rate limiting, CORS, sanitization)
- **Structured Logging** with Winston
- **Health Checks** for monitoring

## 🛠 Tech Stack

- **Node.js 20+** with TypeScript
- **Express 4+** for the web framework
- **MongoDB** with Mongoose ODM
- **JWT** for authentication
- **Zod** for validation
- **Winston** for logging
- **Jest** for testing
- **Swagger** for API documentation
- **Docker** for containerization

## 📋 Prerequisites

- Node.js 20+ 
- MongoDB (running locally or remotely)
- npm or yarn

## 🚀 Quick Start

### 1. Clone and Install

```bash
git clone <repository-url>
cd employee-api
npm install
```

### 2. Environment Setup

Copy the environment file and configure:

```bash
cp env.example .env
```

Edit `.env` with your configuration:

```env
NODE_ENV=development
PORT=4000
MONGO_URI=mongodb://localhost:27017/employee_api
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=1d
CORS_ORIGINS=http://localhost:3000
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100
LOG_LEVEL=info
```

### 3. Seed Database

```bash
npm run seed
```

This creates demo departments, employees, and auth users.

### 4. Start Development Server

```bash
npm run dev
```

The API will be available at `http://localhost:4000`

### 5. View Documentation

Visit `http://localhost:4000/docs` for interactive API documentation.

## 📚 API Documentation

### Authentication

All endpoints (except health checks and login) require authentication via JWT token.

**Demo Users:**
- `admin@example.com` (ADMIN) - Full access
- `manager@example.com` (MANAGER) - Employee management
- `user@example.com` (USER) - Read-only access
- Password for all: `Password@123`

### Base URL
```
http://localhost:4000/api/v1
```

### Authentication Endpoints

#### Login
```bash
curl -X POST http://localhost:4000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "Password@123"
  }'
```

#### Get Profile
```bash
curl -X GET http://localhost:4000/api/v1/auth/profile \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Employee Endpoints

#### Create Employee
```bash
curl -X POST http://localhost:4000/api/v1/employees \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.doe@example.com",
    "jobTitle": "Software Engineer",
    "departmentId": "DEPARTMENT_ID",
    "salary": 75000,
    "address": {
      "line1": "123 Main St",
      "city": "New York",
      "postcode": "10001",
      "country": "USA"
    }
  }'
```

#### Get Employees (with filtering)
```bash
curl -X GET "http://localhost:4000/api/v1/employees?search=john&departmentId=DEPT_ID&page=1&limit=20" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### Get Employee by ID
```bash
curl -X GET http://localhost:4000/api/v1/employees/EMPLOYEE_ID \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### Update Employee
```bash
curl -X PATCH http://localhost:4000/api/v1/employees/EMPLOYEE_ID \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John Updated",
    "salary": 80000
  }'
```

#### Delete Employee (Soft Delete)
```bash
curl -X DELETE http://localhost:4000/api/v1/employees/EMPLOYEE_ID \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### Restore Employee
```bash
curl -X POST http://localhost:4000/api/v1/employees/EMPLOYEE_ID/restore \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### Get Direct Reports
```bash
curl -X GET http://localhost:4000/api/v1/employees/EMPLOYEE_ID/direct-reports \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### Bulk Create Employees
```bash
curl -X POST http://localhost:4000/api/v1/employees/bulk \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "employees": [
      {
        "firstName": "Employee 1",
        "lastName": "Test",
        "email": "emp1@test.com",
        "jobTitle": "Developer",
        "departmentId": "DEPT_ID",
        "salary": 60000,
        "address": {
          "line1": "123 St",
          "city": "City",
          "postcode": "12345",
          "country": "USA"
        }
      }
    ],
    "atomic": true
  }'
```

#### Export Employees to CSV
```bash
curl -X GET "http://localhost:4000/api/v1/employees/export.csv?search=john" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -o employees.csv
```

#### Get Employee Statistics
```bash
curl -X GET http://localhost:4000/api/v1/employees/stats \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Department Endpoints

#### Create Department
```bash
curl -X POST http://localhost:4000/api/v1/departments \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Engineering",
    "code": "ENG",
    "description": "Software development department"
  }'
```

#### Get Departments
```bash
curl -X GET http://localhost:4000/api/v1/departments \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### Get Department by ID
```bash
curl -X GET http://localhost:4000/api/v1/departments/DEPARTMENT_ID \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### Update Department
```bash
curl -X PATCH http://localhost:4000/api/v1/departments/DEPARTMENT_ID \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Engineering Updated",
    "description": "Updated description"
  }'
```

#### Delete Department
```bash
curl -X DELETE http://localhost:4000/api/v1/departments/DEPARTMENT_ID \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### Update Department Manager
```bash
curl -X PATCH http://localhost:4000/api/v1/departments/DEPARTMENT_ID/manager \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "managerId": "EMPLOYEE_ID"
  }'
```

#### Get Department Statistics
```bash
curl -X GET http://localhost:4000/api/v1/departments/DEPARTMENT_ID/stats \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Health Check Endpoints

#### Health Check
```bash
curl -X GET http://localhost:4000/healthz
```

#### Readiness Check
```bash
curl -X GET http://localhost:4000/readiness
```

## 🔧 Development

### Available Scripts

```bash
# Development
npm run dev          # Start development server with hot reload
npm run build        # Build for production
npm run start        # Start production server

# Testing
npm run test         # Run tests
npm run test:watch   # Run tests in watch mode
npm run test:coverage # Run tests with coverage

# Code Quality
npm run lint         # Run ESLint
npm run lint:fix     # Fix ESLint issues
npm run format       # Format code with Prettier

# Database
npm run seed         # Seed database with demo data
```

### Project Structure

```
src/
├── config/          # Configuration files
├── controllers/     # Route controllers
├── docs/           # Swagger documentation
├── middleware/     # Express middleware
├── models/         # Mongoose models
├── repositories/   # Data access layer
├── routes/         # API routes
├── schemas/        # Zod validation schemas
├── scripts/        # Utility scripts
├── services/       # Business logic layer
├── tests/          # Test files
├── utils/          # Utility functions
└── index.ts        # Application entry point
```

## 🐳 Docker

### Using Docker Compose

```bash
# Start all services (including MongoDB)
docker-compose up -d

# View logs
docker-compose logs -f employee-api

# Stop services
docker-compose down
```

### Using Docker Only

```bash
# Build image
docker build -t employee-api .

# Run container (requires external MongoDB)
docker run -p 4000:4000 \
  -e MONGO_URI=mongodb://host.docker.internal:27017/employee_api \
  -e JWT_SECRET=your-secret-key \
  employee-api
```

## 🧪 Testing

The project includes comprehensive tests covering:

- Authentication flows
- Employee CRUD operations
- Department management
- Role-based access control
- Soft delete functionality
- Bulk operations
- Health checks

Run tests:

```bash
# Run all tests
npm test

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch
```

## 🔒 Security Features

- **JWT Authentication** with role-based access control
- **Rate Limiting** (100 requests per 15 minutes per IP)
- **CORS** protection with configurable origins
- **Helmet** for security headers
- **Input Sanitization** to prevent XSS and NoSQL injection
- **Request Validation** with Zod schemas
- **Soft Delete** to prevent data loss

## 📊 Monitoring

### Health Endpoints

- `/healthz` - Basic health check
- `/readiness` - Readiness check with database connectivity

### Logging

- Structured JSON logging with Winston
- Request ID tracking for debugging
- Response time headers
- Error tracking and reporting

## 🚀 Production Deployment

### Environment Variables

```env
NODE_ENV=production
PORT=4000
MONGO_URI=mongodb://your-mongo-host:27017/employee_api
JWT_SECRET=your-super-secure-secret-key
JWT_EXPIRES_IN=1d
CORS_ORIGINS=https://your-frontend-domain.com
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100
LOG_LEVEL=info
```

### Production Checklist

- [ ] Set secure JWT secret
- [ ] Configure CORS origins
- [ ] Set up MongoDB with authentication
- [ ] Configure rate limiting
- [ ] Set up monitoring and logging
- [ ] Enable HTTPS
- [ ] Set up backup strategy
- [ ] Configure load balancing (if needed)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:

- Check the API documentation at `/docs`
- Review the test files for usage examples
- Open an issue for bugs or feature requests

## 🔄 API Response Format

All API responses follow a consistent format:

### Success Response
```json
{
  "success": true,
  "data": { ... },
  "meta": { ... }  // For paginated responses
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error message",
  "code": "ERROR_CODE",
  "details": { ... },  // Optional
  "requestId": "uuid-v4-string"
}
```

---

**Happy coding! 🎉**
