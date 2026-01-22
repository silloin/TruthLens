/**
 * Admin Routes
 */

const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { adminAuth } = require('../middleware/auth');

// Get dashboard statistics
router.get('/stats', adminAuth, adminController.getDashboardStats);

// Get all sources
router.get('/sources', adminAuth, adminController.getSources);

// Update source credibility
router.put('/sources/:sourceId/credibility', adminAuth, adminController.updateSourceCredibility);

module.exports = router;
