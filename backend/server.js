require('dotenv').config();
const { app, initializeApp } = require('./src/app');

const PORT = process.env.PORT || 5000;

// Initialize app (databases, models, middleware) then start server
initializeApp()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🔗 Platform Domain: ${process.env.PLATFORM_DOMAIN || 'localhost'}`);
      console.log(`🐍 Python Service: ${process.env.PYTHON_SERVICE_URL || 'http://localhost:5001'}`);
      console.log(`\n📚 Available Endpoints:`);
      console.log(`   Platform: http://localhost:${PORT}/api/platform`);
      console.log(`   Public:   http://localhost:${PORT}/api/public`);
      console.log(`   Health:   http://localhost:${PORT}/api/health`);
      console.log(`   Debug:    http://localhost:${PORT}/api/debug/tenant`);
    });
  })
  .catch(err => {
    console.error('❌ Failed to start server:', err);
    
    // Provide helpful error messages for common issues
    if (err.name === 'SequelizeConnectionError' || err.name === 'SequelizeAccessDeniedError') {
      console.error('\n💡 Database Connection Error:');
      console.error('   Please check your .env file configuration:');
      console.error('   - MASTER_DB_HOST, MASTER_DB_NAME, MASTER_DB_USER, MASTER_DB_PASSWORD');
      console.error('   - DB_HOST, DB_NAME, DB_USER, DB_PASSWORD');
      console.error('\n   Ensure MySQL is running:');
      console.error('   $ sudo systemctl start mysql  (Linux)');
      console.error('   $ brew services start mysql   (Mac)');
    }
    
    if (err.message && err.message.includes('Unknown database')) {
      const dbName = err.message.match(/'([^']+)'/)?.[1] || 'unknown';
      console.error(`\n💡 Database '${dbName}' does not exist.`);
      console.error('   Create it with:');
      console.error(`   CREATE DATABASE ${dbName};`);
    }
    
    if (err.code === 'ECONNREFUSED') {
      console.error('\n💡 Cannot connect to MySQL server.');
      console.error('   Is MySQL running on the specified host and port?');
    }
    
    process.exit(1);
  });

// Graceful shutdown handlers
process.on('SIGTERM', () => {
  console.log('👋 SIGTERM received. Shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('👋 SIGINT received. Shutting down gracefully...');
  process.exit(0);
});