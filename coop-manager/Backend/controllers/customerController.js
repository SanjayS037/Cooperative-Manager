const { executeQuery, executeStoredProcedure } = require('../config/database');

const addCustomer = async (req, res) => {
  try {
    const { FirstName, LastName, DateOfBirth, Street, City, State, Pincode, Email, PhoneNumber } = req.body;
    
    const result = await executeStoredProcedure('add_customer', [
      FirstName, LastName, DateOfBirth, Street, City, State, Pincode, Email, PhoneNumber
    ]);
    
    res.status(201).json({
      success: true,
      message: 'Customer added successfully',
      data: result[0]
    });
  } catch (error) {
    console.error('Error adding customer:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to add customer',
      message: error.message
    });
  }
};

const getAllCustomers = async (req, res) => {
  try {
    const query = `
      SELECT CustomerID, FirstName, LastName, DateOfBirth, 
             Street, City, State, Pincode, Email, PhoneNumber
      FROM CUSTOMER
      ORDER BY CustomerID
    `;
    
    const customers = await executeQuery(query);
    
    res.status(200).json({
      success: true,
      count: customers.length,
      data: customers
    });
  } catch (error) {
    console.error('Error fetching customers:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch customers',
      message: error.message
    });
  }
};

const getCustomerById = async (req, res) => {
  try {
    const { CustomerID } = req.params;
    
    const query = `
      SELECT CustomerID, FirstName, LastName, DateOfBirth, 
             Street, City, State, Pincode, Email, PhoneNumber
      FROM CUSTOMER
      WHERE CustomerID = ?
    `;
    
    const customers = await executeQuery(query, [CustomerID]);
    
    if (customers.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Customer not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: customers[0]
    });
  } catch (error) {
    console.error('Error fetching customer:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch customer',
      message: error.message
    });
  }
};

const updateCustomer = async (req, res) => {
  try {
    const { CustomerID } = req.params;
    const { FirstName, LastName, DateOfBirth, Street, City, State, Pincode, Email, PhoneNumber } = req.body;
    
    const query = `
      UPDATE CUSTOMER 
      SET FirstName = ?, LastName = ?, DateOfBirth = ?, Street = ?, 
          City = ?, State = ?, Pincode = ?, Email = ?, PhoneNumber = ?
      WHERE CustomerID = ?
    `;
    
    const result = await executeQuery(query, [
      FirstName, LastName, DateOfBirth, Street, City, State, Pincode, Email, PhoneNumber, CustomerID
    ]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        error: 'Customer not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Customer updated successfully'
    });
  } catch (error) {
    console.error('Error updating customer:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update customer',
      message: error.message
    });
  }
};

const deleteCustomer = async (req, res) => {
  try {
    const { CustomerID } = req.params;
    
    const result = await executeQuery('DELETE FROM CUSTOMER WHERE CustomerID = ?', [CustomerID]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        error: 'Customer not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Customer deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting customer:', error);
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(400).json({
        success: false,
        error: 'Cannot delete customer',
        message: 'Customer has associated accounts or loans'
      });
    }
    res.status(500).json({
      success: false,
      error: 'Failed to delete customer',
      message: error.message
    });
  }
};

module.exports = {
  addCustomer,
  getAllCustomers,
  getCustomerById,
  updateCustomer,
  deleteCustomer
};
