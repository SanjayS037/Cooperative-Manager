const express = require('express');
const router = express.Router();
const { validate, loanSchema } = require('../middleware/validation');
const {
  createLoan,
  getAllLoans,
  getLoanById,
  getLoansByCustomer,
  updateStatus,
  updateLoan,
  deleteLoan
} = require('../controllers/loanController');

router.post('/', validate(loanSchema), createLoan);

router.get('/', getAllLoans);

router.get('/:LoanID', getLoanById);

router.get('/customer/:CustomerID', getLoansByCustomer);

router.patch('/:LoanID/status', updateStatus);

router.put('/:LoanID', validate(loanSchema), updateLoan);

router.delete('/:LoanID', deleteLoan);

module.exports = router;
