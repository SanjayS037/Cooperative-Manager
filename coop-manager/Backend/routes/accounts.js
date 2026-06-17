const express = require('express');
const router = express.Router();
const { validate, accountSchema } = require('../middleware/validation');
const {
  createAccount,
  getAllAccounts,
  getAccountById,
  getAccountsByCustomer,
  updateAccountStatus,
  deleteAccount
} = require('../controllers/accountController');

router.post('/', validate(accountSchema), createAccount);

router.get('/', getAllAccounts);

router.get('/:AccountID', getAccountById);

router.get('/customer/:CustomerID', getAccountsByCustomer);

router.patch('/:AccountID/status', updateAccountStatus);

router.delete('/:AccountID', deleteAccount);

module.exports = router;
