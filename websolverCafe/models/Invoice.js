import mongoose from 'mongoose';

const invoiceSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  invoiceNumber: { type: String, required: true },
  clientName: { type: String, default: '' },
  clientCompany: { type: String, default: '' },
  clientEmail: { type: String, default: '' },
  clientPhone: { type: String, default: '' },
  clientAddress: { type: String, default: '' },
  issueDate: { type: String, default: '' },
  dueDate: { type: String, default: '' },
  items: [{
    id: { type: String },
    name: { type: String, required: true },
    description: { type: String, default: '' },
    cost: { type: Number, default: 0 },
    quantity: { type: Number, default: 1 },
    total: { type: Number, default: 0 }
  }],
  subtotal: { type: Number, default: 0 },
  discount: { type: Number, default: 0 },
  taxRate: { type: Number, default: 0 },
  taxAmount: { type: Number, default: 0 },
  total: { type: Number, default: 0 },
  totalInWords: { type: String, default: '' },
  notes: { type: String, default: '' },
  bankDetails: {
    bankName: { type: String, default: 'HDFC Bank' },
    accountNumber: { type: String, default: '' },
    ifsc: { type: String, default: '' },
    upiId: { type: String, default: '' }
  },
  status: { type: String, default: 'Paid' }
}, {
  timestamps: true
});

export const Invoice = mongoose.models.Invoice || mongoose.model('Invoice', invoiceSchema);
