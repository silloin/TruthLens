/**
 * History Routes
 */

const express = require('express');
const router = express.Router();
const historyController = require('../controllers/historyController');
const { auth } = require('../middleware/auth');

// Get user's verification history
router.get('/', auth, historyController.getHistory);

// Get history statistics
router.get('/stats', auth, historyController.getHistoryStats);

// Delete verification from history
router.delete('/:id', auth, historyController.deleteHistory);

module.exports = router;
