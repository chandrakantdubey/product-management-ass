const pool = require('../config/database');
const fs = require('fs');
const path = require('path');
const seedDatabase = require('./seed');

async function initializeDatabase() {
  try {
    console.log('Checking database tables...');
    
    // Check if tables exist
    const tablesExist = await checkTablesExist();
    
    if (tablesExist) {
      console.log('Database tables already exist, skipping initialization...');
    } else {
      console.log('Database tables not found, initializing...');
      
      // Read and execute schema.sql
      const schemaPath = path.join(__dirname, 'schema.sql');
      const schema = fs.readFileSync(schemaPath, 'utf8');
      
      await pool.query(schema);
      console.log('Database initialized successfully!');
    }
    
    // Seed database with sample data
    await seedDatabase();
    
  } catch (error) {
    // Ignore trigger already exists errors
    if (error.code === '42710') {
      console.log('Database triggers already exist, continuing...');
    } else {
      console.error('Error initializing database:', error);
      throw error;
    }
  }
}

async function checkTablesExist() {
  const query = `
    SELECT COUNT(*) as count 
    FROM information_schema.tables 
    WHERE table_schema = 'public' 
    AND table_name IN ('users', 'categories', 'products')
  `;
  
  const result = await pool.query(query);
  return parseInt(result.rows[0].count) === 3;
}

module.exports = initializeDatabase;
