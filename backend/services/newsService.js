/**
 * News Service
 * Handles news fetching, URL extraction, and data management
 */

const axios = require('axios');
const cheerio = require('cheerio');
const crypto = require('crypto');
const News = require('../models/News');
const Source = require('../models/Source');
const logger = require('../utils/logger');

class NewsService {
  constructor() {
    this.memoryCache = new Map(); // Simple in-memory cache
    this.CACHE_TTL = 24 * 60 * 60 * 1000; // 24 hours
    this.FUZZY_THRESHOLD = 85; // % similarity for cache hit
    
    // Cleanup expired cache entries periodically
    this.startCacheCleanup();
  }

  /**
   * Cleanup expired cache entries
   */
  startCacheCleanup() {
    setInterval(() => {
      const now = Date.now();
      let cleaned = 0;
      
      for (const [key, value] of this.memoryCache.entries()) {
        if (now - value.timestamp > this.CACHE_TTL) {
          this.memoryCache.delete(key);
          cleaned++;
        }
      }
      
      if (cleaned > 0) {
        logger.info(`Cache cleanup: Removed ${cleaned} expired entries`);
      }
    }, 60 * 60 * 1000); // Run every hour
  }

  /**
   * Find in cache using fuzzy matching
   * Returns { data, cacheType, similarity } for better tracking
   */
  findInCache(content) {
    // Check for exact match first
    const contentHash = this.generateContentHash('', content);
    for (const [key, value] of this.memoryCache.entries()) {
      // Check if cache entry is expired
      if (Date.now() - value.timestamp > this.CACHE_TTL) {
        this.memoryCache.delete(key);
        continue;
      }
      
      if (value.contentHash === contentHash) {
        logger.info('Cache HIT (Exact)');
        return {
          data: value.data,
          cacheType: 'exact',
          similarity: 100
        };
      }
    }

    // Check for fuzzy match
    const { similarity } = require('../utils/stringUtils');
    let bestMatch = null;
    let bestScore = 0;

    for (const [key, value] of this.memoryCache.entries()) {
      // Check if cache entry is expired
      if (Date.now() - value.timestamp > this.CACHE_TTL) {
        this.memoryCache.delete(key);
        continue;
      }
      
      // Skip if content length difference is too big to match
      if (Math.abs(content.length - value.contentLength) > content.length * 0.2) continue;

      const score = similarity(content, value.originalContent);
      if (score >= this.FUZZY_THRESHOLD && score > bestScore) {
        bestScore = score;
        bestMatch = {
          data: value.data,
          cacheType: 'fuzzy',
          similarity: score
        };
      }
    }

    if (bestMatch) {
      logger.info(`Cache HIT (Fuzzy: ${bestScore.toFixed(1)}%)`);
      return bestMatch;
    }

    return null;
  }

  /**
   * Add to cache
   */
  addToCache(content, data) {
    const contentHash = this.generateContentHash('', content);
    this.memoryCache.set(contentHash, {
      contentHash,
      originalContent: content,
      contentLength: content.length,
      data,
      timestamp: Date.now()
    });

    // Cleanup old entries if cache gets too big
    if (this.memoryCache.size > 1000) {
      const oldestKey = this.memoryCache.keys().next().value;
      this.memoryCache.delete(oldestKey);
    }
  }

  /**
   * Extract content from URL
   */
  async extractFromURL(url) {
    try {
      const response = await axios.get(url, {
        timeout: 10000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });

      const $ = cheerio.load(response.data);

      // Remove script and style elements
      $('script, style, nav, footer, header, aside').remove();

      // Try to extract title
      const title = $('title').text() ||
        $('meta[property="og:title"]').attr('content') ||
        $('h1').first().text() ||
        'Untitled';

      // Try to extract main content
      let content = '';

      // Try common article selectors
      const articleSelectors = [
        'article',
        '.article-content',
        '.post-content',
        '.entry-content',
        '[role="article"]',
        '.story-body',
        '.content'
      ];

      for (const selector of articleSelectors) {
        const article = $(selector).first();
        if (article.length > 0) {
          content = article.text().trim();
          if (content.length > 200) break;
        }
      }

      // Fallback: get all paragraph text
      if (content.length < 200) {
        content = $('p').map((i, el) => $(el).text()).get().join(' ').trim();
      }

      // Extract source name from URL
      const urlObj = new URL(url);
      const sourceName = urlObj.hostname.replace('www.', '').split('.')[0];

      return {
        title: title.trim(),
        content: content.substring(0, 5000), // Limit content length
        source: {
          name: sourceName,
          url: urlObj.origin
        },
        url: url
      };
    } catch (error) {
      logger.error('URL extraction error:', error);
      throw new Error(`Failed to extract content from URL: ${error.message}`);
    }
  }

