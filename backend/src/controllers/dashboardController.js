const { Op } = require('sequelize');

exports.getStats = async (req, res) => {
  try {
    // Get models from tenant database
    const { Inventory, Transaction, sequelize } = req.db;

    // Total inventory items - count all active items
    const totalItems = await Inventory.count({ 
      where: { is_active: true } 
    });
    
    // Total inventory value - sum of (quantity * unit_price)
    const [inventoryValueResult] = await sequelize.query(`
      SELECT COALESCE(SUM(quantity * unit_price), 0) as total_value 
      FROM inventory 
      WHERE is_active = true
    `);

    const totalValue = parseFloat(inventoryValueResult[0]?.total_value || 0);

    // Low stock count - items where quantity <= min_stock_level
    const [lowStockResult] = await sequelize.query(`
      SELECT COUNT(*) as count 
      FROM inventory 
      WHERE is_active = true 
      AND quantity <= min_stock_level
    `);
    
    const lowStockCount = parseInt(lowStockResult[0]?.count || 0);

    // Get actual low stock items with details
    const [lowStockItems] = await sequelize.query(`
      SELECT id, name, sku, quantity, min_stock_level, location 
      FROM inventory 
      WHERE is_active = true 
      AND quantity <= min_stock_level
      ORDER BY quantity ASC
      LIMIT 5
    `);

    // Today's transactions - count from midnight today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const todayTransactions = await Transaction.count({
      where: {
        created_at: {
          [Op.gte]: today
        }
      }
    });

    // Recent activity - last 10 transactions with details
    const [recentActivity] = await sequelize.query(`
      SELECT 
        t.id,
        t.type,
        t.quantity,
        t.created_at,
        t.receipt_number,
        i.name as item_name,
        i.id as item_id,
        u.username as user_name
      FROM transactions t
      JOIN inventory i ON t.inventory_id = i.id
      JOIN users u ON t.user_id = u.id
      ORDER BY t.created_at DESC
      LIMIT 10
    `);

    res.json({
      totalItems,
      totalValue,
      lowStockCount,
      lowStockItems: lowStockItems || [],
      todayTransactions,
      recentActivity: recentActivity || []
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};