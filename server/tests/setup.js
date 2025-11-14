// Test setup file

// Set test environment variables directly
process.env.NODE_ENV = 'test';
process.env.PORT = '4001';
process.env.DATABASE_URL = process.env.DATABASE_URL || 'postgresql://test:test@localhost:5432/test_db';
process.env.JWT_SECRET = 'test_jwt_secret_key_for_testing_only';
process.env.JWT_EXPIRE = '1h';
process.env.UPLOAD_PATH = './test_uploads';
process.env.MAX_FILE_SIZE = '10485760';

// Create uploads directory if it doesn't exist
const fs = require('fs');
const path = require('path');

const uploadDir = path.join(__dirname, '..', 'test_uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Clean up after tests
afterAll(async () => {
  // Clean up test uploads directory
  try {
    if (fs.existsSync(uploadDir)) {
      fs.rmSync(uploadDir, { recursive: true, force: true });
    }
  } catch (error) {
    console.error('Error cleaning up test uploads:', error);
  }
});
