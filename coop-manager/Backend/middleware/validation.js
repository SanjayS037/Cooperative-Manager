const Joi = require('joi');

const customerSchema = Joi.object({
  FirstName: Joi.string().min(2).max(50).required(),
  LastName: Joi.string().min(2).max(50).required(),
  DateOfBirth: Joi.date().max('now').required(),
  Street: Joi.string().min(5).max(100).required(),
  City: Joi.string().min(2).max(50).required(),
  State: Joi.string().min(2).max(50).required(),
  Pincode: Joi.string().pattern(/^\d{6}$/).required(),
  Email: Joi.string().email().required(),
  PhoneNumber: Joi.string().pattern(/^\d{10}$/).required()
});

const accountSchema = Joi.object({
  CustomerID: Joi.number().integer().positive().required(),
  BranchID: Joi.number().integer().positive().required(),
  AccountType: Joi.string().valid('Savings', 'Current', 'Fixed Deposit').required(),
  Balance: Joi.number().min(0).default(0)
});

const transactionSchema = Joi.object({
  AccountID: Joi.number().integer().positive().required(),
  Amount: Joi.number().min(1).positive().required()
});

const loanSchema = Joi.object({
  CustomerID: Joi.number().integer().positive().required(),
  LoanType: Joi.string().valid('Personal', 'Home', 'Business', 'Education').required(),
  LoanAmount: Joi.number().min(1000).positive().required(),
  InterestRate: Joi.number().min(0).max(100).default(10)
});

const branchSchema = Joi.object({
  BranchName: Joi.string().min(3).max(100).required(),
  Location: Joi.string().min(5).max(200).required(),
  ContactNumber: Joi.string().pattern(/^\d{10}$/).required()
});


const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({
        error: 'Validation error',
        message: error.details[0].message
      });
    }
    next();
  };
};

const validateParams = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.params);
    if (error) {
      return res.status(400).json({
        error: 'Validation error',
        message: error.details[0].message
      });
    }
    next();
  };
};

module.exports = {
  validate,
  validateParams,
  customerSchema,
  accountSchema,
  transactionSchema,
  loanSchema,
  branchSchema
};
