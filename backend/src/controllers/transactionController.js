const { Transaction, Inventory, User, sequelize } = require('../models');

exports.getAll = async (req, res) => {
  try {
    const transactions = await Transaction.findAll({
      include: [
        { model: Inventory, attributes: ['name', 'sku'] },
        { model: User, attributes: ['username'] }
      ],
      order: [['created_at', 'DESC']]
    });

    const formatted = transactions.map(t => ({
      id: t.id,
      inventory_id: t.inventory_id,
      item_name: t.Inventory.name,
      sku: t.Inventory.sku,
      user_id: t.user_id,
      user_name: t.User.username,
      type: t.type,
      quantity: t.quantity,
      reference: t.reference,
      notes: t.notes,
      created_at: t.created_at
    }));

    res.json(formatted);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.create = async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    const { inventory_id, type, quantity, reference, notes } = req.body;
    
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
    }

    // Update inventory
    await item.update({ quantity: newQuantity }, { transaction });

    // Create transaction record
    const trans = await Transaction.create({
      inventory_id,
      user_id: req.user.id,
      type,
      quantity: parseInt(quantity),
      reference,
      notes,
      previous_quantity: previousQuantity,
      new_quantity: newQuantity
    }, { transaction });

    await transaction.commit();

    res.status(201).json({
      ...trans.toJSON(),
      item_name: item.name
    });
  } catch (error) {
    await transaction.rollback();
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};