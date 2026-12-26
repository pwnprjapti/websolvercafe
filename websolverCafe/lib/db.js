import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';

import { Service } from '../models/Service.js';
import { Portfolio } from '../models/Portfolio.js';
import { OurProject } from '../models/OurProject.js';
import { Testimonial } from '../models/Testimonial.js';
import { Lead } from '../models/Lead.js';
import { Order } from '../models/Order.js';
import { Setting } from '../models/Setting.js';
import { Feature } from '../models/Feature.js';
import { Invoice } from '../models/Invoice.js';
import { Agreement } from '../models/Agreement.js';
import { Proposal } from '../models/Proposal.js';
import { Marketplace } from '../models/Marketplace.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_PATH = path.join(__dirname, '..', 'data', 'database.json');
const BACKUP_PATH = path.join(__dirname, '..', 'data', 'database.backup.json');

// Ensure database file exists for local fallback
function initLocalDb() {
  if (!fs.existsSync(DB_PATH)) {
    if (fs.existsSync(BACKUP_PATH)) {
      fs.copyFileSync(BACKUP_PATH, DB_PATH);
    } else {
      fs.writeFileSync(DB_PATH, JSON.stringify({ siteSettings: {}, stats: [], services: [], portfolio: [], ourProjects: [], testimonials: [], leads: [], features: [], invoices: [], agreements: [], proposals: [] }, null, 2));
    }
  }
  if (!fs.existsSync(BACKUP_PATH) && fs.existsSync(DB_PATH)) {
    fs.copyFileSync(DB_PATH, BACKUP_PATH);
  }
}

initLocalDb();

export function getLocalDb() {
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    return JSON.parse(raw);
  } catch (e) {
    return { siteSettings: {}, stats: [], services: [], portfolio: [], ourProjects: [], testimonials: [], leads: [], features: [], invoices: [], agreements: [], proposals: [] };
  }
}

export function saveLocalDb(data) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
  } catch (e) {
    console.error('[Database] Failed to write local DB:', e.message);
  }
}

// ----------------------------------------------------
// MongoDB Connection & Auto-Seeding
// ----------------------------------------------------
let isConnecting = false;

export function isMongoConnected() {
  return mongoose.connection.readyState === 1;
}

export function getMongoStatus() {
  switch (mongoose.connection.readyState) {
    case 0: return 'disconnected';
    case 1: return 'connected';
    case 2: return 'connecting';
    case 3: return 'disconnecting';
    default: return 'unknown';
  }
}

export async function connectMongo() {
  if (isMongoConnected() || isConnecting) return;
  
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/websolvercafe';
  isConnecting = true;

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 3000,
      connectTimeoutMS: 3000
    });
    isConnecting = false;
    await seedMongoIfEmpty();

    // Startup reset hook for cloud deployments (e.g. Render)
    if (process.env.RESET_ADMIN_PASSWORD && process.env.RESET_ADMIN_PASSWORD.trim().length >= 6) {
      try {
        const resetPass = process.env.RESET_ADMIN_PASSWORD.trim();
        const hashed = await bcrypt.hash(resetPass, 12);
        const newVersion = Date.now();
        await Setting.findOneAndUpdate(
          { key: 'global_settings' },
          { $set: { adminPassword: hashed, passwordVersion: newVersion } },
          { upsert: true }
        );
        console.log('[MongoDB Auth] 🔑 Admin password successfully reset in MongoDB database from RESET_ADMIN_PASSWORD!');
      } catch (err) {
        console.error('[MongoDB Auth] Failed to reset admin password from RESET_ADMIN_PASSWORD:', err.message);
      }
    }
  } catch (err) {
    isConnecting = false;
    console.warn(`[MongoDB] Notice: Could not connect to MongoDB (${err.message}). Using local JSON database (data/database.json) fallback.`);
  }
}

// Auto-seed MongoDB from database.json if collections are empty
async function seedMongoIfEmpty() {
  try {
    const serviceCount = await Service.countDocuments();
    if (serviceCount > 0) return; // Already seeded

    console.log('[MongoDB] Collections empty, seeding initial data from database.json...');
    const local = getLocalDb();

    if (local.services && local.services.length) {
      await Service.insertMany(local.services);
    }
    if (local.portfolio && local.portfolio.length) {
      await Portfolio.insertMany(local.portfolio);
    }
    if (local.ourProjects && local.ourProjects.length) {
      await OurProject.insertMany(local.ourProjects);
    }
    if (local.testimonials && local.testimonials.length) {
      await Testimonial.insertMany(local.testimonials);
    }
    if (local.leads && local.leads.length) {
      await Lead.insertMany(local.leads);
    }
    if (local.features && local.features.length) {
      await Feature.insertMany(local.features);
    }
    if (local.invoices && local.invoices.length) {
      await Invoice.insertMany(local.invoices);
    }
    if (local.agreements && local.agreements.length) {
      await Agreement.insertMany(local.agreements);
    }
    if (local.proposals && local.proposals.length) {
      await Proposal.insertMany(local.proposals);
    }
    
    const rawAdminPass = process.env.ADMIN_PASSWORD || local.adminPassword;
    let hashedSeedPass = rawAdminPass;
    if (rawAdminPass && !rawAdminPass.startsWith('$2a$') && !rawAdminPass.startsWith('$2b$')) {
      hashedSeedPass = await bcrypt.hash(rawAdminPass, 12);
    }

    // Setting
    await Setting.findOneAndUpdate(
      { key: 'global_settings' },
      {
        key: 'global_settings',
        siteSettings: {
          whatsappNumber: process.env.WHATSAPP_NUMBER || local.siteSettings?.whatsappNumber || '919999999999',
          contactEmail: process.env.CONTACT_EMAIL || local.siteSettings?.contactEmail || 'contact@websolvercafe.com',
          officeAddress: process.env.OFFICE_ADDRESS || local.siteSettings?.officeAddress || 'India (Remote Worldwide)',
          companyName: process.env.COMPANY_NAME || local.siteSettings?.companyName || 'Pawan.dev',
          tagline: process.env.COMPANY_TAGLINE || local.siteSettings?.tagline || 'Build • Trust • Grow'
        },
        ...(hashedSeedPass ? { adminPassword: hashedSeedPass } : {}),
        stats: local.stats || []
      },
      { upsert: true, new: true }
    );

    console.log('[MongoDB] Database seeding completed successfully.');
  } catch (err) {
    console.error('[MongoDB] Seeding error:', err.message);
  }
}

