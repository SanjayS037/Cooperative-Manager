const express = require('express');
const router = express.Router();
const { validate, transactionSchema } = require('../middleware/validation');
const {
  depositMoney,
  withdrawMoney,
  getTransactionHistory,
  getAllTransactions,
  getAccountBalance
} = require('../controllers/transactionController');

router.post('/deposit', validate(transactionSchema), depositMoney);

router.post('/withdraw', validate(transactionSchema), withdrawMoney);

router.get('/account/:AccountID', getTransactionHistory);

router.get('/', getAllTransactions);

router.get('/balance/:AccountID', getAccountBalance);

module.exports = router;
