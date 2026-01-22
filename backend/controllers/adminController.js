/**
 * Admin Controller
 * Handles admin dashboard analytics and management
 */

const News = require('../models/News');
const Source = require('../models/Source');
const User = require('../models/User');
const logger = require('../utils/logger');

/**
 * Get dashboard statistics
 */
exports.getDashboardStats = async (req, res) => {
  try {
    // Check if database is connected
    if (global.dbConnected === false) {
      return res.status(200).json({
        success: true,
        message: 'Offline Mode: Database statistics not available',
        data: {
          overview: {
            totalArticles: 0,
            realCount: 0,
            fakeCount: 0,
            uncertainCount: 0,
            avgTrustScore: 0,
            recentArticles: 0
          },
          mostReported: [],
          sourceStats: [],
          trends: {
            dailyStats: []
          }
        }
      });
    }

    // Total articles
    const totalArticles = await News.countDocuments();
    
    // Classification breakdown
    const realCount = await News.countDocuments({ 'aiAnalysis.classification': 'real' });
    const fakeCount = await News.countDocuments({ 'aiAnalysis.classification': 'fake' });
    const uncertainCount = await News.countDocuments({ 'aiAnalysis.classification': 'uncertain' });
    
    // Average trust score
    const avgTrustScoreResult = await News.aggregate([
      {
        $group: {
          _id: null,
          avgTrustScore: { $avg: '$trustScore' }
        }
      }
    ]);
    const avgTrustScore = avgTrustScoreResult[0]?.avgTrustScore || 0;
    
    // Most reported news
    const mostReported = await News.find()
      .sort({ reportCount: -1 })
      .limit(10)
      .select('title reportCount trustScore aiAnalysis.classification createdAt')
      .lean();
    
    // Source statistics
    const sourceStats = await Source.find()
      .sort({ totalArticles: -1 })
      .limit(10)
      .select('name credibility totalArticles realCount fakeCount averageTrustScore')
      .lean();
    
    // Recent activity (last 24 hours)
    const last24Hours = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recentArticles = await News.countDocuments({ createdAt: { $gte: last24Hours } });
    
    // AI accuracy trends (last 7 days)
    const last7Days = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const dailyStats = await News.aggregate([
      {
        $match: {
          createdAt: { $gte: last7Days }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
          },
          count: { $sum: 1 },
          avgConfidence: { $avg: '$aiAnalysis.confidence' },
          avgTrustScore: { $avg: '$trustScore' }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        overview: {
          totalArticles,
          realCount,
          fakeCount,
          uncertainCount,
          avgTrustScore: Math.round(avgTrustScore),
          recentArticles
        },
        mostReported,
        sourceStats,
        trends: {
          dailyStats
        }
      }
    });
  } catch (error) {
    logger.error('Get dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard statistics'
    });
  }
};

/**
 * Get all sources
 */
exports.getSources = async (req, res) => {
  try {
    const sources = await Source.find()
      .sort({ averageTrustScore: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: sources.length,
      data: sources
    });
  } catch (error) {
    logger.error('Get sources error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch sources'
    });
  }
};

/**
 * Update source credibility
 */
exports.updateSourceCredibility = async (req, res) => {
  try {
    const { sourceId } = req.params;
    const { credibility } = req.body;

    if (!['trusted', 'medium', 'low'].includes(credibility)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid credibility value'
      });
    }

    const source = await Source.findByIdAndUpdate(
      sourceId,
      { credibility },
      { new: true }
    );

    if (!source) {
      return res.status(404).json({
        success: false,
        message: 'Source not found'
      });
    }

    // Update all news from this source
    await News.updateMany(
      { 'source.name': source.name },
      { 'source.credibility': credibility }
    );

    // Recalculate trust scores for affected news
    const affectedNews = await News.find({ 'source.name': source.name });
    for (const news of affectedNews) {
      news.trustScore = news.calculateTrustScore();
      await news.save();
    }

    res.status(200).json({
      success: true,
      message: 'Source credibility updated',
      data: source
    });
  } catch (error) {
    logger.error('Update source credibility error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update source credibility'
    });
  }
};
