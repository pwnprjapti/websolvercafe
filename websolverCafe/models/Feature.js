import mongoose from 'mongoose';

const featureSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  description: { type: String, default: '' },
  cost: { type: Number, required: true, default: 0 },
  category: { type: String, default: 'General' }
}, {
  timestamps: true
});

export const Feature = mongoose.models.Feature || mongoose.model('Feature', featureSchema);
