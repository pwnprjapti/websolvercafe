import mongoose from 'mongoose';

const ourProjectSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  tagline: { type: String, default: '' },
  badge: { type: String, default: 'In-House Product' },
  category: { type: String, default: 'tools' },
  description: { type: String, required: true },
  image: { type: String, required: true },
  technologies: [{ type: String }],
  status: { type: String, default: 'Production Ready' },
  demoUrl: { type: String, default: '' },
  highlights: { type: String, default: '' }
}, {
  timestamps: true
});

export const OurProject = mongoose.models.OurProject || mongoose.model('OurProject', ourProjectSchema);
