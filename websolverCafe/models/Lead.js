import mongoose from 'mongoose';

const leadSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  email: { type: String, required: true },
  mobile: { type: String, default: '' },
  phone: { type: String, default: '' },
  websiteType: { type: String, default: 'Custom Web Development' },
  service: { type: String, default: 'Custom Web Development' },
  preferredContact: { type: String, default: 'WhatsApp' },
  businessDetails: { type: String, default: '' },
  description: { type: String, default: '' },
  budget: { type: String, default: '' },
  timeline: { type: String, default: '' },
  status: { type: String, default: 'new' },
  createdAt: { type: String, default: () => new Date().toLocaleString() }
}, {
  timestamps: true,
  strict: false
});

export const Lead = mongoose.models.Lead || mongoose.model('Lead', leadSchema);
