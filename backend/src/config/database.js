/**
 * Database Configuration - PostgreSQL with Sequelize
 * Handles PostgreSQL connection setup following SOLID principles
 * Single Responsibility: Manages only database connectivity
 */

const { Sequelize } = require('sequelize');
const setupAssociations = require('../models/associations');

// Initialize Sequelize instance using connection string
const sequelize = new Sequelize(
  process.env.DB_CONNECTION_STRING || 'postgresql://postgres:postgres@localhost:5432/postgres',
  {
    dialect: 'postgres',
    logging: false,
    dialectOptions: {
      connectTimeout: 10000,
      socketTimeout: 10000,
      keepAlives: true,
      statement_timeout: 10000,
      ssl: 'require',
      application_name: 'lwms',
      // Force IPv4 for DNS resolution (workaround for IPv6 issues)
      native: true,
      parseInt8: true,
    },
    pool: {
      max: 10,
      min: 2,
      acquire: 30000,
      idle: 10000,
    },
  }
);

const connectDatabase = async () => {
  try {
    console.log('⏳ Attempting to connect to PostgreSQL...');
    console.log(`📍 Host: ${process.env.DB_HOST}`);
    console.log(`🔌 Port: ${process.env.DB_PORT}`);
    console.log(`📦 Database: ${process.env.DB_NAME}`);
    
    await sequelize.authenticate();
    console.log('✓ PostgreSQL Connected Successfully');

    // Setup model associations
    setupAssociations();
    console.log('✓ Model Associations Configured');

    // Sync all models
    await sequelize.sync({ alter: true });
    console.log('✓ Database Models Synchronized');

    return sequelize;
  } catch (error) {
    console.error('✗ Database Connection Failed:', error.message);
    console.error('Error Code:', error.code);
    console.error('Full Error:', error);
    process.exit(1);
  }
};

module.exports = {
  connectDatabase,
  sequelize,
};
