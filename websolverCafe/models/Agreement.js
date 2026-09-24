import mongoose from 'mongoose';

const agreementSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  agreementNumber: { type: String, required: true },
  projectTitle: { type: String, default: 'Custom Software Development & Implementation' },
  clientName: { type: String, default: '' },
  clientTitle: { type: String, default: 'Authorized Representative' },
  clientCompany: { type: String, default: '' },
  clientEmail: { type: String, default: '' },
  clientPhone: { type: String, default: '' },
  clientAddress: { type: String, default: '' },
  agreementDate: { type: String, default: '' },
  effectiveDate: { type: String, default: '' },
  timeline: { type: String, default: '4 - 6 Weeks' },
  warrantyPeriod: { type: String, default: '30 Days Post-Launch Free Bug Support' },
  features: [{
    id: { type: String },
    name: { type: String, required: true },
    description: { type: String, default: '' },
    cost: { type: Number, default: 0 }
  }],
  totalCost: { type: Number, default: 0 },
  paymentSchedule: { type: String, default: '' },
  scopeOfWorkTerms: { type: String, default: '' },
  intellectualPropertyTerms: { type: String, default: '' },
  confidentialityTerms: { type: String, default: '' },
  terminationTerms: { type: String, default: '' },
  governingLaw: { type: String, default: 'Jurisdiction of Sagar, Madhya Pradesh, India' },
  status: { type: String, default: 'Draft' }
}, {
  timestamps: true
});

export const Agreement = mongoose.models.Agreement || mongoose.model('Agreement', agreementSchema);