// Initialize connection attempt in background
connectMongo();

// ----------------------------------------------------
// Services CRUD (Async Hybrid)
// ----------------------------------------------------
export async function getServices() {
  if (isMongoConnected()) {
    try {
      return await Service.find().sort({ createdAt: -1 }).lean();
    } catch (e) {
      console.error('[MongoDB] getServices error:', e.message);
    }
  }
  return getLocalDb().services || [];
}

export async function addService(serviceData) {
  const newId = 'srv-' + Date.now();
  const slug = serviceData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const doc = {
    ...serviceData,
    id: newId,
    slug
  };

  if (isMongoConnected()) {
    try {
      const created = await Service.create(doc);
      return created.toObject();
    } catch (e) {
      console.error('[MongoDB] addService error:', e.message);
    }
  }

  const local = getLocalDb();
  local.services.unshift(doc);
  saveLocalDb(local);
  return doc;
}

export async function updateService(id, updated) {
  const patch = { ...updated };
  if (patch.title && !patch.slug) {
    patch.slug = patch.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
  }

  if (isMongoConnected()) {
    try {
      await Service.findOneAndUpdate({ id }, patch, { new: true });
    } catch (e) {
      console.error('[MongoDB] updateService error:', e.message);
    }
  }

  const local = getLocalDb();
  local.services = (local.services || []).map(s => s.id === id ? { ...s, ...patch, id } : s);
  saveLocalDb(local);
  return patch;
}

export async function deleteService(id) {
  if (isMongoConnected()) {
    try {
      await Service.findOneAndDelete({ id });
    } catch (e) {
      console.error('[MongoDB] deleteService error:', e.message);
    }
  }

  const local = getLocalDb();
  local.services = (local.services || []).filter(s => s.id !== id);
  saveLocalDb(local);
}

// ----------------------------------------------------
// Portfolio Projects CRUD (Async Hybrid)
// ----------------------------------------------------
export async function getPortfolio() {
  if (isMongoConnected()) {
    try {
      return await Portfolio.find().sort({ createdAt: -1 }).lean();
    } catch (e) {
      console.error('[MongoDB] getPortfolio error:', e.message);
    }
  }
  return getLocalDb().portfolio || [];
}

export async function addProject(projectData) {
  const newId = 'proj-' + Date.now();
  const doc = { ...projectData, id: newId };

  if (isMongoConnected()) {
    try {
      const created = await Portfolio.create(doc);
      return created.toObject();
    } catch (e) {
      console.error('[MongoDB] addProject error:', e.message);
    }
  }

  const local = getLocalDb();
  local.portfolio.unshift(doc);
  saveLocalDb(local);
  return doc;
}

export async function updateProject(id, updated) {
  const patch = { ...updated };

  if (isMongoConnected()) {
    try {
      await Portfolio.findOneAndUpdate({ id }, patch, { new: true });
    } catch (e) {
      console.error('[MongoDB] updateProject error:', e.message);
    }
  }

  const local = getLocalDb();
  local.portfolio = (local.portfolio || []).map(p => p.id === id ? { ...p, ...patch, id } : p);
  saveLocalDb(local);
  return patch;
}

export async function deleteProject(id) {
  if (isMongoConnected()) {
    try {
      await Portfolio.findOneAndDelete({ id });
      return;
    } catch (e) {
      console.error('[MongoDB] deleteProject error:', e.message);
    }
  }

  const local = getLocalDb();
  local.portfolio = local.portfolio.filter(p => p.id !== id);
  saveLocalDb(local);
}

// ----------------------------------------------------
// Our In-House Projects CRUD (Async Hybrid)
// ----------------------------------------------------
export async function getOurProjects() {
  if (isMongoConnected()) {
    try {
      return await OurProject.find().sort({ createdAt: -1 }).lean();
    } catch (e) {
      console.error('[MongoDB] getOurProjects error:', e.message);
    }
  }
  return getLocalDb().ourProjects || [];
}

export async function addOurProject(projectData) {
  const newId = 'ihp-' + Date.now();
  const doc = { ...projectData, id: newId };

  if (isMongoConnected()) {
    try {
      const created = await OurProject.create(doc);
      return created.toObject();
    } catch (e) {
      console.error('[MongoDB] addOurProject error:', e.message);
    }
  }

  const local = getLocalDb();
  if (!local.ourProjects) local.ourProjects = [];
  local.ourProjects.unshift(doc);
  saveLocalDb(local);
  return doc;
}

export async function updateOurProject(id, updated) {
  if (isMongoConnected()) {
    try {
      await OurProject.findOneAndUpdate({ id }, updated);
      return;
    } catch (e) {
      console.error('[MongoDB] updateOurProject error:', e.message);
    }
  }

  const local = getLocalDb();
  if (!local.ourProjects) local.ourProjects = [];
  local.ourProjects = local.ourProjects.map(p => p.id === id ? { ...p, ...updated, id } : p);
  saveLocalDb(local);
}

