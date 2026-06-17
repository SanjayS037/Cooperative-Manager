const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getRecentTransactions,
  getAccountTypeDistribution,
  getStatusDistribution,
  getMonthlyTransactionStats,
  getTopCustomers
} = require('../controllers/dashboardController');

router.get('/stats', getDashboardStats);

router.get('/recent-transactions', getRecentTransactions);

router.get('/account-distribution', getAccountTypeDistribution);

router.get('/loan-distribution', getStatusDistribution);

router.get('/monthly-stats', getMonthlyTransactionStats);

router.get('/top-customers', getTopCustomers);

module.exports = router;
