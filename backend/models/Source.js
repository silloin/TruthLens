/**
 * Source Model
 * Tracks news source credibility and metadata
 */

const mongoose = require('mongoose');

const sourceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    index: true
  },
  url: {
    type: String,
    trim: true
  },
  credibility: {
    type: String,
    enum: ['trusted', 'medium', 'low'],
    default: 'medium',
    index: true
  },
  description: String,
  
  // Statistics
  totalArticles: {
    type: Number,
    default: 0
  },
  realCount: {
    type: Number,
    default: 0
  },
  fakeCount: {
    type: Number,
    default: 0
  },
  averageTrustScore: {
    type: Number,
    default: 50
  },
  
  // Metadata
  verified: {
    type: Boolean,
    default: false
  },
  lastAnalyzed: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for credibility queries
sourceSchema.index({ credibility: 1, averageTrustScore: -1 });

module.exports = mongoose.model('Source', sourceSchema);
