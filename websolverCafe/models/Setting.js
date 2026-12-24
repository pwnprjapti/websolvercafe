import mongoose from 'mongoose';

const settingSchema = new mongoose.Schema({
  key: { type: String, default: 'global_settings', unique: true },
  siteSettings: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  adminPassword: { type: String, default: 'admin123' },
  passwordVersion: { type: Number, default: 1 },
  stats: [{
    label: { type: String },
    value: { type: String },
    desc: { type: String }
  }]
}, {
  timestamps: true,
  strict: false
});

export const Setting = mongoose.models.Setting || mongoose.model('Setting', settingSchema);
