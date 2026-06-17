const { executeQuery, executeStoredProcedure } = require('../config/database');

const depositMoney = async (req, res) => {
  try {
    const { AccountID, Amount } = req.body;
    
    const result = await executeStoredProcedure('deposit_money', [AccountID, Amount]);
    
    res.status(200).json({
      success: true,
      message: 'Deposit successful',
      data: result[0]
    });
  } catch (error) {
    console.error('Error processing deposit:', error);
    
    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(404).json({
        success: false,
        error: 'Account not found',
        message: 'The specified account does not exist'
      });
    }
    
    if (error.message && error.message.includes('minimum balance')) {
      return res.status(400).json({
        success: false,
        error: 'Transaction failed',
        message: error.message
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'Failed to process deposit',
      message: error.message
    });
  }
};

const withdrawMoney = async (req, res) => {
  try {
    const { AccountID, Amount } = req.body;
    
    const result = await executeStoredProcedure('withdraw_money', [AccountID, Amount]);
    
    res.status(200).json({
      success: true,
      message: 'Withdrawal successful',
      data: result[0]
    });
  } catch (error) {
    console.error('Error processing withdrawal:', error);
    
    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(404).json({
        success: false,
        error: 'Account not found',
        message: 'The specified account does not exist'
      });
    }
    
    if (error.message && error.message.includes('insufficient funds')) {
      return res.status(400).json({
        success: false,
        error: 'Insufficient funds',
        message: 'Account does not have sufficient balance for this withdrawal'
      });
    }
    
    if (error.message && error.message.includes('minimum balance')) {
      return res.status(400).json({
        success: false,
        error: 'Transaction failed',
        message: error.message
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'Failed to process withdrawal',
      message: error.message
    });
  }
};

const getTransactionHistory = async (req, res) => {
  try {
    const { AccountID } = req.params;
    const { page = 1, limit = 10, transactionType } = req.query;
    
    let whereClause = 'WHERE t.AccountID = ?';
    let queryParams = [AccountID];
    
    if (transactionType) {
      whereClause += ' AND t.TransactionType = ?';
      queryParams.push(transactionType);
    }
    
    const offset = (page - 1) * limit;
    
    const query = `
      SELECT t.TransactionID, t.AccountID, t.TransactionType, t.Amount, t.TransactionDate,
             a.AccountType,
             CONCAT(c.FirstName, ' ', c.LastName) AS CustomerName
      FROM TRANSACTIONS t
      LEFT JOIN ACCOUNT a ON t.AccountID = a.AccountID
      LEFT JOIN CUSTOMER c ON a.CustomerID = c.CustomerID
      ${whereClause}
      ORDER BY t.TransactionDate DESC
      LIMIT ? OFFSET ?
    `;
    
    const transactions = await executeQuery(query, [...queryParams, parseInt(limit), offset]);
    
    const countQuery = `
      SELECT COUNT(*) as total
      FROM TRANSACTIONS t
      ${whereClause}
    `;
    
    const countResult = await executeQuery(countQuery, queryParams);
    const total = countResult[0].total;
    
    res.status(200).json({
      success: true,
      data: transactions,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching transaction history:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch transaction history',
      message: error.message
    });
  }
};

const getAllTransactions = async (req, res) => {
  try {
    const { page = 1, limit = 10, transactionType, startDate, endDate } = req.query;
    
    let whereClause = 'WHERE 1=1';
    let queryParams = [];
    
    if (transactionType) {
      whereClause += ' AND t.TransactionType = ?';
      queryParams.push(transactionType);
    }
    
    if (startDate) {
      whereClause += ' AND t.TransactionDate >= ?';
      queryParams.push(startDate);
    }
    
    if (endDate) {
      whereClause += ' AND t.TransactionDate <= ?';
      queryParams.push(endDate);
    }
    
    const offset = (page - 1) * limit;
    
    const query = `
      SELECT t.TransactionID, t.AccountID, t.TransactionType, t.Amount, t.TransactionDate,
             a.AccountType,
             CONCAT(c.FirstName, ' ', c.LastName) AS CustomerName,
             b.BranchName
      FROM TRANSACTIONS t
      LEFT JOIN ACCOUNT a ON t.AccountID = a.AccountID
      LEFT JOIN CUSTOMER c ON a.CustomerID = c.CustomerID
      LEFT JOIN BRANCH b ON a.BranchID = b.BranchID
      ${whereClause}
      ORDER BY t.TransactionDate DESC
      LIMIT ? OFFSET ?
    `;
    
    const transactions = await executeQuery(query, [...queryParams, parseInt(limit), offset]);
    
    const countQuery = `
      SELECT COUNT(*) as total
      FROM TRANSACTIONS t
      ${whereClause}
    `;
    
    const countResult = await executeQuery(countQuery, queryParams);
    const total = countResult[0].total;
    
    res.status(200).json({
      success: true,
      data: transactions,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching all transactions:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch transactions',
      message: error.message
    });
  }
};

const getAccountBalance = async (req, res) => {
  try {
    const { AccountID } = req.params;
    
    const query = `
      SELECT AccountID, Balance, AccountType, Status
      FROM ACCOUNT
      WHERE AccountID = ?
    `;
    
    const accounts = await executeQuery(query, [AccountID]);
    
    if (accounts.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Account not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: accounts[0]
    });
  } catch (error) {
    console.error('Error fetching account balance:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch account balance',
      message: error.message
    });
  }
};

module.exports = {
  depositMoney,
  withdrawMoney,
  getTransactionHistory,
  getAllTransactions,
  getAccountBalance
};
