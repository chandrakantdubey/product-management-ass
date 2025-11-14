const express = require('express');
const reportController = require('../controllers/reportController');
const auth = require('../middleware/auth');

const router = express.Router();

// All report routes require authentication
router.use(auth);

// Generate product report (synchronous - for smaller datasets)
router.get('/products', reportController.generateProductReport);

// Generate product report (asynchronous - for larger datasets to avoid timeout)
router.get('/products/async', reportController.generateProductReportAsync);

// Get report generation status (for async reports)
router.get('/status/:jobId', reportController.getReportStatus);

// Get all reports for the current user
router.get('/my-reports', reportController.getUserReports);

// Download completed report
router.get('/download/:jobId', reportController.downloadReport);

// Generate analytics reports
router.get('/analytics', reportController.generateAnalyticsReport);

// Get queue statistics (admin only)
router.get('/queue/stats', reportController.getQueueStats);

// Cancel a job
router.delete('/jobs/:jobId', reportController.cancelJob);

module.exports = router;
