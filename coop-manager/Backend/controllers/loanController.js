const { executeQuery } = require('../config/database');

const createLoan = async (req, res) => {
  try {
    const { CustomerID, LoanType, LoanAmount, InterestRate } = req.body;
    
    const query = `
      INSERT INTO LOAN (CustomerID, LoanType, LoanAmount, InterestRate, Status)
      VALUES (?, ?, ?, ?, 'Pending')
    `;
    
    const result = await executeQuery(query, [CustomerID, LoanType, LoanAmount, InterestRate]);
    
    res.status(201).json({
      success: true,
      message: 'Loan application created successfully',
      data: {
        LoanID: result.insertId,
        CustomerID,
        LoanType,
        LoanAmount,
        InterestRate,
        Status: 'Pending'
      }
    });
  } catch (error) {
    console.error('Error creating loan:', error);
    
    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
      return res.status(400).json({
        success: false,
        error: 'Customer not found',
        message: 'The specified customer does not exist'
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'Failed to create loan',
      message: error.message
    });
  }
};

const getAllLoans = async (req, res) => {
  try {
    const { page = 1, limit = 10, Status, loanType } = req.query;
    
    let whereClause = 'WHERE 1=1';
    let queryParams = [];
    
    if (Status) {
      whereClause += ' AND l.Status = ?';
      queryParams.push(Status);
    }
    
    if (loanType) {
      whereClause += ' AND l.LoanType = ?';
      queryParams.push(loanType);
    }
    
    const offset = (page - 1) * limit;
    
    const query = `
      SELECT l.LoanID, l.CustomerID, l.LoanType, l.LoanAmount, 
             l.InterestRate, l.Status,
             CONCAT(c.FirstName, ' ', c.LastName) AS CustomerName,
             c.Email, c.PhoneNumber
      FROM LOAN l
      LEFT JOIN CUSTOMER c ON l.CustomerID = c.CustomerID
      ${whereClause}
      ORDER BY l.LoanID DESC
      LIMIT ? OFFSET ?
    `;
    
    const loans = await executeQuery(query, [...queryParams, parseInt(limit), offset]);
    
    const countQuery = `
      SELECT COUNT(*) as total
      FROM LOAN l
      ${whereClause}
    `;
    
    const countResult = await executeQuery(countQuery, queryParams);
    const total = countResult[0].total;
    
    res.status(200).json({
      success: true,
      data: loans,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching loans:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch loans',
      message: error.message
    });
  }
};

const getLoanById = async (req, res) => {
  try {
    const { LoanID } = req.params;
    
    const query = `
      SELECT l.LoanID, l.CustomerID, l.LoanType, l.LoanAmount, 
             l.InterestRate, l.Status,
             CONCAT(c.FirstName, ' ', c.LastName) AS CustomerName,
             c.Email, c.PhoneNumber, c.Street, c.City, c.State
      FROM LOAN l
      LEFT JOIN CUSTOMER c ON l.CustomerID = c.CustomerID
      WHERE l.LoanID = ?
    `;
    
    const loans = await executeQuery(query, [LoanID]);
    
    if (loans.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Loan not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: loans[0]
    });
  } catch (error) {
    console.error('Error fetching loan:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch loan',
      message: error.message
    });
  }
};

const getLoansByCustomer = async (req, res) => {
  try {
    const { CustomerID } = req.params;
    
    const query = `
      SELECT l.LoanID, l.CustomerID, l.LoanType, l.LoanAmount, 
             l.InterestRate, l.Status
      FROM LOAN l
      WHERE l.CustomerID = ?
      ORDER BY l.LoanID DESC
    `;
    
    const loans = await executeQuery(query, [CustomerID]);
    
    res.status(200).json({
      success: true,
      count: loans.length,
      data: loans
    });
  } catch (error) {
    console.error('Error fetching customer loans:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch customer loans',
      message: error.message
    });
  }
};

const updateStatus = async (req, res) => {
  try {
    const { LoanID } = req.params;
    const { Status } = req.body;
    
    if (!['Pending', 'Approved', 'Rejected', 'Active', 'Closed', 'Defaulted'].includes(Status)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid loan status',
        message: 'Status must be Pending, Approved, Rejected, Active, Closed, or Defaulted'
      });
    }
    
    const result = await executeQuery(
      'UPDATE LOAN SET Status = ? WHERE LoanID = ?',
      [Status, LoanID]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        error: 'Loan not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Loan status updated successfully'
    });
  } catch (error) {
    console.error('Error updating loan status:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update loan status',
      message: error.message
    });
  }
};

const updateLoan = async (req, res) => {
  try {
    const { LoanID } = req.params;
    const { LoanType, LoanAmount, InterestRate } = req.body;
    
    const query = `
      UPDATE LOAN 
      SET LoanType = ?, LoanAmount = ?, InterestRate = ?
      WHERE LoanID = ?
    `;
    
    const result = await executeQuery(query, [LoanType, LoanAmount, InterestRate, LoanID]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        error: 'Loan not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Loan updated successfully'
    });
  } catch (error) {
    console.error('Error updating loan:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update loan',
      message: error.message
    });
  }
};

const deleteLoan = async (req, res) => {
  try {
    const { LoanID } = req.params;
    
    const loanCheck = await executeQuery('SELECT Status FROM LOAN WHERE LoanID = ?', [LoanID]);
    
    if (loanCheck.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Loan not found'
      });
    }
    
    if (loanCheck[0].Status === 'Active') {
      return res.status(400).json({
        success: false,
        error: 'Cannot delete active loan',
        message: 'Active loans cannot be deleted. Please close the loan first.'
      });
    }
    
    const result = await executeQuery('DELETE FROM LOAN WHERE LoanID = ?', [LoanID]);
    
    res.status(200).json({
      success: true,
      message: 'Loan deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting loan:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete loan',
      message: error.message
    });
  }
};

module.exports = {
  createLoan,
  getAllLoans,
  getLoanById,
  getLoansByCustomer,
  updateStatus,
  updateLoan,
  deleteLoan
};
