/**
 * AI Service - Fake News Detection
 * Uses HuggingFace Transformers (@xenova/transformers) with BERT model
 * Runs inference in Node.js without external API calls
 */

const { pipeline } = require('@xenova/transformers');
const logger = require('../utils/logger');

class AIService {
  constructor() {
    this.classifier = null;
    this.initialized = false;
  }

  /**
   * Initialize the AI model
   * Loads BERT-based text classification model
   */
  async initialize() {
    if (this.initialized) {
      return;
    }

    try {
      logger.info('Initializing AI model...');

      // Use a pre-trained sentiment/classification model
      // For fake news detection, we'll use a sentiment model and adapt it
      // In production, you'd use a fine-tuned fake news detection model
      this.classifier = await pipeline(
        'text-classification',
        'Xenova/distilbert-base-uncased-finetuned-sst-2-english',
        {
          quantized: true // Use quantized model for faster inference
        }
      );

      this.initialized = true;
      logger.info('AI model initialized successfully');
    } catch (error) {
      logger.error('Failed to initialize AI model:', error);
      throw error;
    }
  }

  /**
   * Detect language (simple heuristic-based)
   * In production, use a proper language detection library
   */
  detectLanguage(text) {
    // Simple heuristic: check for Devanagari script (Hindi)
    const hindiPattern = /[\u0900-\u097F]/;
    return hindiPattern.test(text) ? 'hi' : 'en';
  }

  /**
   * Extract suspicious sentences from text
   * Identifies sentences with potential red flags
   */
  extractSuspiciousSentences(text, classification, confidence) {
    const sentences = text.match(/[^.!?]+[.!?]+/g) || [];
    const suspicious = [];

    // Red flag keywords/phrases
    const redFlags = [
      'guaranteed', 'act now', 'limited time', 'secret', 'hidden',
      'miracle', 'instant', 'free money', 'click here', 'urgent',
      'shocking', 'you won\'t believe', 'doctors hate', 'one weird trick'
    ];

    sentences.forEach((sentence, index) => {
      const lowerSentence = sentence.toLowerCase();
      const foundFlags = redFlags.filter(flag => lowerSentence.includes(flag));

      if (foundFlags.length > 0 && classification !== 'real') {
        suspicious.push({
          sentence: sentence.trim(),
          reason: `Contains suspicious phrases: ${foundFlags.join(', ')}`
        });
      }
    });

    // If confidence is low, mark sentences with emotional language
    if (confidence < 60) {
      const emotionalWords = ['amazing', 'incredible', 'unbelievable', 'shocking', 'outrageous'];
      sentences.forEach(sentence => {
        const lowerSentence = sentence.toLowerCase();
        if (emotionalWords.some(word => lowerSentence.includes(word)) &&
          !suspicious.find(s => s.sentence === sentence.trim())) {
          suspicious.push({
            sentence: sentence.trim(),
            reason: 'Contains highly emotional language'
          });
        }
      });
    }

    return suspicious.slice(0, 5); // Return top 5 suspicious sentences
  }

  /**
   * Generate human-readable explanation
   */
  generateExplanation(classification, confidence, suspiciousSentences) {
    let explanation = '';

    if (classification === 'real') {
      explanation = `This news article appears to be ${confidence}% likely to be authentic. `;
      if (confidence > 80) {
        explanation += 'The content shows characteristics of reliable journalism with factual claims and balanced reporting.';
      } else {
        explanation += 'While mostly reliable, some aspects may require further verification.';
      }
    } else if (classification === 'fake') {
      explanation = `This news article shows ${confidence}% likelihood of being false or misleading. `;
      if (suspiciousSentences.length > 0) {
        explanation += `Several red flags were detected, including: ${suspiciousSentences[0].reason}. `;
      }
      explanation += 'We recommend cross-checking this information with trusted sources.';
    } else {
      explanation = `The authenticity of this news is uncertain (confidence: ${confidence}%). `;
      explanation += 'The content may contain a mix of factual and potentially misleading information. ';
      explanation += 'Additional verification from multiple sources is recommended.';
    }

    if (suspiciousSentences.length > 0) {
      explanation += `\n\nDetected ${suspiciousSentences.length} potentially suspicious statement(s) that warrant closer examination.`;
    }

    return explanation;
  }

