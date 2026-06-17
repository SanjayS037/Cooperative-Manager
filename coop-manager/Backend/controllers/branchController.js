const { executeQuery } = require('../config/database');

const createBranch = async (req, res) => {
  try {
    const { BranchName, Location, ContactNumber } = req.body;
    
    const query = `
      INSERT INTO BRANCH (BranchName, Location, ContactNumber)
      VALUES (?, ?, ?)
    `;
    
    const result = await executeQuery(query, [BranchName, Location, ContactNumber]);
    
    res.status(201).json({
      success: true,
      message: 'Branch created successfully',
      data: {
        BranchID: result.insertId,
        BranchName,
        Location,
        ContactNumber
      }
    });
  } catch (error) {
    console.error('Error creating branch:', error);
    
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        error: 'Duplicate branch',
        message: 'A branch with this name or contact number already exists'
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'Failed to create branch',
      message: error.message
    });
  }
};

const getAllBranches = async (req, res) => {
  try {
    const query = `
      SELECT b.BranchID, b.BranchName, b.Location, b.ContactNumber,
             COUNT(a.AccountID) as accountCount,
             COALESCE(SUM(a.Balance), 0) as totalBalance
      FROM BRANCH b
      LEFT JOIN ACCOUNT a ON b.BranchID = a.BranchID AND a.Status = 'Active'
      GROUP BY b.BranchID, b.BranchName, b.Location, b.ContactNumber
      ORDER BY b.BranchName
    `;
    
    const branches = await executeQuery(query);
    
    res.status(200).json({
      success: true,
      count: branches.length,
      data: branches
    });
  } catch (error) {
    console.error('Error fetching branches:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch branches',
      message: error.message
    });
  }
};

const getBranchById = async (req, res) => {
  try {
    const { BranchID } = req.params;
    
    const query = `
      SELECT b.BranchID, b.BranchName, b.Location, b.ContactNumber,
             COUNT(a.AccountID) as accountCount,
             COALESCE(SUM(a.Balance), 0) as totalBalance
      FROM BRANCH b
      LEFT JOIN ACCOUNT a ON b.BranchID = a.BranchID AND a.Status = 'Active'
      WHERE b.BranchID = ?
      GROUP BY b.BranchID, b.BranchName, b.Location, b.ContactNumber
    `;
    
    const branches = await executeQuery(query, [BranchID]);
    
    if (branches.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Branch not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: branches[0]
    });
  } catch (error) {
    console.error('Error fetching branch:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch branch',
      message: error.message
    });
  }
};

const updateBranch = async (req, res) => {
  try {
    const { BranchID } = req.params;
    const { BranchName, Location, ContactNumber } = req.body;
    
    const query = `
      UPDATE BRANCH 
      SET BranchName = ?, Location = ?, ContactNumber = ?
      WHERE BranchID = ?
    `;
    
    const result = await executeQuery(query, [BranchName, Location, ContactNumber, BranchID]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        error: 'Branch not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Branch updated successfully'
    });
  } catch (error) {
    console.error('Error updating branch:', error);
    
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        error: 'Duplicate branch',
        message: 'A branch with this name or contact number already exists'
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'Failed to update branch',
      message: error.message
    });
  }
};

const deleteBranch = async (req, res) => {
  try {
    const { BranchID } = req.params;
    
    const accountCheck = await executeQuery(
      'SELECT COUNT(*) as count FROM ACCOUNT WHERE BranchID = ?',
      [BranchID]
    );
    
    if (accountCheck[0].count > 0) {
      return res.status(400).json({
        success: false,
        error: 'Cannot delete branch',
        message: 'Branch has associated accounts. Please transfer or close accounts first.'
      });
    }
    
    const result = await executeQuery('DELETE FROM BRANCH WHERE BranchID = ?', [BranchID]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        error: 'Branch not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Branch deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting branch:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete branch',
      message: error.message
    });
  }
};

module.exports = {
  createBranch,
  getAllBranches,
  getBranchById,
  updateBranch,
  deleteBranch
};