export async function deleteOurProject(id) {
  if (isMongoConnected()) {
    try {
      await OurProject.findOneAndDelete({ id });
      return;
    } catch (e) {
      console.error('[MongoDB] deleteOurProject error:', e.message);
    }
  }

  const local = getLocalDb();
  if (!local.ourProjects) local.ourProjects = [];
  local.ourProjects = local.ourProjects.filter(p => p.id !== id);
  saveLocalDb(local);
}

// ----------------------------------------------------
// Testimonials CRUD (Async Hybrid)
// ----------------------------------------------------
export async function getTestimonials() {
  if (isMongoConnected()) {
    try {
      return await Testimonial.find().sort({ createdAt: -1 }).lean();
    } catch (e) {
      console.error('[MongoDB] getTestimonials error:', e.message);
    }
  }
  return getLocalDb().testimonials || [];
}

export async function addTestimonial(testData) {
  const newId = 'test-' + Date.now();
  const doc = { ...testData, id: newId };

  if (isMongoConnected()) {
    try {
      const created = await Testimonial.create(doc);
      return created.toObject();
    } catch (e) {
      console.error('[MongoDB] addTestimonial error:', e.message);
    }
  }

  const local = getLocalDb();
  local.testimonials.unshift(doc);
  saveLocalDb(local);
  return doc;
}

export async function updateTestimonial(id, updated) {
  if (isMongoConnected()) {
    try {
      await Testimonial.findOneAndUpdate({ id }, updated);
      return;
    } catch (e) {
      console.error('[MongoDB] updateTestimonial error:', e.message);
    }
  }

  const local = getLocalDb();
  local.testimonials = local.testimonials.map(t => t.id === id ? { ...t, ...updated, id } : t);
  saveLocalDb(local);
}

export async function deleteTestimonial(id) {
  if (isMongoConnected()) {
    try {
      await Testimonial.findOneAndDelete({ id });
      return;
    } catch (e) {
      console.error('[MongoDB] deleteTestimonial error:', e.message);
    }
  }

  const local = getLocalDb();
  local.testimonials = local.testimonials.filter(t => t.id !== id);
  saveLocalDb(local);
}

// ----------------------------------------------------
// Leads CRUD (Async Hybrid)
// ----------------------------------------------------
export async function getLeads() {
  let list = [];
  if (isMongoConnected()) {
    try {
      list = await Lead.find().sort({ createdAt: -1 }).lean();
    } catch (e) {
      console.error('[MongoDB] getLeads error:', e.message);
      list = getLocalDb().leads || [];
    }
  } else {
    list = getLocalDb().leads || [];
  }

  // Normalize fields across legacy and new records so templates always get mobile and businessDetails
  return list.map(l => ({
    ...l,
    mobile: l.mobile || l.phone || '',
    phone: l.mobile || l.phone || '',
    businessDetails: l.businessDetails || l.description || '',
    description: l.businessDetails || l.description || '',
    websiteType: l.websiteType || l.service || 'Custom Web Development',
    service: l.websiteType || l.service || 'Custom Web Development',
    preferredContact: l.preferredContact || 'WhatsApp'
  }));
}

export async function addLead(leadData) {
  const newId = 'lead-' + Date.now();
  const mobile = leadData.mobile || leadData.phone || '';
  const businessDetails = leadData.businessDetails || leadData.description || '';
  const websiteType = leadData.websiteType || leadData.service || 'Custom Web Development';
  const preferredContact = leadData.preferredContact || 'WhatsApp';

  const doc = {
    ...leadData,
    id: newId,
    name: leadData.name || '',
    email: leadData.email || '',
    mobile: mobile,
    phone: mobile,
    businessDetails: businessDetails,
    description: businessDetails,
    websiteType: websiteType,
    service: websiteType,
    preferredContact: preferredContact,
    createdAt: new Date().toLocaleString(),
    status: 'new'
  };

  if (isMongoConnected()) {
    try {
      const created = await Lead.create(doc);
      return created.toObject();
    } catch (e) {
      console.error('[MongoDB] addLead error:', e.message);
    }
  }

  const local = getLocalDb();
  if (!local.leads) local.leads = [];
  local.leads.unshift(doc);
  saveLocalDb(local);
  return doc;
}

export async function updateLeadStatus(id, status) {
  if (isMongoConnected()) {
    try {
      await Lead.findOneAndUpdate({ id }, { status });
      return;
    } catch (e) {
      console.error('[MongoDB] updateLeadStatus error:', e.message);
    }
  }

  const local = getLocalDb();
  local.leads = local.leads.map(l => l.id === id ? { ...l, status } : l);
  saveLocalDb(local);
}

export async function deleteLead(id) {
  if (isMongoConnected()) {
    try {
      await Lead.findOneAndDelete({ id });
      return;
    } catch (e) {
      console.error('[MongoDB] deleteLead error:', e.message);
    }
  }

  const local = getLocalDb();
  local.leads = local.leads.filter(l => l.id !== id);
  saveLocalDb(local);
}

// ----------------------------------------------------
// Orders CRUD (Async Hybrid)
// ----------------------------------------------------
export async function getOrders() {
  if (isMongoConnected()) {
    try {
      return await Order.find().sort({ createdAt: -1 }).lean();
    } catch (e) {
      console.error('[MongoDB] getOrders error:', e.message);
      return getLocalDb().orders || [];
    }
  }
  return getLocalDb().orders || [];
}