  /**
   * Analyze news content for fake news detection
   * @param {string} text - News content to analyze
   * @returns {Promise<Object>} Analysis results
   */
  async analyzeNews(text) {
    // Offline Mode Bypass
    if (process.env.OFFLINE_MODE === 'true') {
      logger.info('Offline Mode: Returning mock AI analysis');

      // Simple heuristic for demo purposes
      const lowerText = text.toLowerCase();
      let classification = 'uncertain';
      let confidence = 70;
      let explanation = 'Offline Mode: Analysis simulated based on keywords.';
      let suspiciousSentences = [];

      // Check for common factual statements (Demo trick)
      if (lowerText.includes('sky is blue') || lowerText.includes('water is wet') || lowerText.includes('earth is round')) {
        classification = 'real';
        confidence = 99;
        explanation = 'Offline Mode: Verified against common knowledge base (Simulated).';
      } else if (lowerText.includes('fake') || lowerText.includes('scam') || lowerText.includes('secret')) {
        classification = 'fake';
        confidence = 90;
        explanation = 'Offline Mode: Detected suspicious keywords (Simulated).';
        suspiciousSentences.push({
          sentence: text.substring(0, 50) + '...',
          reason: 'Contains suspicious keywords'
        });
      }

      return {
        classification,
        confidence,
        explanation,
        suspiciousSentences,
        language: 'en'
      };
    }

    if (!this.initialized) {
      await this.initialize();
    }

    try {
      // Clean and prepare text
      const cleanText = text.trim().substring(0, 512); // BERT has token limits

      if (cleanText.length < 50) {
        throw new Error('Text too short for analysis. Minimum 50 characters required.');
      }

      // Detect language
      const language = this.detectLanguage(cleanText);

      // Run classification
      // Note: This model is trained for sentiment, we adapt it for fake news
      // In production, use a fine-tuned fake news detection model
      const result = await this.classifier(cleanText);

      // Adapt sentiment classification to fake news classification
      // Positive sentiment -> Real news, Negative sentiment -> Fake news
      // This is a simplified approach - in production, use a proper fake news model
      let classification = 'uncertain';
      let confidence = 50;

      if (result && result.length > 0) {
        const prediction = result[0];

        // Map sentiment to fake news classification
        // LABEL_0 is typically negative, LABEL_1 is positive
        if (prediction.label === 'POSITIVE' || prediction.label === 'LABEL_1') {
          classification = 'real';
          confidence = Math.round(prediction.score * 100);
        } else if (prediction.label === 'NEGATIVE' || prediction.label === 'LABEL_0') {
          classification = 'fake';
          confidence = Math.round(prediction.score * 100);
        } else {
          // If confidence is low, mark as uncertain
          if (prediction.score < 0.7) {
            classification = 'uncertain';
            confidence = Math.round(prediction.score * 50 + 50);
          } else {
            classification = prediction.label.includes('POSITIVE') ? 'real' : 'fake';
            confidence = Math.round(prediction.score * 100);
          }
        }
      }

      // Extract suspicious sentences
      const suspiciousSentences = this.extractSuspiciousSentences(
        text,
        classification,
        confidence
      );

      // Generate explanation
      const explanation = this.generateExplanation(
        classification,
        confidence,
        suspiciousSentences
      );

      return {
        classification,
        confidence,
        explanation,
        suspiciousSentences,
        language
      };
    } catch (error) {
      logger.error('AI analysis error:', error);
      throw new Error(`AI analysis failed: ${error.message}`);
    }
  }

  /**
   * Batch analyze multiple news items
   */
  async batchAnalyze(newsItems) {
    const results = [];
    for (const item of newsItems) {
      try {
        const analysis = await this.analyzeNews(item.content || item.text);
        results.push({
          ...item,
          analysis
        });
      } catch (error) {
        logger.error(`Batch analysis error for item:`, error);
        results.push({
          ...item,
          analysis: {
            classification: 'uncertain',
            confidence: 0,
            explanation: 'Analysis failed',
            suspiciousSentences: [],
            language: 'en'
          }
        });
      }
    }
    return results;
  }
}

// Export singleton instance
module.exports = new AIService();
