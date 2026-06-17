const express = require('express');
const router = express.Router();
const { validate, customerSchema } = require('../middleware/validation');
const {
  addCustomer,
  getAllCustomers,
  getCustomerById,
  updateCustomer,
  deleteCustomer
} = require('../controllers/customerController');

router.post('/', validate(customerSchema), addCustomer);

router.get('/', getAllCustomers);

router.get('/:CustomerID', getCustomerById);

router.put('/:CustomerID', validate(customerSchema), updateCustomer);

router.delete('/:CustomerID', deleteCustomer);

module.exports = router;
