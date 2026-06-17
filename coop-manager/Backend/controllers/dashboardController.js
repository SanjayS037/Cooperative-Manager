const { executeQuery } = require('../config/database');

const getDashboardStats = async (req, res) => {
  try {
    const queries = [
      'SELECT COUNT(*) as totalCustomers FROM CUSTOMER',
      'SELECT COUNT(*) as totalAccounts FROM ACCOUNT',
      'SELECT COUNT(*) as totalLoans FROM LOAN',
      'SELECT COUNT(*) as totalTransactions FROM TRANSACTIONS',
      'SELECT COALESCE(SUM(Balance), 0) as totalDeposits FROM ACCOUNT WHERE Status = "Pending"',
      'SELECT COALESCE(SUM(LoanAmount), 0) as totalLoanAmount FROM LOAN WHERE Status = "Pending"',
      'SELECT COUNT(*) as activeAccounts FROM ACCOUNT WHERE Status = "Pending"',
      'SELECT COUNT(*) as activeLoans FROM LOAN WHERE Status = "Pending"',
      'SELECT COUNT(*) as totalBranches FROM BRANCH',
      'SELECT COALESCE(SUM(Amount), 0) as todayTransactions FROM TRANSACTIONS WHERE DATE(TransactionDate) = CURDATE()'
    ];

    const [
      customerResult,
      accountResult,
      loanResult,
      transactionResult,
      depositResult,
      loanAmountResult,
      activeAccountResult,
      activeLoanResult,
      branchResult,
      todayTransactionResult
    ] = await Promise.all(queries.map(query => executeQuery(query)));

    const stats = {
      totalCustomers: customerResult[0].totalCustomers,
      totalAccounts: accountResult[0].totalAccounts,
      totalLoans: loanResult[0].totalLoans,
      totalTransactions: transactionResult[0].totalTransactions,
      totalDeposits: parseFloat(depositResult[0].totalDeposits),
      totalLoanAmount: parseFloat(loanAmountResult[0].totalLoanAmount),
      activeAccounts: activeAccountResult[0].activeAccounts,
      activeLoans: activeLoanResult[0].activeLoans,
      totalBranches: branchResult[0].totalBranches,
      todayTransactions: parseFloat(todayTransactionResult[0].todayTransactions)
    };

    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch dashboard statistics',
      message: error.message
    });
  }
};

const getRecentTransactions = async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    const query = `
      SELECT t.TransactionID, t.AccountID, t.TransactionType, t.Amount, t.TransactionDate,
             a.AccountType,
             CONCAT(c.FirstName, ' ', c.LastName) AS CustomerName
      FROM TRANSACTIONS t
      LEFT JOIN ACCOUNT a ON t.AccountID = a.AccountID
      LEFT JOIN CUSTOMER c ON a.CustomerID = c.CustomerID
      ORDER BY t.TransactionDate DESC
      LIMIT ?
    `;
    
    const transactions = await executeQuery(query, [parseInt(limit)]);
    
    res.status(200).json({
      success: true,
      count: transactions.length,
      data: transactions
    });
  } catch (error) {
    console.error('Error fetching recent transactions:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch recent transactions',
      message: error.message
    });
  }
};

const getAccountTypeDistribution = async (req, res) => {
  try {
    const query = `
      SELECT AccountType, COUNT(*) as count, COALESCE(SUM(Balance), 0) as totalBalance
      FROM ACCOUNT
      WHERE Status = 'Pending'
      GROUP BY AccountType
    `;
    
    const distribution = await executeQuery(query);
    
    res.status(200).json({
      success: true,
      data: distribution
    });
  } catch (error) {
    console.error('Error fetching account type distribution:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch account type distribution',
      message: error.message
    });
  }
};

const getStatusDistribution = async (req, res) => {
  try {
    const query = `
      SELECT Status, COUNT(*) as count, COALESCE(SUM(LoanAmount), 0) as totalAmount
      FROM LOAN
      GROUP BY Status
    `;
    
    const distribution = await executeQuery(query);
    
    res.status(200).json({
      success: true,
      data: distribution
    });
  } catch (error) {
    console.error('Error fetching loan status distribution:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch loan status distribution',
      message: error.message
    });
  }
};

const getMonthlyTransactionStats = async (req, res) => {
  try {
    const { months = 12 } = req.query;
    
    const query = `
      SELECT 
        DATE_FORMAT(TransactionDate, '%Y-%m') as month,
        TransactionType,
        COUNT(*) as count,
        COALESCE(SUM(Amount), 0) as totalAmount
      FROM TRANSACTIONS
      WHERE TransactionDate >= DATE_SUB(CURDATE(), INTERVAL ? MONTH)
      GROUP BY DATE_FORMAT(TransactionDate, '%Y-%m'), TransactionType
      ORDER BY month DESC, TransactionType
    `;
    
    const stats = await executeQuery(query, [parseInt(months)]);
    
    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error fetching monthly transaction stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch monthly transaction statistics',
      message: error.message
    });
  }
};

const getTopCustomers = async (req, res) => {
  try {
    const { limit = 10, sortBy = 'balance' } = req.query;
    
    let orderByClause = '';
    if (sortBy === 'balance') {
      orderByClause = 'ORDER BY totalBalance DESC';
    } else if (sortBy === 'accounts') {
      orderByClause = 'ORDER BY accountCount DESC';
    } else {
      orderByClause = 'ORDER BY totalBalance DESC';
    }
    
    const query = `
      SELECT 
        c.CustomerID,
        CONCAT(c.FirstName, ' ', c.LastName) AS CustomerName,
        c.Email,
        COUNT(a.AccountID) as accountCount,
        COALESCE(SUM(a.Balance), 0) as totalBalance
      FROM CUSTOMER c
      LEFT JOIN ACCOUNT a ON c.CustomerID = a.CustomerID AND a.Status = 'Pending'
      GROUP BY c.CustomerID, c.FirstName, c.LastName, c.Email
      ${orderByClause}
      LIMIT ?
    `;
    
    const customers = await executeQuery(query, [parseInt(limit)]);
    
    res.status(200).json({
      success: true,
      count: customers.length,
      data: customers
    });
  } catch (error) {
    console.error('Error fetching top customers:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch top customers',
      message: error.message
    });
  }
};

module.exports = {
  getDashboardStats,
  getRecentTransactions,
  getAccountTypeDistribution,
  getStatusDistribution,
  getMonthlyTransactionStats,
  getTopCustomers
};
