import { connectDatabase, disconnectDatabase } from '../config/database';
import { Department } from '../models/Department';
import { Employee } from '../models/Employee';
import logger from '../config/logger';

const departments = [
  {
    name: 'Engineering',
    code: 'ENG',
    description: 'Software development and engineering department',
  },
  {
    name: 'Human Resources',
    code: 'HR',
    description: 'Human resources and talent management',
  },
  {
    name: 'Marketing',
    code: 'MKT',
    description: 'Marketing and communications department',
  },
  {
    name: 'Finance',
    code: 'FIN',
    description: 'Financial planning and accounting',
  },
  {
    name: 'Sales',
    code: 'SALES',
    description: 'Sales and business development',
  },
];

const employees = [
  {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    phone: '+1234567890',
    jobTitle: 'Senior Software Engineer',
    salary: 95000,
    skills: ['JavaScript', 'TypeScript', 'Node.js', 'React'],
    tags: ['senior', 'backend', 'lead'],
    address: {
      line1: '123 Main St',
      line2: 'Apt 4B',
      city: 'New York',
      state: 'NY',
      postcode: '10001',
      country: 'USA',
    },
    hireDate: new Date('2022-01-15'),
    status: 'active',
  },
  {
    firstName: 'Jane',
    lastName: 'Smith',
    email: 'jane.smith@example.com',
    phone: '+1234567891',
    jobTitle: 'Product Manager',
    salary: 110000,
    skills: ['Product Management', 'Agile', 'Scrum', 'Analytics'],
    tags: ['senior', 'product', 'lead'],
    address: {
      line1: '456 Oak Ave',
      city: 'San Francisco',
      state: 'CA',
      postcode: '94102',
      country: 'USA',
    },
    hireDate: new Date('2021-06-01'),
    status: 'active',
  },
  {
    firstName: 'Mike',
    lastName: 'Johnson',
    email: 'mike.johnson@example.com',
    phone: '+1234567892',
    jobTitle: 'Software Engineer',
    salary: 75000,
    skills: ['Python', 'Django', 'PostgreSQL', 'AWS'],
    tags: ['mid-level', 'backend'],
    address: {
      line1: '789 Pine St',
      city: 'Seattle',
      state: 'WA',
      postcode: '98101',
      country: 'USA',
    },
    hireDate: new Date('2023-03-10'),
    status: 'active',
  },
  {
    firstName: 'Sarah',
    lastName: 'Williams',
    email: 'sarah.williams@example.com',
    phone: '+1234567893',
    jobTitle: 'UX Designer',
    salary: 85000,
    skills: ['Figma', 'Sketch', 'User Research', 'Prototyping'],
    tags: ['design', 'ux'],
    address: {
      line1: '321 Elm St',
      city: 'Austin',
      state: 'TX',
      postcode: '73301',
      country: 'USA',
    },
    hireDate: new Date('2022-09-15'),
    status: 'active',
  },
  {
    firstName: 'David',
    lastName: 'Brown',
    email: 'david.brown@example.com',
    phone: '+1234567894',
    jobTitle: 'DevOps Engineer',
    salary: 90000,
    skills: ['Docker', 'Kubernetes', 'AWS', 'Terraform'],
    tags: ['devops', 'infrastructure'],
    address: {
      line1: '654 Maple Dr',
      city: 'Denver',
      state: 'CO',
      postcode: '80202',
      country: 'USA',
    },
    hireDate: new Date('2022-11-20'),
    status: 'active',
  },
  {
    firstName: 'Lisa',
    lastName: 'Davis',
    email: 'lisa.davis@example.com',
    phone: '+1234567895',
    jobTitle: 'HR Manager',
    salary: 80000,
    skills: ['Recruitment', 'Employee Relations', 'HRIS', 'Compliance'],
    tags: ['hr', 'management'],
    address: {
      line1: '987 Cedar Ln',
      city: 'Chicago',
      state: 'IL',
      postcode: '60601',
      country: 'USA',
    },
    hireDate: new Date('2021-08-01'),
    status: 'active',
  },
  {
    firstName: 'Tom',
    lastName: 'Wilson',
    email: 'tom.wilson@example.com',
    phone: '+1234567896',
    jobTitle: 'Marketing Specialist',
    salary: 65000,
    skills: ['Digital Marketing', 'SEO', 'Content Creation', 'Analytics'],
    tags: ['marketing', 'digital'],
    address: {
      line1: '147 Birch St',
      city: 'Boston',
      state: 'MA',
      postcode: '02101',
      country: 'USA',
    },
    hireDate: new Date('2023-01-10'),
    status: 'active',
  },
  {
    firstName: 'Amy',
    lastName: 'Taylor',
    email: 'amy.taylor@example.com',
    phone: '+1234567897',
    jobTitle: 'Financial Analyst',
    salary: 70000,
    skills: ['Financial Modeling', 'Excel', 'SQL', 'Budgeting'],
    tags: ['finance', 'analysis'],
    address: {
      line1: '258 Spruce Ave',
      city: 'Miami',
      state: 'FL',
      postcode: '33101',
      country: 'USA',
    },
    hireDate: new Date('2022-05-15'),
    status: 'active',
  },
  {
    firstName: 'Chris',
    lastName: 'Anderson',
    email: 'chris.anderson@example.com',
    phone: '+1234567898',
    jobTitle: 'Sales Representative',
    salary: 60000,
    skills: ['Sales', 'CRM', 'Lead Generation', 'Negotiation'],
    tags: ['sales', 'customer-facing'],
    address: {
      line1: '369 Willow Way',
      city: 'Phoenix',
      state: 'AZ',
      postcode: '85001',
      country: 'USA',
    },
    hireDate: new Date('2023-02-01'),
    status: 'active',
  },
  {
    firstName: 'Emma',
    lastName: 'Garcia',
    email: 'emma.garcia@example.com',
    phone: '+1234567899',
    jobTitle: 'Junior Developer',
    salary: 55000,
    skills: ['JavaScript', 'HTML', 'CSS', 'Git'],
    tags: ['junior', 'frontend'],
    address: {
      line1: '741 Poplar St',
      city: 'Portland',
      state: 'OR',
      postcode: '97201',
      country: 'USA',
    },
    hireDate: new Date('2023-07-01'),
    status: 'active',
  },
];

