/**
 * News Controller
 * Handles news verification, daily news, and reporting
 */

const aiService = require('../services/aiService');
const newsService = require('../services/newsService');
const News = require('../models/News');
const logger = require('../utils/logger');

/**
 * Verify news (text or URL)
 */
exports.verifyNews = async (req, res) => {
  try {
    const { text, url } = req.body;
    let newsData = null;
    let extractedContent = null;

    // Extract content from URL or use provided text
    if (url) {
      logger.info(`Extracting content from URL: ${url}`);
      extractedContent = await newsService.extractFromURL(url);
      newsData = {
        title: extractedContent.title,
        content: extractedContent.content,
        url: extractedContent.url,
        source: extractedContent.source
      };
    } else if (text) {
      newsData = {
        title: text.substring(0, 200), // Use first 200 chars as title
        content: text,
        source: {
          name: 'user_input',
          credibility: 'medium'
        }
      };
    }

    // Check for cache first (Intelligent Caching)
    if (newsData && newsData.content) {
      const cachedResult = newsService.findInCache(newsData.content);
      if (cachedResult) {
        logger.info(`Returning cached verification result (${cachedResult.cacheType})`);
        
        // History saving removed - no authentication system
        
        return res.status(200).json({
          success: true,
          data: {
            newsId: cachedResult.data._id || 'cached_id',
            title: cachedResult.data.title,
            classification: cachedResult.data.aiAnalysis.classification,
            confidence: cachedResult.data.aiAnalysis.confidence,
            explanation: cachedResult.data.aiAnalysis.explanation,
            suspiciousSentences: cachedResult.data.aiAnalysis.suspiciousSentences,
            trustScore: cachedResult.data.trustScore,
            source: cachedResult.data.source,
            language: cachedResult.data.aiAnalysis.language,
            createdAt: cachedResult.data.createdAt,
            isCached: true,
            cacheType: cachedResult.cacheType,
            cacheSimilarity: cachedResult.similarity
          }
        });
      }
    }

    if (!newsData || !newsData.content || newsData.content.length < 50) {
      return res.status(400).json({
        success: false,
        message: 'Content too short for analysis. Minimum 50 characters required.'
      });
    }

    // Run AI analysis
    logger.info('Running AI analysis...');
    const aiAnalysis = await aiService.analyzeNews(newsData.content);

    // Save to database
    const savedNews = await newsService.saveNews(newsData, aiAnalysis);

    // History saving removed - no authentication system

    res.status(200).json({
      success: true,
      data: {
        newsId: savedNews._id,
        title: savedNews.title,
        classification: savedNews.aiAnalysis.classification,
        confidence: savedNews.aiAnalysis.confidence,
        explanation: savedNews.aiAnalysis.explanation,
        suspiciousSentences: savedNews.aiAnalysis.suspiciousSentences,
        trustScore: savedNews.trustScore,
        source: savedNews.source,
        language: savedNews.aiAnalysis.language,
        createdAt: savedNews.createdAt,
        isCached: false
      }
    });
  } catch (error) {
    logger.error('Verify news error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to verify news'
    });
  }
};

/**
 * Get daily news
 */
exports.getDailyNews = async (req, res) => {
  try {
    const { limit = 20, skip = 0 } = req.query;

    if (global.dbConnected === false) {
      return res.status(200).json({
        success: true,
        count: 0,
        data: [],
        message: 'Offline Mode: No daily news history available.'
      });
    }

    const news = await News.find()
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip))
      .select('title url source aiAnalysis.classification aiAnalysis.confidence trustScore createdAt')
      .lean();

    res.status(200).json({
      success: true,
      count: news.length,
      data: news
    });
  } catch (error) {
    logger.error('Get daily news error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch daily news'
    });
  }
};

/**
 * Get news by ID
 */
exports.getNewsById = async (req, res) => {
  try {
    const { id } = req.params;

    const news = await News.findById(id);

    if (!news) {
      return res.status(404).json({
        success: false,
        message: 'News not found'
      });
    }

    res.status(200).json({
      success: true,
      data: news
    });
  } catch (error) {
    logger.error('Get news by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch news'
    });
  }
};

/**
 * Report suspicious news
 */
exports.reportNews = async (req, res) => {
  try {
    const { newsId } = req.body;
    // No user authentication - reports are anonymous
    const userId = null;
    const reason = req.body.reason || 'User reported as suspicious';

    const news = await News.findById(newsId);

    if (!news) {
      return res.status(404).json({
        success: false,
        message: 'News not found'
      });
    }

    // Check if user already reported this news
    const existingReport = news.reports.find(
      report => report.userId && report.userId.toString() === userId?.toString()
    );

    if (existingReport) {
      return res.status(400).json({
        success: false,
        message: 'You have already reported this news'
      });
    }

    // Add report
    news.reports.push({
      userId: userId || null,
      reason,
      timestamp: new Date()
    });
    news.reportCount += 1;

    // Recalculate trust score
    news.trustScore = news.calculateTrustScore();

    await news.save();

    // If report count exceeds threshold, re-analyze
    if (news.reportCount >= 5) {
      logger.info(`High report count (${news.reportCount}) for news ${newsId}, re-analyzing...`);
      // Could trigger re-analysis here
    }

    res.status(200).json({
      success: true,
      message: 'News reported successfully',
      data: {
        reportCount: news.reportCount,
        trustScore: news.trustScore
      }
    });
  } catch (error) {
    logger.error('Report news error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to report news'
    });
  }
};

/**
 * Search news
 */
exports.searchNews = async (req, res) => {
  try {
    const { q, classification, minTrustScore, limit = 20, skip = 0 } = req.query;

    const query = {};

    if (q) {
      query.$text = { $search: q };
    }

    if (classification) {
      query['aiAnalysis.classification'] = classification;
    }

    if (minTrustScore) {
      query.trustScore = { $gte: parseInt(minTrustScore) };
    }

    const news = await News.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip))
      .select('title url source aiAnalysis.classification aiAnalysis.confidence trustScore createdAt')
      .lean();

    res.status(200).json({
      success: true,
      count: news.length,
      data: news
    });
  } catch (error) {
    logger.error('Search news error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search news'
    });
  }
};

/**
 * Fetch and store daily news from NewsAPI
 */
exports.fetchAndStoreDailyNews = async (req, res) => {
  try {
    const apiKey = process.env.NEWS_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        success: false,
        message: 'NewsAPI key not configured'
      });
    }

    // Fetch news from API
    const articles = await newsService.fetchDailyNews(apiKey);

    // Analyze and store each article
    const results = [];
    for (const article of articles) {
      try {
        // Check for duplicates
        const contentHash = newsService.generateContentHash(article.title, article.content);
        const duplicate = await newsService.checkDuplicate(contentHash);

        if (duplicate) {
          logger.info(`Skipping duplicate: ${article.title}`);
          continue;
        }

        // Analyze with AI
        const aiAnalysis = await aiService.analyzeNews(article.content || article.title);

        // Save to database
        const savedNews = await newsService.saveNews(article, aiAnalysis);
        results.push(savedNews._id);
      } catch (error) {
        logger.error(`Error processing article: ${article.title}`, error);
      }
    }

    res.status(200).json({
      success: true,
      message: `Processed ${results.length} news articles`,
      count: results.length
    });
  } catch (error) {
    logger.error('Fetch and store daily news error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch and store daily news'
    });
  }
};