export async function addOrder(orderData) {
  const newId = orderData.id || ('ord-' + Date.now());
  const doc = {
    id: newId,
    scriptId: orderData.scriptId || '',
    scriptTitle: orderData.scriptTitle || '',
    plan: orderData.plan || '1 Month',
    price: orderData.price || '',
    payableAmount: orderData.payableAmount || '',
    upiUrl: orderData.upiUrl || '',
    qrImage: orderData.qrImage || '',
    utr: orderData.utr || '',
    paidAt: orderData.paidAt || '',
    createdTimestamp: orderData.createdTimestamp || Date.now(),
    name: orderData.name || '',
    email: orderData.email || '',
    phone: orderData.phone || '',
    whatsapp: orderData.whatsapp || '',
    status: orderData.status || 'pending',
    createdAt: new Date().toLocaleString()
  };

  if (isMongoConnected()) {
    try {
      const created = await Order.create(doc);
      return created.toObject();
    } catch (e) {
      console.error('[MongoDB] addOrder error:', e.message);
    }
  }

  const local = getLocalDb();
  if (!local.orders) local.orders = [];
  local.orders.unshift(doc);
  saveLocalDb(local);
  return doc;
}

export async function updateOrderStatus(id, status, extra = {}) {
  const updateFields = { status, ...extra };
  if (isMongoConnected()) {
    try {
      await Order.findOneAndUpdate({ id }, { $set: updateFields });
      return;
    } catch (e) {
      console.error('[MongoDB] updateOrderStatus error:', e.message);
    }
  }

  const local = getLocalDb();
  if (!local.orders) local.orders = [];
  local.orders = local.orders.map(o => o.id === id ? { ...o, ...updateFields } : o);
  saveLocalDb(local);
}

export async function getOrderById(id) {
  if (isMongoConnected()) {
    try {
      return await Order.findOne({ id }).lean();
    } catch (e) {
      console.error('[MongoDB] getOrderById error:', e.message);
    }
  }
  const local = getLocalDb();
  return (local.orders || []).find(o => o.id === id) || null;
}

export async function isUtrAlreadyUsed(utr) {
  if (!utr) return false;
  const cleanUtr = String(utr).trim();
  if (!cleanUtr) return false;

  if (isMongoConnected()) {
    try {
      const existing = await Order.findOne({
        utr: cleanUtr,
        status: { $in: ['paid', 'delivered'] }
      }).lean();
      return Boolean(existing);
    } catch (e) {
      console.error('[MongoDB] isUtrAlreadyUsed error:', e.message);
    }
  }

  const local = getLocalDb();
  return (local.orders || []).some(
    (o) => String(o.utr || '').trim() === cleanUtr && (o.status === 'paid' || o.status === 'delivered')
  );
}

export async function claimPendingOrderAsPaid(id, extra = {}) {
  const updateFields = { status: 'paid', ...extra };
  if (isMongoConnected()) {
    try {
      const updated = await Order.findOneAndUpdate(
        { id, status: 'pending' },
        { $set: updateFields },
        { new: true }
      ).lean();
      return updated || null;
    } catch (e) {
      console.error('[MongoDB] claimPendingOrderAsPaid error:', e.message);
      return null;
    }
  }

  const local = getLocalDb();
  if (!local.orders) local.orders = [];
  const idx = local.orders.findIndex((o) => o.id === id && (o.status || 'pending') === 'pending');
  if (idx === -1) return null;
  local.orders[idx] = { ...local.orders[idx], ...updateFields };
  saveLocalDb(local);
  return local.orders[idx];
}

export async function deleteOrder(id) {
  if (isMongoConnected()) {
    try {
      await Order.findOneAndDelete({ id });
      return;
    } catch (e) {
      console.error('[MongoDB] deleteOrder error:', e.message);
    }
  }

  const local = getLocalDb();
  if (!local.orders) local.orders = [];
  local.orders = local.orders.filter(o => o.id !== id);
  saveLocalDb(local);
}

