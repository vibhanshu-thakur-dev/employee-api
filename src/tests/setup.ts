import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';

// Set test environment variables before any imports
process.env.NODE_ENV = 'test';
process.env.PORT = process.env.PORT || '4001';

let mongoServer: MongoMemoryServer;

beforeAll(async () => {
  // Close any existing connections
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  
  // Start in-memory MongoDB instance
  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();
  
  // Set MongoDB URI for tests
  process.env.MONGO_URI = mongoUri;
  
  // Connect to the in-memory database
  await mongoose.connect(mongoUri);
  
  // Create indexes after connection
  await createIndexes();
});

afterAll(async () => {
  // Close database connection
  await mongoose.connection.close();
  
  // Stop the in-memory MongoDB instance
  if (mongoServer) {
    await mongoServer.stop();
  }
});

beforeEach(async () => {
  // Clear all collections before each test
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    const collection = collections[key];
    await collection.deleteMany({});
  }
  
  // Recreate indexes after clearing collections
  await createIndexes();
});

async function createIndexes() {
  try {
    // Import models after environment is set
    const { Employee } = await import('../models/Employee');
    const { Department } = await import('../models/Department');
    
    // Create Employee text index
    await Employee.collection.createIndex({
      firstName: 'text',
      lastName: 'text',
      jobTitle: 'text',
      skills: 'text',
      tags: 'text',
    });
    
    // Create other Employee indexes
    await Employee.collection.createIndex({ email: 1 }, { unique: true });
    await Employee.collection.createIndex({ departmentId: 1 });
    await Employee.collection.createIndex({ managerId: 1 });
    await Employee.collection.createIndex({ status: 1 });
    await Employee.collection.createIndex({ deletedAt: 1 });
    
    // Create Department indexes
    await Department.collection.createIndex({ name: 1 }, { unique: true });
    await Department.collection.createIndex({ code: 1 }, { unique: true });
    await Department.collection.createIndex({ managerId: 1 });
  } catch (error) {
    // Indexes might already exist, ignore errors
    console.warn('Index creation warning:', error.message);
  }
}
