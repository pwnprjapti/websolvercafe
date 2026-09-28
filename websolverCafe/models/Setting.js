import mongoose from 'mongoose';

const settingSchema = new mongoose.Schema({
  key: { type: String, default: 'global_settings', unique: true },
  siteSettings: {
    whatsappNumber: { type: String, default: '919999999999' },
    contactEmail: { type: String, default: 'contact@websolvercafe.com' },
    officeAddress: { type: String, default: 'Behind Makroniya Railway Station, Sagar, Madhya Pradesh, India - 470004' },
    companyName: { type: String, default: 'WebSolverCafe' },
    tagline: { type: String, default: 'SOLVE • BUILD • GROW' }
  },
  adminPassword: { type: String, default: 'admin123' },
  passwordVersion: { type: Number, default: 1 },
  stats: [{
    label: { type: String },
    value: { type: String },
    desc: { type: String }
  }]
}, {
  timestamps: true
});

export const Setting = mongoose.models.Setting || mongoose.model('Setting', settingSchema);
