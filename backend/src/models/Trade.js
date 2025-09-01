import mongoose from 'mongoose';

const LogSchema = new mongoose.Schema(
  {
    ts: { type: Date, default: Date.now },
    text: { type: String, required: true },
  },
  { _id: false }
);

const TradeSchema = new mongoose.Schema(
  {
    userId: { type: String },
    symbol: { type: String, required: true, uppercase: true, trim: true },
  thresholdAmount: { type: Number, required: false, min: 0 },
    buyPrice: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 0 },
    investment: { type: Number, required: true, min: 0 },
    targetMultiplier: { type: Number, required: true, default: 1.4 },
    targetPrice: { type: Number, required: true, min: 0 },
    stopLossPrice: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ['PENDING', 'OPEN', 'CLOSED'],
      default: 'OPEN',
      index: true,
    },
    createdAt: { type: Date, default: Date.now },
    closedAt: { type: Date },
    closedReason: { type: String },
    logs: { type: [LogSchema], default: [] },
  },
  { versionKey: false }
);

export const Trade = mongoose.model('Trade', TradeSchema);

