const sequelize = require('../config/database'); // Use the connection you sent me
const ARIMA = require('arima'); 

exports.getForecast = async (req, res) => {
  try {
    // We will look for 'item' and 'store' which are the columns in your Kaggle data
    const { itemId, storeId } = req.query; 

    // 1. Query the Kaggle data you imported into MySQL
    // Note: Replace 'historical_sales' with the actual table name you used in Workbench
    const [history] = await sequelize.query(
      `SELECT sales FROM historical_sales 
       WHERE item = :item AND store = :store 
       ORDER BY date ASC`,
      {
        replacements: { item: itemId || 1, store: storeId || 1 }
      }
    );

    // 2. Prepare the time series
    const timeSeries = history.map(row => parseFloat(row.sales));

    if (timeSeries.length < 30) {
      return res.status(400).json({ 
        message: "Not enough historical data in MySQL for this item/store." 
      });
    }

    // 3. Train ARIMA
    // For 5 years of data, (1, 1, 1) is a strong starting point
    const arima = new ARIMA({ p: 1, d: 1, q: 1, verbose: false });
    arima.train(timeSeries);
    
    // Predict next 30 days
    const [pred, conf] = arima.predict(30);

    // 4. Return the "Intelligence" to the Frontend
    res.json({
      success: true,
      itemId,
      storeId,
      totalHistoricalPoints: timeSeries.length,
      forecast: pred,
      confidence: conf
    });

  } catch (error) {
    console.error("Intelligence Error:", error);
    res.status(500).json({ message: "Failed to generate forecast: " + error.message });
  }
};