// ----------------------------------------------------
// Settings & Stats
// ----------------------------------------------------
export async function getSettings() {
  const envSettings = {
    whatsappNumber: process.env.WHATSAPP_NUMBER || '910000000000',
    contactEmail: process.env.CONTACT_EMAIL || 'your-email@example.com',
    officeAddress: process.env.OFFICE_ADDRESS || 'India (Remote Worldwide)',
    companyName: process.env.COMPANY_NAME || 'Pawan.dev',
    upiId: process.env.MERCHANT_UPI_ID || '',
    upiMerchantName: process.env.MERCHANT_NAME || process.env.COMPANY_NAME || 'WebSolverCafe',
    upiMcc: process.env.MERCHANT_MCC || '5411',
    upiWebhookSecret: process.env.APP_WEBHOOK_SECRET || 'WSC_UPI_SECRET_2026',
    tagline: process.env.COMPANY_TAGLINE || 'Full-Stack Web & App Developer • AI & Automation Engineer',
    brandName: 'Pawan.dev',
    brandSubtext: 'Build • Trust • Grow',
    fullName: 'Pawan',
    roleLine: 'Full-Stack Web & App Developer • AI & Automation Engineer',
    heroBadge: 'Available for Freelance & Consulting',
    heroHeadline: "Hi, I'm Pawan —",
    heroHighlight: 'I Engineer Digital Products',
    heroBio: 'I help founders and businesses launch reliable web apps, native mobile apps, and AI automation systems built for speed, trust, and measurable ROI.',
    marketplaceCategories: [
      { slug: 'script', label: 'Scripts', itemLabel: 'Automation Script' },
      { slug: 'software', label: 'Software & SaaS', itemLabel: 'Software & SaaS' },
      { slug: 'bot', label: 'Bots & AI', itemLabel: 'Bot & AI' },
      { slug: 'template', label: 'Templates', itemLabel: 'Starter Template' }
    ],
    heroPrimaryCta: 'Start a Project',
    heroSecondaryCta: 'Explore Work',
    metric1Value: '100%',
    metric1Label: 'Custom Engineered',
    metric2Value: '24/7',
    metric2Label: 'AI & Automation',
    metric3Value: 'End-to-End',
    metric3Label: 'Web, Mobile & API',
    aboutTitle: 'Focused on Trust, Speed & Business Value',
    aboutBio: "I'm Pawan, a full-stack web & app developer and AI & automation engineer. I partner with startups and businesses to build software that is reliable, easy to maintain, and engineered for measurable growth.",
    servicesTitle: 'How I Can Help Your Business',
    servicesSubtitle: 'End-to-end engineering tailored for reliability, speed, and commercial growth.',
    marketplaceTitle: 'Scripts & Software Marketplace',
    marketplaceSubtitle: 'Ready-to-deploy scripts, bots, and full-stack software built by me to save you weeks of development.',
    projectsTitle: 'Featured Projects',
    contactTitle: "Let's Build Something Profitable & Reliable",
    contactSubtitle: "Share your project idea or requirements and I'll get back to you with a clear plan and timeline.",
    domain: 'pawan.dev',
    telegramHandle: '@pawandev',
    telegramUrl: 'https://t.me/your-telegram',
    githubUrl: process.env.GITHUB_URL || 'https://github.com/your-github',
    footerTagline: 'Engineering reliable web apps, mobile apps, and AI automation systems built for growth.',
    socials: {
      github: process.env.GITHUB_URL || 'https://github.com/your-github',
      linkedin: process.env.LINKEDIN_URL || '',
      twitter: process.env.TWITTER_URL || '',
      instagram: process.env.INSTAGRAM_URL || '',
      youtube: process.env.YOUTUBE_URL || ''
    }
  };

  if (isMongoConnected()) {
    try {
      const doc = await Setting.findOne({ key: 'global_settings' }).lean();
      if (doc && doc.siteSettings) {
        return { ...envSettings, ...doc.siteSettings };
      }
    } catch (e) {
      console.error('[MongoDB] getSettings error:', e.message);
    }
  }

  const local = getLocalDb();
  return { ...envSettings, ...(local.siteSettings || {}) };
}

export async function updateSettings(newSettings) {
  if (isMongoConnected()) {
    try {
      const existingDoc = await Setting.findOne({ key: 'global_settings' }).lean();
      const merged = { ...(existingDoc?.siteSettings || {}), ...newSettings };
      await Setting.findOneAndUpdate(
        { key: 'global_settings' },
        { $set: { siteSettings: merged } },
        { upsert: true, strict: false }
      );
    } catch (e) {
      console.error('[MongoDB] updateSettings error:', e.message);
    }
  }

  const local = getLocalDb();
  local.siteSettings = { ...(local.siteSettings || {}), ...newSettings };
  saveLocalDb(local);
}

export async function getStats() {
  if (isMongoConnected()) {
    try {
      const doc = await Setting.findOne({ key: 'global_settings' }).lean();
      if (doc && doc.stats && doc.stats.length) {
        return doc.stats;
      }
    } catch (e) {
      console.error('[MongoDB] getStats error:', e.message);
    }
  }

  return getLocalDb().stats || [];
}

export async function updateStats(newStats) {
  if (isMongoConnected()) {
    try {
      await Setting.findOneAndUpdate(
        { key: 'global_settings' },
        { $set: { stats: newStats } },
        { upsert: true }
      );
    } catch (e) {
      console.error('[MongoDB] updateStats error:', e.message);
    }
  }

  const local = getLocalDb();
  local.stats = newStats;
  saveLocalDb(local);
}

// ----------------------------------------------------
// Secure Admin Password Verification & Hashing
// ----------------------------------------------------
function timingSafeCompare(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const aBuf = Buffer.from(a, 'utf8');
  const bBuf = Buffer.from(b, 'utf8');
  if (aBuf.length !== bBuf.length) {
    crypto.timingSafeEqual(aBuf, aBuf);
    return false;
  }
  return crypto.timingSafeEqual(aBuf, bBuf);
}

async function comparePasswordCandidate(inputPass, storedTarget) {
  if (!storedTarget || typeof storedTarget !== 'string') return false;
  // If stored candidate is a bcrypt hash ($2a$ or $2b$)
  if (storedTarget.startsWith('$2a$') || storedTarget.startsWith('$2b$')) {
    try {
      return await bcrypt.compare(inputPass, storedTarget);
    } catch {
      return false;
    }
  }
  // Otherwise use constant-time timing-safe string comparison
  return timingSafeCompare(inputPass, storedTarget);
}

export async function getAdminPasswordVersion() {
  if (isMongoConnected()) {
    try {
      const doc = await Setting.findOne({ key: 'global_settings' }).select('passwordVersion').lean();
      if (doc && doc.passwordVersion) {
        return doc.passwordVersion;
      }
    } catch (e) {
      console.error('[MongoDB] getAdminPasswordVersion error:', e.message);
    }
  }
  const local = getLocalDb();
  return local.passwordVersion || 1;
}

