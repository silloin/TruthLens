/**
 * News Routes
 */

const express = require('express');
const router = express.Router();
const newsController = require('../controllers/newsController');
const { validateNewsVerification, validateReport } = require('../middleware/validator');
// Auth removed - no login system

// Verify news (text or URL)
router.post('/verify', validateNewsVerification, newsController.verifyNews);

// Get daily news
router.get('/daily', newsController.getDailyNews);

// Get news by ID
router.get('/:id', newsController.getNewsById);

// Search news
router.get('/search', newsController.searchNews);

// Report news (auth removed for demo/offline mode)
router.post('/report', validateReport, newsController.reportNews);

// Fetch and store daily news from NewsAPI (admin only, but accessible for demo)
router.post('/fetch-daily', newsController.fetchAndStoreDailyNews);

module.exports = router;
