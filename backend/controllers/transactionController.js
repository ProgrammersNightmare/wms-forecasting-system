// backend/controllers/transactionController.js

const getTransactions = (req, res) => {
    res.json({ message: "Get all transactions" });
};

const createTransaction = (req, res) => {
    res.json({ message: "Create transaction" });
};

module.exports = {
    getTransactions,
    createTransaction
};