export async function verifyAdminPassword(password) {
  if (!password || typeof password !== 'string') return false;

  // 1. Check against MongoDB stored password first (overrides default/env)
  if (isMongoConnected()) {
    try {
      const doc = await Setting.findOne({ key: 'global_settings' }).lean();
      if (doc && doc.adminPassword) {
        return await comparePasswordCandidate(password, doc.adminPassword);
      }
    } catch (e) {
      console.error('[MongoDB] verifyAdminPassword error:', e.message);
    }
  }

  // 2. Check against local database stored password
  const local = getLocalDb();
  if (local && local.adminPassword) {
    return await comparePasswordCandidate(password, local.adminPassword);
  }

  // 3. Fallback to process.env.ADMIN_PASSWORD if not yet customized in database
  if (process.env.ADMIN_PASSWORD) {
    return await comparePasswordCandidate(password, process.env.ADMIN_PASSWORD);
  }

  // Strict fallback: no hardcoded 'admin123'
  console.warn('[Security Warning] No admin password configured in database or environment!');
  return false;
}

export async function updateAdminPassword(newPassword) {
  if (!newPassword || typeof newPassword !== 'string') return 1;
  // Hash password with 12 bcrypt salt rounds
  const hashedPassword = await bcrypt.hash(newPassword, 12);
  const newVersion = Date.now();

  if (isMongoConnected()) {
    try {
      await Setting.findOneAndUpdate(
        { key: 'global_settings' },
        { 
          $set: { 
            adminPassword: hashedPassword,
            passwordVersion: newVersion
          } 
        },
        { upsert: true }
      );
    } catch (e) {
      console.error('[MongoDB] updateAdminPassword error:', e.message);
    }
  }

  const local = getLocalDb();
  local.adminPassword = hashedPassword;
  local.passwordVersion = newVersion;
  saveLocalDb(local);
  return newVersion;
}

// ----------------------------------------------------
// Reset Defaults
// ----------------------------------------------------
export async function resetDefaults() {
  if (fs.existsSync(BACKUP_PATH)) {
    fs.copyFileSync(BACKUP_PATH, DB_PATH);
  }

  if (isMongoConnected()) {
    try {
      await Promise.all([
        Service.deleteMany({}),
        Portfolio.deleteMany({}),
        OurProject.deleteMany({}),
        Testimonial.deleteMany({}),
        Lead.deleteMany({}),
        Setting.deleteMany({}),
        Feature.deleteMany({}),
        Invoice.deleteMany({}),
        Agreement.deleteMany({}),
        Proposal.deleteMany({})
      ]);
      await seedMongoIfEmpty();
    } catch (e) {
      console.error('[MongoDB] resetDefaults error:', e.message);
    }
  }
}

// ----------------------------------------------------
// Features & Functionalities Library CRUD (Async Hybrid)
// ----------------------------------------------------
export async function getFeatures() {
  if (isMongoConnected()) {
    try {
      return await Feature.find().sort({ createdAt: -1 }).lean();
    } catch (e) {
      console.error('[MongoDB] getFeatures error:', e.message);
    }
  }
  return getLocalDb().features || [];
}

export async function addFeature(featureData) {
  const newId = 'feat-' + Date.now();
  const doc = {
    ...featureData,
    id: newId,
    cost: Number(featureData.cost) || 0,
    category: featureData.category || 'General'
  };

  if (isMongoConnected()) {
    try {
      const created = await Feature.create(doc);
      return created.toObject();
    } catch (e) {
      console.error('[MongoDB] addFeature error:', e.message);
    }
  }

  const local = getLocalDb();
  if (!local.features) local.features = [];
  local.features.unshift(doc);
  saveLocalDb(local);
  return doc;
}

export async function updateFeature(id, updated) {
  const patch = { ...updated };
  if (patch.cost !== undefined) {
    patch.cost = Number(patch.cost) || 0;
  }

  if (isMongoConnected()) {
    try {
      await Feature.findOneAndUpdate({ id }, patch, { new: true });
      return;
    } catch (e) {
      console.error('[MongoDB] updateFeature error:', e.message);
    }
  }

  const local = getLocalDb();
  if (!local.features) local.features = [];
  local.features = local.features.map(f => f.id === id ? { ...f, ...patch, id } : f);
  saveLocalDb(local);
}

export async function deleteFeature(id) {
  if (isMongoConnected()) {
    try {
      await Feature.findOneAndDelete({ id });
      return;
    } catch (e) {
      console.error('[MongoDB] deleteFeature error:', e.message);
    }
  }

  const local = getLocalDb();
  if (!local.features) local.features = [];
  local.features = local.features.filter(f => f.id !== id);
  saveLocalDb(local);
}

// ----------------------------------------------------
// Invoices CRUD (Async Hybrid)
// ----------------------------------------------------
export async function getInvoices() {
  if (isMongoConnected()) {
    try {
      return await Invoice.find().sort({ createdAt: -1 }).lean();
    } catch (e) {
      console.error('[MongoDB] getInvoices error:', e.message);
    }
  }
  return getLocalDb().invoices || [];
}

export async function getInvoiceById(id) {
  if (isMongoConnected()) {
    try {
      const inv = await Invoice.findOne({ id }).lean();
      if (inv) return inv;
    } catch (e) {
      console.error('[MongoDB] getInvoiceById error:', e.message);
    }
  }
  const local = getLocalDb();
  return (local.invoices || []).find(inv => inv.id === id || inv.invoiceNumber === id) || null;
}

