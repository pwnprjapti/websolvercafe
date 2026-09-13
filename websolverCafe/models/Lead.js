import mongoose from 'mongoose';

const leadSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, default: '' },
  service: { type: String, default: '' },
  budget: { type: String, default: '' },
  timeline: { type: String, default: '' },
  description: { type: String, default: '' },
  status: { type: String, default: 'new' },
  createdAt: { type: String, default: () => new Date().toLocaleString() }
}, {
  timestamps: true
});

export const Lead = mongoose.models.Lead || mongoose.model('Lead', leadSchema);
