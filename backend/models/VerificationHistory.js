/**
 * Verification History Model
 * Stores user's verification history for tracking and management
 */

const mongoose = require('mongoose');

const verificationHistorySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  newsId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'News',
    index: true
  },
  // Store verification data for history even if news is deleted
  verificationData: {
    title: String,
    content: String,
    url: String,
    classification: {
      type: String,
      enum: ['real', 'fake', 'uncertain'],
      required: true
    },
    confidence: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },
    trustScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },
    explanation: String,
    source: {
      name: String,
      credibility: String
    },
    language: String
  },
  verifiedAt: {
    type: Date,
    default: Date.now,
    index: true
  }
}, {
  timestamps: true
});

// Compound index for user's history queries
verificationHistorySchema.index({ userId: 1, verifiedAt: -1 });
verificationHistorySchema.index({ userId: 1, 'verificationData.classification': 1 });

module.exports = mongoose.model('VerificationHistory', verificationHistorySchema);
