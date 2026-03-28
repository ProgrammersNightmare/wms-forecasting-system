const { Inventory, Transaction, sequelize } = require('../models');
const { Op } = require('sequelize');
const PDFDocument = require('pdfkit');
const ExcelJS = require('exceljs');

exports.getInventoryReport = async (req, res) => {
  try {
    const inventory = await Inventory.findAll({
      where: { is_active: true },
      order: [['name', 'ASC']]
    });

    const totalValue = inventory.reduce((sum, item) => 
      sum + (item.quantity * item.unit_price), 0
    );

    res.json({
      generated_at: new Date(),
      summary: {
        total_items: inventory.length,
        total_value: totalValue,
        low_stock_items: inventory.filter(i => i.quantity <= i.min_stock_level).length
      },
      data: inventory
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getTransactionReport = async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    
    const whereClause = {};
    if (start_date && end_date) {
      whereClause.created_at = {
        [Op.between]: [new Date(start_date), new Date(end_date)]
      };
    }

    const transactions = await Transaction.findAll({
      where: whereClause,
      include: [
        { model: Inventory, attributes: ['name', 'sku'] },
        { model: User, attributes: ['username'] }
      ],
      order: [['created_at', 'DESC']]
    });

    res.json({
      generated_at: new Date(),
      period: { start_date, end_date },
      count: transactions.length,
      data: transactions
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Download PDF Report
exports.downloadPDF = async (req, res) => {
  try {
    const { type } = req.params;
    const doc = new PDFDocument();
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=${type}_report_${Date.now()}.pdf`);
    
    doc.pipe(res);

    // Header
    doc.fontSize(20).text('WMS Report', 50, 50);
    doc.fontSize(12).text(`Generated: ${new Date().toLocaleString()}`, 50, 80);
    doc.moveDown();

    if (type === 'inventory') {
      const inventory = await Inventory.findAll({ where: { is_active: true } });
      
      doc.fontSize(16).text('Inventory Report', 50, 120);
      doc.moveDown();
      
      inventory.forEach((item, index) => {
        doc.fontSize(10).text(
          `${index + 1}. ${item.name} (SKU: ${item.sku}) - Qty: ${item.quantity} - $${item.unit_price}`,
          50,
          150 + (index * 20)
        );
      });
    } else if (type === 'transactions') {
      const transactions = await Transaction.findAll({
        include: [Inventory],
        limit: 100
      });
      
      doc.fontSize(16).text('Transaction Report', 50, 120);
      doc.moveDown();
      
      transactions.forEach((t, index) => {
        doc.fontSize(10).text(
          `${index + 1}. ${t.type} - ${t.Inventory.name} - Qty: ${t.quantity} - ${t.created_at.toLocaleDateString()}`,
          50,
          150 + (index * 20)
        );
      });
    }

    doc.end();
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Download Excel Report
exports.downloadExcel = async (req, res) => {
  try {
    const { type } = req.params;
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet(type === 'inventory' ? 'Inventory' : 'Transactions');

    if (type === 'inventory') {
      const inventory = await Inventory.findAll({ where: { is_active: true } });
      
      worksheet.columns = [
        { header: 'ID', key: 'id', width: 10 },
        { header: 'Name', key: 'name', width: 30 },
        { header: 'SKU', key: 'sku', width: 20 },
        { header: 'Quantity', key: 'quantity', width: 12 },
        { header: 'Unit Price', key: 'unit_price', width: 12 },
        { header: 'Location', key: 'location', width: 20 },
        { header: 'Value', key: 'value', width: 15 }
      ];

      inventory.forEach(item => {
        worksheet.addRow({
          ...item.toJSON(),
          value: item.quantity * item.unit_price
        });
      });
    } else {
      const transactions = await Transaction.findAll({
        include: [Inventory, User],
        limit: 1000
      });
      
      worksheet.columns = [
        { header: 'Date', key: 'date', width: 20 },
        { header: 'Type', key: 'type', width: 10 },
        { header: 'Item', key: 'item', width: 30 },
        { header: 'Quantity', key: 'quantity', width: 12 },
        { header: 'User', key: 'user', width: 20 },
        { header: 'Receipt', key: 'receipt', width: 20 }
      ];

      transactions.forEach(t => {
        worksheet.addRow({
          date: t.created_at.toLocaleString(),
          type: t.type,
          item: t.Inventory?.name,
          quantity: t.quantity,
          user: t.User?.username,
          receipt: t.receipt_number
        });
      });
    }

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=${type}_report_${Date.now()}.xlsx`);
    
    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Upload CSV/Excel
exports.uploadBatch = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(req.file.buffer);
    
    const worksheet = workbook.getWorksheet(1);
    const results = { success: [], errors: [] };

    worksheet.eachRow(async (row, rowNumber) => {
      if (rowNumber === 1) return; // Skip header
      
      try {
        const [name, sku, quantity, unit_price, location] = row.values.slice(1);
        
        await Inventory.create({
          name,
          sku,
          quantity: parseInt(quantity) || 0,
          unit_price: parseFloat(unit_price) || 0,
          location: location || 'Unknown'
        });
        
        results.success.push({ row: rowNumber, sku });
      } catch (error) {
        results.errors.push({ row: rowNumber, error: error.message });
      }
    });

    res.json({
      message: 'Batch upload completed',
      results
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};