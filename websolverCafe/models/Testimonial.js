import mongoose from 'mongoose';

const testimonialSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  role: { type: String, required: true },
  company: { type: String, required: true },
  avatar: { type: String, default: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80' },
  content: { type: String, required: true },
  rating: { type: Number, default: 5 }
}, {
  timestamps: true
});

export const Testimonial = mongoose.models.Testimonial || mongoose.model('Testimonial', testimonialSchema);