export async function addInvoice(invoiceData) {
  const newId = invoiceData.id || ('inv-' + Date.now());
  const doc = {
    ...invoiceData,
    id: newId
  };

  if (isMongoConnected()) {
    try {
      const created = await Invoice.create(doc);
      return created.toObject();
    } catch (e) {
      console.error('[MongoDB] addInvoice error:', e.message);
    }
  }

  const local = getLocalDb();
  if (!local.invoices) local.invoices = [];
  local.invoices.unshift(doc);
  saveLocalDb(local);
  return doc;
}

export async function updateInvoice(id, updated) {
  if (isMongoConnected()) {
    try {
      await Invoice.findOneAndUpdate({ id }, updated, { new: true, upsert: true });
      return;
    } catch (e) {
      console.error('[MongoDB] updateInvoice error:', e.message);
    }
  }

  const local = getLocalDb();
  if (!local.invoices) local.invoices = [];
  const idx = local.invoices.findIndex(inv => inv.id === id);
  if (idx !== -1) {
    local.invoices[idx] = { ...local.invoices[idx], ...updated, id };
  } else {
    local.invoices.unshift({ ...updated, id });
  }
  saveLocalDb(local);
}

export async function deleteInvoice(id) {
  if (isMongoConnected()) {
    try {
      await Invoice.findOneAndDelete({ id });
      return;
    } catch (e) {
      console.error('[MongoDB] deleteInvoice error:', e.message);
    }
  }

  const local = getLocalDb();
  if (!local.invoices) local.invoices = [];
  local.invoices = local.invoices.filter(inv => inv.id !== id);
  saveLocalDb(local);
}

// ----------------------------------------------------
// Agreements CRUD (Async Hybrid)
// ----------------------------------------------------
export async function getAgreements() {
  if (isMongoConnected()) {
    try {
      return await Agreement.find().sort({ createdAt: -1 }).lean();
    } catch (e) {
      console.error('[MongoDB] getAgreements error:', e.message);
    }
  }
  return getLocalDb().agreements || [];
}

export async function getAgreementById(id) {
  if (isMongoConnected()) {
    try {
      const agr = await Agreement.findOne({ id }).lean();
      if (agr) return agr;
    } catch (e) {
      console.error('[MongoDB] getAgreementById error:', e.message);
    }
  }
  const local = getLocalDb();
  return (local.agreements || []).find(agr => agr.id === id || agr.agreementNumber === id) || null;
}

export async function addAgreement(agreementData) {
  const newId = agreementData.id || ('agr-' + Date.now());
  const doc = {
    ...agreementData,
    id: newId
  };

  if (isMongoConnected()) {
    try {
      const created = await Agreement.create(doc);
      return created.toObject();
    } catch (e) {
      console.error('[MongoDB] addAgreement error:', e.message);
    }
  }

  const local = getLocalDb();
  if (!local.agreements) local.agreements = [];
  local.agreements.unshift(doc);
  saveLocalDb(local);
  return doc;
}

export async function updateAgreement(id, updated) {
  if (isMongoConnected()) {
    try {
      await Agreement.findOneAndUpdate({ id }, updated, { new: true, upsert: true });
      return;
    } catch (e) {
      console.error('[MongoDB] updateAgreement error:', e.message);
    }
  }

  const local = getLocalDb();
  if (!local.agreements) local.agreements = [];
  const idx = local.agreements.findIndex(agr => agr.id === id);
  if (idx !== -1) {
    local.agreements[idx] = { ...local.agreements[idx], ...updated, id };
  } else {
    local.agreements.unshift({ ...updated, id });
  }
  saveLocalDb(local);
}

export async function deleteAgreement(id) {
  if (isMongoConnected()) {
    try {
      await Agreement.findOneAndDelete({ id });
      return;
    } catch (e) {
      console.error('[MongoDB] deleteAgreement error:', e.message);
    }
  }

  const local = getLocalDb();
  if (!local.agreements) local.agreements = [];
  local.agreements = local.agreements.filter(agr => agr.id !== id);
  saveLocalDb(local);
}

// ----------------------------------------------------
// Proposals CRUD (Async Hybrid)
// ----------------------------------------------------
export async function getProposals() {
  if (isMongoConnected()) {
    try {
      return await Proposal.find().sort({ createdAt: -1 }).lean();
    } catch (e) {
      console.error('[MongoDB] getProposals error:', e.message);
    }
  }
  return getLocalDb().proposals || [];
}

export async function getProposalById(id) {
  if (isMongoConnected()) {
    try {
      const prop = await Proposal.findOne({ id }).lean();
      if (prop) return prop;
    } catch (e) {
      console.error('[MongoDB] getProposalById error:', e.message);
    }
  }
  const local = getLocalDb();
  return (local.proposals || []).find(prop => prop.id === id || prop.proposalNumber === id) || null;
}

export async function addProposal(proposalData) {
  const newId = proposalData.id || ('prop-' + Date.now());
  const doc = {
    ...proposalData,
    id: newId
  };

  if (isMongoConnected()) {
    try {
      const created = await Proposal.create(doc);
      return created.toObject();
    } catch (e) {
      console.error('[MongoDB] addProposal error:', e.message);
    }
  }

  const local = getLocalDb();
  if (!local.proposals) local.proposals = [];
  local.proposals.unshift(doc);
  saveLocalDb(local);
  return doc;
}

export async function updateProposal(id, updated) {
  if (isMongoConnected()) {
    try {
      await Proposal.findOneAndUpdate({ id }, updated, { new: true, upsert: true });
      return;
    } catch (e) {
      console.error('[MongoDB] updateProposal error:', e.message);
    }
  }

  const local = getLocalDb();
  if (!local.proposals) local.proposals = [];
  const idx = local.proposals.findIndex(prop => prop.id === id);
  if (idx !== -1) {
    local.proposals[idx] = { ...local.proposals[idx], ...updated, id };
  } else {
    local.proposals.unshift({ ...updated, id });
  }
  saveLocalDb(local);
}

