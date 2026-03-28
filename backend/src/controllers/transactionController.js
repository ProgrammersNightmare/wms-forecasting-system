const { v4: uuidv4 } = require('uuid');
const { Transaction, Inventory, User, sequelize } = require('../models');  // Import sequelize here

exports.getAll = async (req, res) => {
  try {
    const transactions = await Transaction.findAll({
      include: [
        { 
          model: Inventory, 
          as: 'Inventory',
          attributes: ['name', 'sku'] 
        },
        { 
          model: User, 
          as: 'User',
          attributes: ['username'] 
        }
      ],
      order: [['created_at', 'DESC']] 
    });

    if (!transactions) {
      return res.json([]);
    }

    const formatted = transactions.map(t => {
      const data = t.toJSON();
      return {
        id: data.id,
        inventory_id: data.inventory_id,
        item_name: data.Inventory?.name || 'Unknown Item',
        sku: data.Inventory?.sku || 'N/A',
        user_id: data.user_id,
        user_name: data.User?.username || 'System',
        type: data.type,
        quantity: data.quantity,
        reference: data.reference,
        notes: data.notes,
        receipt_number: data.receipt_number,
        created_at: data.createdAt || data.created_at
      };
    });

    res.json(formatted);
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error while fetching transactions', 
      error: error.message 
    });
  }
};

exports.create = async (req, res) => {
  let transaction;  // This is the Sequelize transaction object
  
  try {
    const { inventory_id, type, quantity, reference, notes } = req.body;
    
    // Use imported sequelize, not req.db.sequelize
    transaction = await sequelize.transaction();
    
    const item = await Inventory.findByPk(inventory_id, { transaction });
    if (!item) {
      await transaction.rollback();
      return res.status(404).json({ message: 'Inventory item not found' });
    }

    const previousQuantity = item.quantity;
    let newQuantity;

    if (type === 'IN') {
      newQuantity = previousQuantity + parseInt(quantity);
    } else if (type === 'OUT') {
      if (previousQuantity < parseInt(quantity)) {
        await transaction.rollback();
        return res.status(400).json({ message: 'Insufficient stock' });
      }
      newQuantity = previousQuantity - parseInt(quantity);
    } else {
      await transaction.rollback();
      return res.status(400).json({ message: 'Invalid transaction type. Use IN or OUT' });
    }

    await item.update({ quantity: newQuantity }, { transaction });

    const receiptNumber = `RCP-${uuidv4().split('-')[0].toUpperCase()}`;

    const trans = await Transaction.create({
      inventory_id,
      user_id: req.user.id,
      type,
      quantity: parseInt(quantity),
      reference,
      notes,
      receipt_number: receiptNumber,
      previous_quantity: previousQuantity,
      new_quantity: newQuantity
    }, { transaction });

    await transaction.commit();

    res.status(201).json({
      ...trans.toJSON(),
      item_name: item.name,
      receipt: {
        number: receiptNumber,
        date: new Date().toISOString(),
        item: item.name,
        sku: item.sku,
        type,
        quantity: parseInt(quantity),
        unit_price: item.unit_price,
        total_value: parseInt(quantity) * item.unit_price,
        previous_stock: previousQuantity,
        new_stock: newQuantity,
        processed_by: req.user.username
      }
    });
  } catch (error) {
    if (transaction) await transaction.rollback();
    console.error('Create transaction error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getReceipt = async (req, res) => {
  try {
    const { receiptNumber } = req.params;
    
    const transaction = await Transaction.findOne({
      where: { receipt_number: receiptNumber },
      include: [
        { model: Inventory, as: 'Inventory', attributes: ['name', 'sku', 'unit_price'] },
        { model: User, as: 'User', attributes: ['username'] }
      ]
    });

    if (!transaction) {
      return res.status(404).json({ message: 'Receipt not found' });
    }

    const data = transaction.toJSON();

    res.json({
      receipt_number: data.receipt_number,
      date: data.createdAt || data.created_at,
      item: data.Inventory?.name || 'Unknown',
      sku: data.Inventory?.sku || 'N/A',
      type: data.type,
      quantity: data.quantity,
      unit_price: data.Inventory?.unit_price || 0,
      total_value: data.quantity * (data.Inventory?.unit_price || 0),
      previous_stock: data.previous_quantity,
      new_stock: data.new_quantity,
      reference: data.reference,
      notes: data.notes,
      processed_by: data.User?.username || 'Unknown'
    });
  } catch (error) {
    console.error('Get receipt error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};