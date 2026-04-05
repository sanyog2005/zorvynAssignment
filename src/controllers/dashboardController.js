const Transaction = require('../models/Transaction');

const getDashboardSummary = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    
    // Build match criteria for date filtering
    const matchStage = {};
    if (startDate || endDate) {
      matchStage.date = {};
      if (startDate) matchStage.date.$gte = new Date(startDate);
      if (endDate) matchStage.date.$lte = new Date(endDate);
    }

    const summary = await Transaction.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: null,
          totalIncome: { 
            $sum: { $cond: [{ $eq: ["$type", "income"] }, "$amount", 0] } 
          },
          totalExpense: { 
            $sum: { $cond: [{ $eq: ["$type", "expense"] }, "$amount", 0] } 
          }
        }
      },
      {
        $project: {
          _id: 0,
          totalIncome: 1,
          totalExpense: 1,
          netBalance: { $subtract: ["$totalIncome", "$totalExpense"] }
        }
      }
    ]);

    // Category-wise totals
    const categoryTotals = await Transaction.aggregate([
      { $match: matchStage },
      { $group: { _id: "$category", total: { $sum: "$amount" }, type: { $first: "$type" } } },
      { $sort: { total: -1 } }
    ]);

    res.status(200).json({
      summary: summary[0] || { totalIncome: 0, totalExpense: 0, netBalance: 0 },
      categoryTotals
    });
  } catch (error) {
    next(error); // Passes to global error handler
  }
};

module.exports = { getDashboardSummary };