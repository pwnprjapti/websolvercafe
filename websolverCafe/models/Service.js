import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  slug: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  shortDesc: { type: String, required: true },
  fullDesc: { type: String, default: '' },
  iconName: { type: String, default: 'Globe' },
  timeline: { type: String, default: '3 - 6 Weeks' },
  deliverables: [{ type: String }],
  features: [{ type: String }],
  techTags: [{ type: String }]
}, {
  timestamps: true
});

export const Service = mongoose.models.Service || mongoose.model('Service', serviceSchema);
