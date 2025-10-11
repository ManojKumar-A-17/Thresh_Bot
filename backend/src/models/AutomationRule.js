import mongoose from 'mongoose';

const automationRuleSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  symbol: {
    type: String,
    required: true,
    trim: true,
    uppercase: true,
  },
  type: {
    type: String,
    enum: ['buy', 'sell'],
    required: true,
  },
  // Price threshold
  threshold: {
    type: Number,
    required: true,
  },
  // For buy: amount to invest in dollars
  // For sell: percentage of holdings to sell (1-100)
  amount: {
    type: Number,
    required: true,
    min: 1,
  },
  // Check interval in minutes
  interval: {
    type: Number,
    required: true,
    default: 5,
    min: 1,
  },
  enabled: {
    type: Boolean,
    default: true,
  },
  lastChecked: {
    type: Date,
    default: null,
  },
  lastTriggered: {
    type: Date,
    default: null,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Update the updatedAt field on save
automationRuleSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Add compound index for faster lookups
automationRuleSchema.index({ userId: 1, symbol: 1, type: 1 });

export const AutomationRule = mongoose.model('AutomationRule', automationRuleSchema);
