// Create a script backend/scripts/init-master-db.js
const { masterSequelize } = require('../src/config/database');
const { Tenant, Subscription } = require('../src/models/master');

async function init() {
  await masterSequelize.sync({ alter: true });
  console.log('Master DB initialized');
  process.exit(0);
}
init();