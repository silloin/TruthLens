/**
 * History Controller
 * Handles user verification history
 */

const VerificationHistory = require('../models/VerificationHistory');
const logger = require('../utils/logger');

/**
 * Get user's verification history
 */
exports.getHistory = async (req, res) => {
  try {
    const userId = req.user?._id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const { limit = 20, skip = 0, classification } = req.query;
    
    const query = { userId };
    if (classification) {
      query['verificationData.classification'] = classification;
    }

    const history = await VerificationHistory.find(query)
      .sort({ verifiedAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip))
      .lean();

    const total = await VerificationHistory.countDocuments(query);

    res.status(200).json({
      success: true,
      count: history.length,
      total,
      data: history
    });
  } catch (error) {
    logger.error('Get history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch verification history'
    });
  }
};

/**
 * Delete verification from history
 */
exports.deleteHistory = async (req, res) => {
  try {
    const userId = req.user?._id;
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const historyItem = await VerificationHistory.findOne({
      _id: id,
      userId
    });

    if (!historyItem) {
      return res.status(404).json({
        success: false,
        message: 'Verification history not found'
      });
    }

    await VerificationHistory.deleteOne({ _id: id, userId });

    res.status(200).json({
      success: true,
      message: 'Verification history deleted successfully'
    });
  } catch (error) {
    logger.error('Delete history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete verification history'
    });
  }
};

/**
 * Get history statistics
 */
exports.getHistoryStats = async (req, res) => {
  try {
    const userId = req.user?._id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const total = await VerificationHistory.countDocuments({ userId });
    const realCount = await VerificationHistory.countDocuments({
      userId,
      'verificationData.classification': 'real'
    });
    const fakeCount = await VerificationHistory.countDocuments({
      userId,
      'verificationData.classification': 'fake'
    });
    const uncertainCount = await VerificationHistory.countDocuments({
      userId,
      'verificationData.classification': 'uncertain'
    });

    // Average confidence
    const avgConfidenceResult = await VerificationHistory.aggregate([
      { $match: { userId: userId } },
      {
        $group: {
          _id: null,
          avgConfidence: { $avg: '$verificationData.confidence' },
          avgTrustScore: { $avg: '$verificationData.trustScore' }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        total,
        realCount,
        fakeCount,
        uncertainCount,
        avgConfidence: avgConfidenceResult[0]?.avgConfidence || 0,
        avgTrustScore: avgConfidenceResult[0]?.avgTrustScore || 0
      }
    });
  } catch (error) {
    logger.error('Get history stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch history statistics'
    });
  }
};
