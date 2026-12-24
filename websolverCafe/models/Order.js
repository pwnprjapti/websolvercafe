import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  scriptId: { type: String, default: '' },
  scriptTitle: { type: String, required: true },
  plan: { type: String, required: true },
  price: { type: String, required: true },
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  whatsapp: { type: String, required: true },
  status: { type: String, default: 'pending' },
  createdAt: { type: String, default: () => new Date().toLocaleString() }
}, {
  timestamps: true,
  strict: false
});

export const Order = mongoose.models.Order || mongoose.model('Order', orderSchema);
