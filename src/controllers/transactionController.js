const Transaction = require('../models/Transaction');
const User = require('../models/User');
const catchAsync = require('../utils/catchAsync');
const sendResponse = require('../utils/apiResponse');

// @desc    Create a new financial record
// @route   POST /api/transactions
// @access  Admin (Enforced by route middleware)
const createRecord = catchAsync(async (req, res) => {
  const { amount, type, category, date, notes } = req.body;

  // 1. Input Validation
  if (!amount || !type || !category) {
    return res.status(400).json({ 
      success: false, 
      message: 'Amount, type, and category are required fields.' 
    });
  }

  // 2. Create Record (attaching the user who created it from the auth token)
  const transaction = await Transaction.create({
    amount,
    type,
    category,
    date: date || Date.now(),
    notes,
    createdBy: req.user.userId 
  });

  // 3. Send Standardized Response
  sendResponse(res, 201, 'Record created successfully', transaction);
});

// @desc    Get all financial records (with filtering and pagination)
// @route   GET /api/transactions
// @access  Viewer, Analyst, Admin
const getRecords = catchAsync(async (req, res) => {
  // Extract query parameters for filtering and pagination
  const { type, category, startDate, endDate, page = 1, limit = 10 } = req.query;

  // 1. Build the filter object dynamically
  const query = {};
  if (type) query.type = type;
  if (category) query.category = category;
  
  // Date range filtering
  if (startDate || endDate) {
    query.date = {};
    if (startDate) query.date.$gte = new Date(startDate);
    if (endDate) query.date.$lte = new Date(endDate);
  }

  // 2. Calculate Pagination offsets
  const skip = (page - 1) * limit;

  // 3. Execute query with population (to get user names instead of just IDs)
  const transactions = await Transaction.find(query)
    .populate('createdBy', 'name email role') // Only fetch specific user fields
    .sort({ date: -1 }) // Newest first
    .skip(parseInt(skip))
    .limit(parseInt(limit));

  // 4. Get total count for frontend pagination logic
  const total = await Transaction.countDocuments(query);

  // 5. Send structured response
  sendResponse(res, 200, 'Records retrieved successfully', {
    transactions,
    meta: {
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit)
    }
  });
});

// @desc    Update a financial record
// @route   PUT /api/transactions/:id
// @access  Admin
const updateRecord = catchAsync(async (req, res) => {
  const transaction = await Transaction.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true } // Return updated doc & run schema validations
  );

  if (!transaction) {
    return res.status(404).json({ success: false, message: 'Record not found' });
  }

  sendResponse(res, 200, 'Record updated successfully', transaction);
});

// @desc    Delete a financial record
// @route   DELETE /api/transactions/:id
// @access  Admin
const deleteRecord = catchAsync(async (req, res) => {
  const transaction = await Transaction.findByIdAndDelete(req.params.id);

  if (!transaction) {
    return res.status(404).json({ success: false, message: 'Record not found' });
  }

  sendResponse(res, 200, 'Record deleted successfully');
});

module.exports = {
  createRecord,
  getRecords,
  updateRecord,
  deleteRecord
};