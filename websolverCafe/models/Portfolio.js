import mongoose from 'mongoose';

const portfolioSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  client: { type: String, required: true },
  category: { type: String, default: 'web' },
  categoryLabel: { type: String, default: 'Custom Web Dev' },
  image: { type: String, required: true },
  description: { type: String, required: true },
  results: { type: String, default: 'High ROI & scalability achieved' },
  technologies: [{ type: String }],
  liveUrl: { type: String, default: '' },
  playStoreUrl: { type: String, default: '' }
}, {
  timestamps: true
});

export const Portfolio = mongoose.models.Portfolio || mongoose.model('Portfolio', portfolioSchema);
