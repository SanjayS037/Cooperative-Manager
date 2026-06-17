const express = require('express');
const router = express.Router();
const { validate, branchSchema } = require('../middleware/validation');
const {
  createBranch,
  getAllBranches,
  getBranchById,
  updateBranch,
  deleteBranch
} = require('../controllers/branchController');

router.post('/', validate(branchSchema), createBranch);

router.get('/', getAllBranches);

router.get('/:BranchID', getBranchById);

router.put('/:BranchID', validate(branchSchema), updateBranch);

router.delete('/:BranchID', deleteBranch);

module.exports = router;
