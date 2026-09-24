import mongoose from 'mongoose';

const proposalSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  proposalNumber: { type: String, required: true },
  projectTitle: { type: String, default: 'Custom Software Solution & Digital Engineering' },
  clientName: { type: String, default: '' },
  clientTitle: { type: String, default: 'Decision Maker' },
  clientCompany: { type: String, default: '' },
  clientEmail: { type: String, default: '' },
  clientPhone: { type: String, default: '' },
  clientAddress: { type: String, default: '' },
  proposalDate: { type: String, default: '' },
  validUntil: { type: String, default: '' },
  executiveSummary: { type: String, default: '' },
  proposedSolution: { type: String, default: '' },
  techStack: { type: String, default: 'React / Next.js, Node.js, Express, MongoDB, Tailwind CSS, AWS Cloud' },
  timeline: { type: String, default: '4 - 6 Weeks' },
  features: [{
    id: { type: String },
    name: { type: String, required: true },
    description: { type: String, default: '' },
    cost: { type: Number, default: 0 }
  }],
  subtotal: { type: Number, default: 0 },
  discount: { type: Number, default: 0 },
  totalCost: { type: Number, default: 0 },
  deliverablesRoadmap: { type: String, default: '' },
  paymentTerms: { type: String, default: '40% Project Kickoff, 40% Staging Approval, 20% Final Production Launch' },
  warrantySupport: { type: String, default: '30 Days Complimentary Post-Deployment Bug Support & SLA' },
  status: { type: String, default: 'Sent' }
}, {
  timestamps: true
});

export const Proposal = mongoose.models.Proposal || mongoose.model('Proposal', proposalSchema);
