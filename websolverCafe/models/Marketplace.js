import mongoose from 'mongoose';

const marketplaceSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  category: { type: String, default: 'script' },
  categoryLabel: { type: String, default: 'Automation Script' },
  price: { type: String, default: '' },
  price3Months: { type: String, default: '' },
  pricePermanent: { type: String, default: '' },
  customPlansConfigured: { type: Boolean, default: false },
  originalPrice: { type: String, default: '' },
  version: { type: String, default: 'v1.0' },
  license: { type: String, default: 'Commercial License' },
  shortDesc: { type: String, default: '' },
  features: [{ type: String }],
  techTags: [{ type: String }],
  buyUrl: { type: String, default: '' },
  demoUrl: { type: String, default: '' },
  zipFilePath: { type: String, default: '' },
  zipFileName: { type: String, default: '' },
  featured: { type: Boolean, default: true }
}, {
  timestamps: true
});

export const Marketplace = mongoose.models.Marketplace || mongoose.model('Marketplace', marketplaceSchema);
