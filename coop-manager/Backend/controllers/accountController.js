const { executeQuery, executeStoredProcedure } = require('../config/database');

const createAccount = async (req, res) => {
  try {
    const { CustomerID, BranchID, AccountType, Balance = 0 } = req.body;
    
    const result = await executeStoredProcedure('create_account', [
  CustomerID,
  BranchID,
  AccountType,
  Balance,
]);
    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      data: result[0][0]
    });
  } catch (error) {
    console.error('Error creating account:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create account',
      message: error.message
    });
  }
};

const getAllAccounts = async (req, res) => {
  try {
    const query = `
      SELECT 
      a.AccountID,
      a.CustomerID,
      a.AccountType,
      a.Balance,
      a.Status,
      c.FirstName,
      c.LastName,
  c.PhoneNumber,
  b.BranchName
FROM account a
JOIN customer c ON a.CustomerID = c.CustomerID
JOIN branch b ON a.BranchID = b.BranchID
    `;
    
    const accounts = await executeQuery(query);
    
    res.status(200).json({
      success: true,
      count: accounts.length,
      data: accounts
    });
  } catch (error) {
    console.error('Error fetching accounts:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch accounts',
      message: error.message
    });
  }
};

const getAccountById = async (req, res) => {
  try {
    const { AccountID } = req.params;
    
    const query = `
      SELECT a.AccountID, a.CustomerID, a.BranchID, a.AccountType, 
             a.Balance, a.OpeningDate, a.Status,
             CONCAT(c.FirstName, ' ', c.LastName) AS CustomerName,
             c.Email, c.PhoneNumber, c.DateOfBirth,
             b.BranchName, b.Location, b.ContactNumber
      FROM ACCOUNT a
      LEFT JOIN CUSTOMER c ON a.CustomerID = c.CustomerID
      LEFT JOIN BRANCH b ON a.BranchID = b.BranchID
      WHERE a.AccountID = ?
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
    console.error('Error fetching account:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch account',
      message: error.message
    });
  }
};

const getAccountsByCustomer = async (req, res) => {
  try {
    const { CustomerID } = req.params;
    
    const query = `
      SELECT a.AccountID, a.CustomerID, a.BranchID, a.AccountType, 
             a.Balance, a.OpeningDate, a.Status,
             b.BranchName, b.Location
      FROM ACCOUNT a
      LEFT JOIN BRANCH b ON a.BranchID = b.BranchID
      WHERE a.CustomerID = ?
      ORDER BY a.OpeningDate DESC
    `;
    
    const accounts = await executeQuery(query, [CustomerID]);
    
    res.status(200).json({
      success: true,
      count: accounts.length,
      data: accounts
    });
  } catch (error) {
    console.error('Error fetching customer accounts:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch customer accounts',
      message: error.message
    });
  }
};

const updateAccountStatus = async (req, res) => {
  try {
    const { AccountID } = req.params;
    const { Status } = req.body;
    
    if (!['Active', 'Inactive', 'Frozen', 'Closed'].includes(Status)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid status',
        message: 'Status must be Active, Inactive, Frozen, or Closed'
      });
    }
    
    const result = await executeQuery(
      'UPDATE ACCOUNT SET Status = ? WHERE AccountID = ?',
      [Status, AccountID]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        error: 'Account not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Account status updated successfully'
    });
  } catch (error) {
    console.error('Error updating account status:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update account status',
      message: error.message
    });
  }
};

const deleteAccount = async (req, res) => {
  try {
    const { AccountID } = req.params;
    
    const result = await executeQuery('DELETE FROM ACCOUNT WHERE AccountID = ?', [AccountID]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        error: 'Account not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Account deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting account:', error);
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(400).json({
        success: false,
        error: 'Cannot delete account',
        message: 'Account has associated transactions'
      });
    }
    res.status(500).json({
      success: false,
      error: 'Failed to delete account',
      message: error.message
    });
  }
};

module.exports = {
  createAccount,
  getAllAccounts,
  getAccountById,
  getAccountsByCustomer,
  updateAccountStatus,
  deleteAccount
};