export async function deleteProposal(id) {
  if (isMongoConnected()) {
    try {
      await Proposal.findOneAndDelete({ id });
      return;
    } catch (e) {
      console.error('[MongoDB] deleteProposal error:', e.message);
    }
  }

  const local = getLocalDb();
  if (!local.proposals) local.proposals = [];
  local.proposals = local.proposals.filter(prop => prop.id !== id);
  saveLocalDb(local);
}

// ----------------------------------------------------
// Marketplace (Scripts & Software Store)
// ----------------------------------------------------
const DEFAULT_MARKETPLACE_ITEMS = [
  {
    id: 'mkt-1',
    title: 'Telegram Bot Payment & Auto-Delivery Script',
    category: 'bot',
    categoryLabel: 'Bot & AI',
    price: '₹1,499',
    originalPrice: '₹2,499',
    version: 'v2.1',
    license: 'Commercial License',
    shortDesc: 'Production-ready Python Telegram bot with automated UPI/gateway verification, instant file/license delivery, and admin broadcast panel.',
    features: [
      'Instant digital product & license key delivery',
      'Built-in admin dashboard & user analytics',
      'Anti-spam rate limiting & webhook support'
    ],
    techTags: ['Python', 'Telegram Bot API', 'SQLite / MySQL'],
    buyUrl: '',
    demoUrl: '',
    featured: true
  },
  {
    id: 'mkt-2',
    title: 'AI RAG Knowledge Chatbot SaaS Starter',
    category: 'software',
    categoryLabel: 'Software & SaaS',
    price: '₹2,999',
    originalPrice: '₹4,999',
    version: 'v1.4',
    license: 'Single & Agency Use',
    shortDesc: 'Full-stack Next.js + Node.js AI chatbot platform that ingests PDFs, docs, and URLs to answer customer queries 24/7.',
    features: [
      'PDF, DOCX & website URL ingestion pipeline',
      'Embeddable chat widget for any website',
      'OpenAI & Gemini API switchable backend'
    ],
    techTags: ['Next.js', 'TypeScript', 'Node.js', 'OpenAI / Gemini'],
    buyUrl: '',
    demoUrl: '',
    featured: true
  },
  {
    id: 'mkt-3',
    title: 'WhatsApp Lead & Webhook Automation Script',
    category: 'script',
    categoryLabel: 'Automation Script',
    price: '₹999',
    originalPrice: '₹1,799',
    version: 'v1.2',
    license: 'Commercial License',
    shortDesc: 'Lightweight Node.js automation script that captures website/form leads, sends instant WhatsApp alerts, and syncs to Google Sheets or CRM.',
    features: [
      'Zero-code webhook receiver for any form',
      'Instant WhatsApp & Telegram lead alerts',
      'Auto-syncs leads to Google Sheets & MongoDB'
    ],
    techTags: ['Node.js', 'Express', 'Webhooks', 'REST API'],
    buyUrl: '',
    demoUrl: '',
    featured: false
  }
];

export async function getMarketplace() {
  if (isMongoConnected()) {
    try {
      const items = await Marketplace.find({}).sort({ createdAt: -1 }).lean();
      if (items && items.length > 0) return items;
      // Seed defaults into MongoDB on first run
      const local = getLocalDb();
      const seed = (local.marketplace && local.marketplace.length > 0) ? local.marketplace : DEFAULT_MARKETPLACE_ITEMS;
      for (const s of seed) {
        await Marketplace.findOneAndUpdate({ id: s.id }, s, { upsert: true });
      }
      return seed;
    } catch (e) {
      console.error('[MongoDB] getMarketplace error:', e.message);
    }
  }

  const local = getLocalDb();
  if (!local.marketplace || local.marketplace.length === 0) {
    local.marketplace = DEFAULT_MARKETPLACE_ITEMS;
    saveLocalDb(local);
  }
  return local.marketplace;
}

export async function addMarketplaceItem(itemData) {
  const item = {
    ...itemData,
    id: 'mkt-' + Date.now()
  };

  if (isMongoConnected()) {
    try {
      await Marketplace.create(item);
      return item;
    } catch (e) {
      console.error('[MongoDB] addMarketplaceItem error:', e.message);
    }
  }

  const local = getLocalDb();
  if (!local.marketplace) local.marketplace = [];
  local.marketplace.unshift(item);
  saveLocalDb(local);
  return item;
}

export async function updateMarketplaceItem(id, updated) {
  if (isMongoConnected()) {
    try {
      await Marketplace.findOneAndUpdate({ id }, { ...updated, id }, { new: true, upsert: true });
      return;
    } catch (e) {
      console.error('[MongoDB] updateMarketplaceItem error:', e.message);
    }
  }

  const local = getLocalDb();
  if (!local.marketplace) local.marketplace = [];
  const idx = local.marketplace.findIndex(m => m.id === id);
  if (idx !== -1) {
    local.marketplace[idx] = { ...local.marketplace[idx], ...updated, id };
  }
  saveLocalDb(local);
}

export async function deleteMarketplaceItem(id) {
  if (isMongoConnected()) {
    try {
      await Marketplace.findOneAndDelete({ id });
      return;
    } catch (e) {
      console.error('[MongoDB] deleteMarketplaceItem error:', e.message);
    }
  }

  const local = getLocalDb();
  if (!local.marketplace) local.marketplace = [];
  local.marketplace = local.marketplace.filter(m => m.id !== id);
  saveLocalDb(local);
}



