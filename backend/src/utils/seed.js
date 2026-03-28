require('dotenv').config();
const { sequelize, User, Inventory } = require('../models');

const seedDatabase = async () => {
  try {
    await sequelize.sync({ force: true });
    console.log('✅ Database synced');

    // Create admin user
    const admin = await User.create({
      username: 'admin',
      email: 'admin@example.com',
      password: 'password',
      role: 'Admin',
      department: 'Management',
      phone: '+1234567890'
    });
    console.log('✅ Admin user created');

    // Create manager user
    await User.create({
      username: 'manager',
      email: 'manager@example.com',
      password: 'password',
      role: 'Manager',
      department: 'Operations',
      phone: '+1234567891'
    });
    console.log('✅ Manager user created');

    // Create staff user
    await User.create({
      username: 'staff',
      email: 'staff@example.com',
      password: 'password',
      role: 'Staff',
      department: 'Warehouse',
      phone: '+1234567892'
    });
    console.log('✅ Staff user created');

    // Create content creator user
    await User.create({
      username: 'content',
      email: 'content@example.com',
      password: 'password',
      role: 'ContentCreator',
      department: 'Marketing',
      phone: '+1234567893'
    });
    console.log('✅ Content Creator user created');

    // Create HR user
    await User.create({
      username: 'hr',
      email: 'hr@example.com',
      password: 'password',
      role: 'HR',
      department: 'Human Resources',
      phone: '+1234567894'
    });
    console.log('✅ HR user created');

    // Create sample inventory
    const sampleItems = [
      { name: 'Laptop Dell XPS 13', sku: 'LAP-DEL-001', quantity: 25, unit_price: 999.99, location: 'Warehouse A - Shelf 1' },
      { name: 'Wireless Mouse', sku: 'ACC-MOU-001', quantity: 150, unit_price: 29.99, location: 'Warehouse A - Shelf 2' },
      { name: 'Mechanical Keyboard', sku: 'ACC-KEY-001', quantity: 8, unit_price: 149.99, location: 'Warehouse A - Shelf 2' },
      { name: '27" Monitor 4K', sku: 'MON-4K-001', quantity: 45, unit_price: 399.99, location: 'Warehouse B - Shelf 1' },
      { name: 'USB-C Hub', sku: 'ACC-HUB-001', quantity: 5, unit_price: 79.99, location: 'Warehouse A - Shelf 3' },
    ];

    for (const item of sampleItems) {
      await Inventory.create(item);
    }
    console.log('✅ Sample inventory created');

    console.log('\n🎉 Database seeded successfully!');
    console.log('\nDefault credentials:');
    console.log('  Admin: admin@example.com / password');
    console.log('  Manager: manager@example.com / password');
    console.log('  Staff: staff@example.com / password');
    console.log('  ContentCreator: content@example.com / password');
    console.log('  HR: hr@example.com / password');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

seedDatabase();