const express = require('express');
const { requireAuth, requireRoles } = require('../middlewares/auth');
const { createRecord, getRecords } = require('../controllers/transactionController');
const { getDashboardSummary } = require('../controllers/dashboardController');

const router = express.Router();

router.use(requireAuth); // All routes below require authentication

// Viewer, Analyst, Admin can view records
router.get('/', requireRoles('Viewer', 'Analyst', 'Admin'), getRecords);

// Analyst and Admin can view dashboard summaries
router.get('/summary', requireRoles('Analyst', 'Admin'), getDashboardSummary);

// Only Admin can create records
router.post('/', requireRoles('Admin'), createRecord);

// ... Add PUT and DELETE with requireRoles('Admin')

module.exports = router;