const seedDatabase = async (): Promise<void> => {
  try {
    logger.info('Starting database seeding...');

    // Connect to database
    await connectDatabase();

    // Clear existing data
    await Employee.deleteMany({});
    await Department.deleteMany({});
    logger.info('Cleared existing data');

    // Create departments
    const createdDepartments = await Department.insertMany(departments);
    logger.info(`Created ${createdDepartments.length} departments`);

    // Create employees with department assignments
    const employeesWithDepartments = employees.map((employee, index) => {
      const departmentIndex = index % createdDepartments.length;
      return {
        ...employee,
        departmentId: createdDepartments[departmentIndex]._id,
      };
    });

    // Assign managers (first employee in each department becomes manager)
    const employeesWithManagers = employeesWithDepartments.map((employee, index) => {
      const departmentIndex = index % createdDepartments.length;
      const department = createdDepartments[departmentIndex];
      
      // First employee in department becomes manager
      if (index < createdDepartments.length) {
        return employee;
      }
      
      // Other employees get assigned to first employee in their department as manager
      const managerIndex = departmentIndex;
      const manager = employeesWithDepartments[managerIndex];
      return {
        ...employee,
        managerId: manager ? (manager as any)._id : undefined,
      };
    });

    const createdEmployees = await Employee.insertMany(employeesWithManagers);
    logger.info(`Created ${createdEmployees.length} employees`);

    // Update departments with managers
    for (let i = 0; i < createdDepartments.length; i++) {
      const department = createdDepartments[i];
      const manager = createdEmployees[i];
      
      if (department && manager) {
        await Department.findByIdAndUpdate(department._id, {
          managerId: manager._id,
        });
      }
    }

    logger.info('Database seeding completed successfully!');
    logger.info('Demo users available:');
    logger.info('  - admin@example.com (ADMIN)');
    logger.info('  - manager@example.com (MANAGER)');
    logger.info('  - user@example.com (USER)');
    logger.info('  Password for all: Password@123');

  } catch (error) {
    logger.error('Database seeding failed:', error);
    throw error;
  } finally {
    await disconnectDatabase();
  }
};

// Run seeding if this file is executed directly
if (require.main === module) {
  seedDatabase()
    .then(() => {
      logger.info('Seeding completed');
      process.exit(0);
    })
    .catch((error) => {
      logger.error('Seeding failed:', error);
      process.exit(1);
    });
}

export { seedDatabase };