  /**
   * Generate content hash for duplicate detection
   */
  generateContentHash(title, content) {
    const combined = `${title}${content}`.toLowerCase().trim();
    return crypto.createHash('md5').update(combined).digest('hex');
  }

  /**
   * Check for duplicate news
   */
  async checkDuplicate(contentHash) {
    if (!contentHash) return null;

    if (global.dbConnected === false) {
      return null; // No duplicates in offline mode (except cache)
    }

    const duplicate = await News.findOne({ contentHash });
    return duplicate;
  }

  /**
   * Get or create source
   */
  async getOrCreateSource(sourceName, sourceUrl) {
    if (global.dbConnected === false) {
      return {
        _id: 'mock_source_id',
        name: sourceName,
        url: sourceUrl,
        credibility: 'medium'
      };
    }

    let source = await Source.findOne({ name: sourceName });

    if (!source) {
      // Determine initial credibility based on known trusted sources
      const trustedSources = ['bbc', 'reuters', 'ap', 'npr', 'theguardian', 'nytimes'];
      const credibility = trustedSources.some(ts =>
        sourceName.toLowerCase().includes(ts)
      ) ? 'trusted' : 'medium';

      source = await Source.create({
        name: sourceName,
        url: sourceUrl,
        credibility
      });
    }

    return source;
  }

  /**
   * Save news to database
   */
  async saveNews(newsData, aiAnalysis) {
    try {
      // Add to memory cache
      const cachedNews = {
        _id: global.dbConnected === false ? 'mock_news_id_' + Date.now() : undefined,
        title: newsData.title,
        content: newsData.content,
        url: newsData.url,
        source: {
          name: newsData.source.name,
          url: newsData.source.url,
          credibility: 'medium'
        },
        aiAnalysis,
        createdAt: new Date(),
        trustScore: 85 // Mock score
      };

      this.addToCache(newsData.content, cachedNews);

      if (global.dbConnected === false) {
        logger.info('Offline Mode: Returning in-memory news object');
        return cachedNews;
      }

      // Generate content hash
      const contentHash = this.generateContentHash(newsData.title, newsData.content);

      // Check for duplicates
      const duplicate = await this.checkDuplicate(contentHash);
      if (duplicate) {
        return duplicate;
      }

      // Get or create source
      const source = await this.getOrCreateSource(
        newsData.source.name,
        newsData.source.url
      );

      // Create news document
      const news = await News.create({
        title: newsData.title,
        content: newsData.content,
        url: newsData.url,
        source: {
          name: source.name,
          url: source.url || newsData.source.url,
          credibility: source.credibility
        },
        aiAnalysis: {
          classification: aiAnalysis.classification,
          confidence: aiAnalysis.confidence,
          explanation: aiAnalysis.explanation,
          suspiciousSentences: aiAnalysis.suspiciousSentences,
          language: aiAnalysis.language
        },
        contentHash,
        publishedAt: newsData.publishedAt || new Date(),
        category: newsData.category
      });

      // Update source statistics
      await this.updateSourceStats(source._id, aiAnalysis.classification);

      return news;
    } catch (error) {
      logger.error('Save news error:', error);
      throw error;
    }
  }

  /**
   * Update source statistics
   */
  async updateSourceStats(sourceId, classification) {
    if (global.dbConnected === false) return;

    const source = await Source.findById(sourceId);
    if (!source) return;

    source.totalArticles += 1;
    if (classification === 'real') {
      source.realCount += 1;
    } else if (classification === 'fake') {
      source.fakeCount += 1;
    }

    // Recalculate average trust score
    const newsItems = await News.find({ 'source.name': source.name });
    if (newsItems.length > 0) {
      const avgScore = newsItems.reduce((sum, item) => sum + item.trustScore, 0) / newsItems.length;
      source.averageTrustScore = Math.round(avgScore);
    }

    source.lastAnalyzed = new Date();
    await source.save();
  }

  /**
   * Fetch daily news from NewsAPI
   */
  async fetchDailyNews(apiKey) {
    try {
      if (!apiKey) {
        throw new Error('NewsAPI key not configured');
      }

      const response = await axios.get('https://newsapi.org/v2/top-headlines', {
        params: {
          country: 'us',
          pageSize: 20,
          apiKey: apiKey
        },
        timeout: 10000
      });

      if (response.data.status !== 'ok') {
        throw new Error('NewsAPI returned error');
      }

      const articles = response.data.articles.map(article => ({
        title: article.title,
        content: article.description || article.content || '',
        url: article.url,
        source: {
          name: article.source.name,
          url: article.url ? new URL(article.url).origin : ''
        },
        publishedAt: new Date(article.publishedAt),
        imageUrl: article.urlToImage
      }));

      return articles;
    } catch (error) {
      logger.error('Fetch daily news error:', error);
      throw new Error(`Failed to fetch daily news: ${error.message}`);
    }
  }
}

module.exports = new NewsService();
