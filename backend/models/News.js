/**
 * News Model
 * Stores news articles with AI analysis results and trust scores
 * Auto-deletes after 48 hours using TTL index
 */

const mongoose = require('mongoose');

const newsSchema = new mongoose.Schema({
  // News content
  title: {
    type: String,
    required: true,
    trim: true,
    index: true
  },
  content: {
    type: String,
    required: true,
    trim: true
  },
  url: {
    type: String,
    trim: true,
    index: true,
    sparse: true
  },
  
  // Source information
  source: {
    name: {
      type: String,
      required: true,
      index: true
    },
    url: String,
    credibility: {
      type: String,
      enum: ['trusted', 'medium', 'low'],
      default: 'medium'
    }
  },
  
  // AI Analysis results
  aiAnalysis: {
    classification: {
      type: String,
      enum: ['real', 'fake', 'uncertain'],
      required: true,
      index: true
    },
    confidence: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },
    explanation: {
      type: String,
      required: true
    },
    suspiciousSentences: [{
      sentence: String,
      reason: String
    }],
    language: {
      type: String,
      enum: ['en', 'hi'],
      default: 'en'
    }
  },
  
  // Trust score (0-100)
  trustScore: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
    index: true
  },
  
  // User engagement
  reportCount: {
    type: Number,
    default: 0,
    index: true
  },
  reports: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    reason: String,
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Metadata
  category: {
    type: String,
    index: true
  },
  publishedAt: {
    type: Date,
    index: true
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  },
  
  // For duplicate detection
  contentHash: {
    type: String,
    index: true,
    sparse: true
  }
}, {
  timestamps: true
});

// TTL Index - Auto-delete after 48 hours
newsSchema.index({ createdAt: 1 }, { expireAfterSeconds: 172800 }); // 48 hours = 172800 seconds

// Compound indexes for common queries
newsSchema.index({ 'aiAnalysis.classification': 1, createdAt: -1 });
newsSchema.index({ trustScore: -1, createdAt: -1 });
newsSchema.index({ reportCount: -1, createdAt: -1 });
newsSchema.index({ 'source.name': 1, createdAt: -1 });

// Text search index
newsSchema.index({ title: 'text', content: 'text' });

// Method to calculate trust score
newsSchema.methods.calculateTrustScore = function() {
  let score = 0;
  
  // AI confidence contributes 60% of the score
  const aiWeight = 0.6;
  if (this.aiAnalysis.classification === 'real') {
    score += this.aiAnalysis.confidence * aiWeight;
  } else if (this.aiAnalysis.classification === 'fake') {
    score += (100 - this.aiAnalysis.confidence) * aiWeight;
  } else {
    score += 50 * aiWeight; // Uncertain gets middle score
  }
  
  // Source credibility contributes 30%
  const sourceWeight = 0.3;
  const credibilityScores = {
    'trusted': 100,
    'medium': 50,
    'low': 20
  };
  score += credibilityScores[this.source.credibility] * sourceWeight;
  
  // Report count penalty (10%)
  const reportWeight = 0.1;
  const reportPenalty = Math.min(this.reportCount * 5, 50); // Max 50 point penalty
  score += (100 - reportPenalty) * reportWeight;
  
  return Math.round(Math.max(0, Math.min(100, score)));
};

// Pre-save hook to calculate trust score
newsSchema.pre('save', function(next) {
  if (this.isModified('aiAnalysis') || this.isModified('source.credibility') || this.isModified('reportCount')) {
    this.trustScore = this.calculateTrustScore();
  }
  next();
});

module.exports = mongoose.model('News', newsSchema);
