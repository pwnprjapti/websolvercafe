import express from 'express';
import session from 'express-session';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import compression from 'compression';
import multer from 'multer';
import { sendPermanentZipEmail } from './lib/mailer.js';

import {
  getServices,
  addService,
  updateService,
  deleteService,
  getPortfolio,
  addProject,
  updateProject,
  deleteProject,
  getOurProjects,
  addOurProject,
  updateOurProject,
  deleteOurProject,
  getMarketplace,
  addMarketplaceItem,
  updateMarketplaceItem,
  deleteMarketplaceItem,
  getTestimonials,
  addTestimonial,
  updateTestimonial,
  deleteTestimonial,
  getLeads,
  addLead,
  updateLeadStatus,
  deleteLead,
  getOrders,
  getOrderById,
  addOrder,
  updateOrderStatus,
  claimPendingOrderAsPaid,
  isUtrAlreadyUsed,
  deleteOrder,
  getSettings,
  updateSettings,
  getStats,
  updateStats,
  verifyAdminPassword,
  updateAdminPassword,
  getAdminPasswordVersion,
  resetDefaults,
  isMongoConnected,
  getMongoStatus,
  getFeatures,
  addFeature,
  updateFeature,
  deleteFeature,
  getInvoices,
  getInvoiceById,
  addInvoice,
  updateInvoice,
  deleteInvoice,
  getAgreements,
  getAgreementById,
  addAgreement,
  updateAgreement,
  deleteAgreement,
  getProposals,
  getProposalById,
  addProposal,
  updateProposal,
  deleteProposal
} from './lib/db.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Private upload directory for paid Marketplace ZIP packages (never exposed via /public)
const ZIP_UPLOAD_DIR = path.join(__dirname, 'uploads', 'marketplace-zips');
fs.mkdirSync(ZIP_UPLOAD_DIR, { recursive: true });

const uploadZip = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, ZIP_UPLOAD_DIR),
    filename: (_req, file, cb) => {
      const baseName = path.basename(file.originalname || 'package.zip', '.zip')
        .toLowerCase()
        .replace(/[^a-z0-9_-]+/g, '-')
        .slice(0, 60) || 'script';
      cb(null, `mkt-${Date.now()}-${baseName}.zip`);
    }
  }),
  limits: { fileSize: 100 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (ext === '.zip') return cb(null, true);
    cb(new Error('Only .zip files are allowed.'));
  }
});

async function deliverPermanentOrderZip(order) {
  if (!order) return;
  if (String(order.plan || '').trim().toLowerCase() !== 'permanent') return;

  try {
    const [marketplace, siteSettings] = await Promise.all([getMarketplace(), getSettings()]);
    const product = (marketplace || []).find(
      (m) => (order.scriptId && String(m.id) === String(order.scriptId)) || m.title === order.scriptTitle
    );
    if (!product || !product.zipFilePath || !fs.existsSync(product.zipFilePath)) return;

    const updates = {};
    if (!order.downloadToken) {
      updates.downloadToken = crypto.randomBytes(24).toString('hex');
      updates.downloadExpiresAt = Date.now() + 24 * 60 * 60 * 1000;
    }

    if (!order.zipEmailed) {
      const result = await sendPermanentZipEmail({ order, product, siteSettings });
      if (result && result.sent) {
        updates.zipEmailed = true;
        updates.zipEmailedAt = new Date().toLocaleString();
      }
    }

    if (Object.keys(updates).length > 0) {
      await updateOrderStatus(order.id, order.status || 'paid', updates);
    }
  } catch (err) {
    console.error('[Mailer Delivery Error]:', err.message);
  }
}

// ----------------------------------------------------
// 1. Core Security Defenses: Identity, Headers & Proxy
// ----------------------------------------------------

// Hide server technology stack from attackers
app.disable('x-powered-by');

// Compress all HTTP responses (HTML, CSS, JS, JSON)
app.use(compression({ threshold: 1024 }));

// Trust reverse proxy (Hostinger, Nginx, Cloudflare) for secure cookies & accurate client IPs
app.set('trust proxy', 1);

// HTTP Security Headers via Helmet (CSP, Anti-Clickjacking, HSTS, MIME sniffing)
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: [
        "'self'",
        "'unsafe-inline'",
        "https://cdn.tailwindcss.com"
      ],
      scriptSrcAttr: ["'unsafe-inline'"],
      styleSrc: [
        "'self'",
        "'unsafe-inline'",
        "https://fonts.googleapis.com"
      ],
      fontSrc: [
        "'self'",
        "https://fonts.gstatic.com",
        "data:"
      ],
      imgSrc: [
        "'self'",
        "data:",
        "https:",
        ...(process.env.NODE_ENV === 'production' ? [] : ["http:"])
      ],
      connectSrc: ["'self'"],
      frameSrc: ["'none'"],
      objectSrc: ["'none'"],
      upgradeInsecureRequests: process.env.NODE_ENV === 'production' ? [] : null
    }
  },
  crossOriginEmbedderPolicy: false,
  crossOriginResourcePolicy: { policy: "cross-origin" },
  referrerPolicy: { policy: "strict-origin-when-cross-origin" }
}));

// ----------------------------------------------------
// 2. Anti-Brute-Force & Rate Limiting Controls
// ----------------------------------------------------

// Rate Limiter: Protect Admin Login from Dictionary / Brute Force Attacks
const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Maximum 5 failed attempts per 15 minutes per IP
  skipSuccessfulRequests: true, // Only count failed attempts
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).render('admin/login', {
      siteSettings: { companyName: 'WebSolverCafe', tagline: 'SOLVE • BUILD • GROW' },
      error: 'Too many failed login attempts from your IP. Please try again after 15 minutes.'
    });
  }
});

// Rate Limiter: Protect Lead Submission API from Spam Floods & Database Exhaustion
const leadRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // Maximum 10 inquiries per hour per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many inquiries received from this IP address. Please wait before submitting again.' }
});

const webhookRateLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { status: 'error', message: 'Too many requests. Please slow down.' }
});

// Rate Limiter: Protect Sensitive Admin Operations (Password change, Factory Reset)
const adminSensitiveLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Maximum 10 sensitive actions per 15 minutes per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: 'Too many sensitive administrative requests. Please wait 15 minutes before trying again.'
});

// Rate Limiter: General DDoS / Burst Protection
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300, // 300 requests per 15 min
  standardHeaders: true,
  legacyHeaders: false
});

app.use(generalLimiter);

// ----------------------------------------------------
// 3. Body Parsers with Strict Payload Size Limits
// ----------------------------------------------------
// Prevents memory exhaustion / large payload Denial of Service (DoS)
app.use(express.urlencoded({ extended: true, limit: '100kb' }));
app.use(express.json({ limit: '100kb' }));

// Static Assets with caching headers for fast loading
app.use(express.static(path.join(__dirname, 'public'), {
  etag: true,
  lastModified: true,
  maxAge: process.env.NODE_ENV === 'production' ? '7d' : '1h'
}));

// ----------------------------------------------------
// 4. Hardened Session Management
// ----------------------------------------------------
if (process.env.NODE_ENV === 'production' && (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.includes('ultra_secret_key'))) {
  console.warn('[SECURITY CRITICAL] SESSION_SECRET is not configured or using default placeholder in production!');
}

app.use(session({
  name: '__wsc_session', // Obscure default connect.sid to prevent framework fingerprinting
  secret: process.env.SESSION_SECRET || 'websolvercafe_ultra_secret_key_2026_!@#$',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true, // Inaccessible to malicious document.cookie scripts (Anti-XSS)
    sameSite: 'lax', // Mitigates Cross-Site Request Forgery (CSRF)
    secure: process.env.NODE_ENV === 'production', // Transmitted exclusively over HTTPS in production
    maxAge: 24 * 60 * 60 * 1000 // 1 day
  }
}));

// ----------------------------------------------------
// 5. Anti-CSRF Origin Validation Middleware
// ----------------------------------------------------
function verifySameOrigin(req, res, next) {
  // Safe idempotent HTTP methods pass through
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    return next();
  }

  // External webhook endpoints authenticated via shared secret
  if (req.path === '/api/upi-webhook' || req.path === '/api/sms-webhook.php' || req.path === '/api/upi-webhook/api/sms-webhook.php') {
    return next();
  }

  // Modern browser defense: Sec-Fetch-Site cannot be spoofed by JavaScript
  const secFetchSite = req.headers['sec-fetch-site'];
  if (secFetchSite === 'cross-site') {
    console.warn(`[Security Alert] Blocked cross-site request via Sec-Fetch-Site: ${req.method} ${req.originalUrl}`);
    return res.status(403).send('Forbidden: Cross-site request rejected.');
  }

  // Determine candidate header (handle string 'null' from privacy mode/Brave)
  let candidate = req.headers.origin;
  if (!candidate || candidate === 'null') {
    candidate = req.headers.referer;
  }

  // If Origin or Referer is present, verify that it matches our server host
  if (candidate && candidate !== 'null') {
    try {
      let normalized = candidate;
      if (!normalized.startsWith('http://') && !normalized.startsWith('https://')) {
        const proto = req.headers['x-forwarded-proto'] || (req.secure ? 'https' : 'http');
        normalized = `${proto}://${normalized}`;
      }

      const originUrl = new URL(normalized);
      const rawHost = (req.headers['x-forwarded-host'] || req.headers.host || '').toLowerCase();
      const hostHeader = rawHost.split(',')[0].trim();
      const originHost = originUrl.host.toLowerCase();
      const originHostname = originUrl.hostname.toLowerCase();
      const isDevLoopback =
        process.env.NODE_ENV !== 'production' &&
        (originHostname === 'localhost' || originHostname === '127.0.0.1' || originHostname === '::1');

      // Strict host equality check (blocks substring/subdomain bypasses)
      const isAllowed =
        (hostHeader && originHost === hostHeader) ||
        isDevLoopback;

      if (!isAllowed) {
        console.warn(`[Security Alert] Blocked potential cross-origin request from: ${candidate} (Host: ${hostHeader})`);
        return res.status(403).send('Forbidden: Cross-site request rejected.');
      }
    } catch (err) {
      console.error('[Security Alert] Origin parse error:', candidate, err.message);
      const host = (req.headers.host || '').toLowerCase();
      if (!host.includes('localhost') && !host.includes('127.0.0.1')) {
        return res.status(403).send('Forbidden: Malformed origin header.');
      }
    }
  }

  // Same-origin form posts where browsers omit Origin/Referer pass safely.
  // Defense-in-depth: SameSite=Lax cookie attribute & Sec-Fetch-Site guarantee CSRF protection.
  return next();
}

app.use(verifySameOrigin);

// ----------------------------------------------------
// Anti-XSS URL Protocol Sanitizer
// ----------------------------------------------------
function sanitizeUrl(url) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  // Only permit strict HTTP/HTTPS schemes or root-relative paths. Blocks javascript:, data:, vbscript:
  if (/^https?:\/\//i.test(trimmed) || (trimmed.startsWith('/') && !trimmed.startsWith('//'))) {
    return trimmed.slice(0, 500);
  }
  return '';
}

// Whitelist Tab Identifier Sanitizer
function sanitizeTab(tab) {
  const allowed = ['services', 'portfolio', 'our-projects', 'marketplace', 'testimonials', 'leads', 'settings', 'features', 'invoice', 'agreement', 'proposal'];
  return (typeof tab === 'string' && allowed.includes(tab.trim())) ? tab.trim() : 'features';
}

app.use((req, res, next) => {
  res.locals.safeUrl = sanitizeUrl;
  next();
});

// View engine setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Authentication & Session Invalidation Middleware
async function requireAdmin(req, res, next) {
  if (req.session && req.session.isAdmin) {
    // Set strict anti-caching headers for authenticated admin routes (Anti-Cache Snooping)
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.set('Pragma', 'no-cache');
    res.set('Expires', '0');

    try {
      const currentVersion = await getAdminPasswordVersion();
      if (req.session.passwordVersion && req.session.passwordVersion === currentVersion) {
        return next();
      }
      if (!req.session.passwordVersion) {
        req.session.passwordVersion = currentVersion;
        return next();
      }
      console.warn('[Security] Session invalidated because admin password was changed.');
      return req.session.destroy(() => {
        res.clearCookie('__wsc_session');
        res.redirect('/admin/login?msg=Session+expired+due+to+password+change');
      });
    } catch (err) {
      console.error('[Security] requireAdmin version verification error:', err.message);
      return next();
    }
  }
  return res.redirect('/admin/login');
}

// ----------------------------------------------------
// 6. Public Website & SEO / AI Crawler Routes (GEO / AEO)
// ----------------------------------------------------

// Keep-alive health check for cloud containers & monitoring
app.get("/health", (req, res) => {
  res.status(200).send("ok");
});

// Robots.txt
app.get('/robots.txt', (req, res) => {
  res.type('text/plain');
  res.sendFile(path.join(__dirname, 'public', 'robots.txt'));
});

// Sitemap.xml
app.get('/sitemap.xml', (req, res) => {
  res.type('application/xml');
  res.sendFile(path.join(__dirname, 'public', 'sitemap.xml'));
});

// Standard LLMs.txt for Generative AI Bots (ChatGPT, Perplexity, Claude, Gemini)
app.get(['/llms.txt', '/.well-known/llms.txt'], (req, res) => {
  res.type('text/plain; charset=utf-8');
  res.sendFile(path.join(__dirname, 'public', 'llms.txt'));
});

// Full LLM context file
app.get('/llms-full.txt', (req, res) => {
  res.type('text/plain; charset=utf-8');
  res.sendFile(path.join(__dirname, 'public', 'llms-full.txt'));
});

// Home Page (SSR)
app.get('/', async (req, res) => {
  try {
    const [siteSettings, stats, services, portfolio, ourProjects, marketplace, testimonials] = await Promise.all([
      getSettings(),
      getStats(),
      getServices(),
      getPortfolio(),
      getOurProjects(),
      getMarketplace(),
      getTestimonials()
    ]);

    res.render('index', {
      siteSettings,
      stats,
      services,
      portfolio,
      ourProjects,
      marketplace,
      testimonials
    });
  } catch (err) {
    console.error('[Error] Rendering homepage:', err.message);
    res.status(500).send('Internal Server Error');
  }
});

// Marketplace Page (SSR - Scripts & Software Store)
app.get('/marketplace', async (req, res) => {
  try {
    const [siteSettings, services, marketplace] = await Promise.all([
      getSettings(),
      getServices(),
      getMarketplace()
    ]);

    res.render('marketplace', {
      siteSettings,
      services,
      marketplace
    });
  } catch (err) {
    console.error('[Error] Rendering marketplace page:', err.message);
    res.status(500).send('Internal Server Error');
  }
});

// Dedicated Marketplace Product & Checkout Page (SSR)
app.get('/marketplace/:id', async (req, res) => {
  try {
    const [siteSettings, services, marketplace] = await Promise.all([
      getSettings(),
      getServices(),
      getMarketplace()
    ]);

    const targetId = String(req.params.id || '').trim();
    const item = (marketplace || []).find((m) => String(m.id) === targetId);
    if (!item) {
      return res.status(404).render('404', { siteSettings, services });
    }

    res.render('marketplace-product', {
      siteSettings,
      services,
      item
    });
  } catch (err) {
    console.error('[Error] Rendering marketplace product page:', err.message);
    res.status(500).send('Internal Server Error');
  }
});

// Single Project Detail Page (SSR)
app.get('/portfolio/:id', async (req, res) => {
  try {
    const [siteSettings, services, portfolio] = await Promise.all([
      getSettings(),
      getServices(),
      getPortfolio()
    ]);

    const project = (portfolio || []).find(p => String(p.id) === String(req.params.id));
    if (!project) {
      return res.status(404).render('404', { siteSettings, services });
    }

    res.render('portfolio-detail', {
      siteSettings,
      services,
      project
    });
  } catch (err) {
    console.error('Error loading project detail:', err);
    res.status(500).send('Internal Server Error');
  }
});

// Client Portfolio Page (SSR - View All)
app.get('/portfolio', async (req, res) => {
  try {
    const [siteSettings, services, portfolio] = await Promise.all([
      getSettings(),
      getServices(),
      getPortfolio()
    ]);

    res.render('portfolio', {
      siteSettings,
      services,
      portfolio
    });
  } catch (err) {
    console.error('[Error] Rendering portfolio page:', err.message);
    res.status(500).send('Internal Server Error');
  }
});

// In-House Projects & Innovation Lab Page (SSR - View All)
app.get(['/our-projects', '/projects'], async (req, res) => {
  try {
    const [siteSettings, services, ourProjects] = await Promise.all([
      getSettings(),
      getServices(),
      getOurProjects()
    ]);

    res.render('our-projects', {
      siteSettings,
      services,
      ourProjects
    });
  } catch (err) {
    console.error('[Error] Rendering our-projects page:', err.message);
    res.status(500).send('Internal Server Error');
  }
});

// Privacy Policy Page
app.get(['/privacy-policy', '/privacy'], async (req, res) => {
  try {
    const [siteSettings, services] = await Promise.all([getSettings(), getServices()]);
    res.render('privacy-policy', { siteSettings, services });
  } catch (err) {
    console.error('[Error] Rendering privacy policy page:', err.message);
    res.status(500).send('Internal Server Error');
  }
});

// Terms of Service Page
app.get(['/terms-of-service', '/terms', '/terms-and-conditions'], async (req, res) => {
  try {
    const [siteSettings, services] = await Promise.all([getSettings(), getServices()]);
    res.render('terms-of-service', { siteSettings, services });
  } catch (err) {
    console.error('[Error] Rendering terms of service page:', err.message);
    res.status(500).send('Internal Server Error');
  }
});

// Refund & Cancellation Policy Page
app.get(['/refund-policy', '/refund'], async (req, res) => {
  try {
    const [siteSettings, services] = await Promise.all([getSettings(), getServices()]);
    res.render('refund-policy', { siteSettings, services });
  } catch (err) {
    console.error('[Error] Rendering refund policy page:', err.message);
    res.status(500).send('Internal Server Error');
  }
});

// About Us Page
app.get(['/about', '/about-us'], async (req, res) => {
  try {
    const [siteSettings, services] = await Promise.all([getSettings(), getServices()]);
    res.render('about', { siteSettings, services });
  } catch (err) {
    console.error('[Error] Rendering about page:', err.message);
    res.status(500).send('Internal Server Error');
  }
});

// ----------------------------------------------------
// 7. Lead Submission API with Strict Validation & Anti-Spam
// ----------------------------------------------------
app.post('/api/leads', leadRateLimiter, async (req, res) => {
  try {
    const { name, email, mobile, websiteType, preferredContact, businessDetails } = req.body;

    // Strict type checking to prevent NoSQL query operator injection
    if (typeof name !== 'string' || typeof email !== 'string' || typeof mobile !== 'string') {
      return res.status(400).json({ error: 'Invalid input format.' });
    }

    const cleanName = name.trim().slice(0, 100);
    const cleanEmail = email.trim().slice(0, 120);
    const cleanMobile = mobile.trim().slice(0, 30);
    const cleanWebsiteType = typeof websiteType === 'string' ? websiteType.trim().slice(0, 100) : 'Custom Web Development';
    const cleanPreferredContact = typeof preferredContact === 'string' ? preferredContact.trim().slice(0, 50) : 'WhatsApp';
    const cleanBusinessDetails = typeof businessDetails === 'string' ? businessDetails.trim().slice(0, 1000) : '';

    if (!cleanName || !cleanEmail || !cleanMobile) {
      return res.status(400).json({ error: 'Name, email, and mobile are required.' });
    }

    // Email format validation regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    const newLead = await addLead({
      name: cleanName,
      email: cleanEmail,
      mobile: cleanMobile,
      websiteType: cleanWebsiteType,
      preferredContact: cleanPreferredContact,
      businessDetails: cleanBusinessDetails
    });

    return res.status(201).json({ success: true, lead: newLead });
  } catch (err) {
    console.error('[Error] Lead submission:', err.message);
    return res.status(500).json({ error: 'Failed to record lead.' });
  }
});

import {
  parsePriceAmount,
  generateUniquePayableAmount,
  buildUpiPayload,
  extractAmountAndUtr
} from './lib/upi.js';

// 7b. Marketplace Order Submission API + Dynamic UPI QR Generation
app.post('/api/orders', leadRateLimiter, async (req, res) => {
  try {
    const { scriptId, scriptTitle, plan, name, email, phone, whatsapp } = req.body;

    if (
      typeof plan !== 'string' ||
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof phone !== 'string' ||
      typeof whatsapp !== 'string'
    ) {
      return res.status(400).json({ error: 'Invalid order payload.' });
    }

    const cleanName = name.trim().slice(0, 100);
    const cleanEmail = email.trim().toLowerCase().slice(0, 120);
    const cleanPhone = phone.trim().slice(0, 30);
    const cleanWhatsapp = whatsapp.trim().slice(0, 30);
    const cleanPlan = plan.trim().slice(0, 40);
    const cleanScriptId = typeof scriptId === 'string' ? scriptId.trim().slice(0, 60) : '';
    const cleanScriptTitleInput = typeof scriptTitle === 'string' ? scriptTitle.trim().slice(0, 160) : '';

    if (!cleanName || !cleanEmail || !cleanPhone || !cleanWhatsapp || (!cleanScriptId && !cleanScriptTitleInput)) {
      return res.status(400).json({ error: 'All buyer and script fields are required.' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    const allowedPlans = ['1 Month', '3 Months', 'Permanent'];
    if (!allowedPlans.includes(cleanPlan)) {
      return res.status(400).json({ error: 'Invalid license plan selected.' });
    }

    // Server-side authoritative product & price lookup (never trust client price)
    const [siteSettings, marketplace, existingOrders] = await Promise.all([
      getSettings(),
      getMarketplace(),
      getOrders()
    ]);

    const product = (marketplace || []).find(
      (m) => (cleanScriptId && String(m.id) === cleanScriptId) || (cleanScriptTitleInput && m.title === cleanScriptTitleInput)
    );
    if (!product) {
      return res.status(404).json({ error: 'Selected product was not found.' });
    }

    const serverPriceMap = {
      '1 Month': String(product.price || '').trim(),
      '3 Months': String(product.price3Months || '').trim(),
      'Permanent': String(product.pricePermanent || '').trim()
    };
    const authoritativePrice = serverPriceMap[cleanPlan];
    if (!authoritativePrice) {
      return res.status(400).json({ error: `The ${cleanPlan} plan is not enabled for this product.` });
    }

    const baseAmount = parsePriceAmount(authoritativePrice);
    if (!Number.isFinite(baseAmount) || baseAmount <= 0 || baseAmount > 1000000) {
      return res.status(400).json({ error: 'Invalid product amount configured.' });
    }

    const upiId = String(siteSettings.upiId || process.env.MERCHANT_UPI_ID || '').trim();
    const merchantName = String(siteSettings.upiMerchantName || process.env.MERCHANT_NAME || siteSettings.companyName || 'WebSolverCafe').trim();
    const mcc = String(siteSettings.upiMcc || process.env.MERCHANT_MCC || '').trim();

    // Reuse an active (< 180s) pending order for the same buyer + product + plan to prevent sequential ₹0.01 hijacking
    const nowMs = Date.now();
    const activeExisting = (existingOrders || []).find((o) => {
      if ((o.status || 'pending') !== 'pending') return false;
      if (String(o.email || '').trim().toLowerCase() !== cleanEmail) return false;
      if (String(o.scriptId || '') !== String(product.id || '')) return false;
      if (String(o.plan || '') !== cleanPlan) return false;
      const createdMs = o.createdTimestamp ? Number(o.createdTimestamp) : Date.parse(o.createdAt || '') || 0;
      return createdMs > 0 && (nowMs - createdMs) < 180000;
    });

    if (activeExisting && activeExisting.payableAmount && activeExisting.upiUrl && activeExisting.qrImage) {
      const createdMs = Number(activeExisting.createdTimestamp);
      const remainingSecs = Math.max(15, Math.ceil((180000 - (nowMs - createdMs)) / 1000));
      return res.status(200).json({
        success: true,
        reused: true,
        order: activeExisting,
        payment: {
          orderId: activeExisting.id,
          amount: activeExisting.payableAmount,
          upiId,
          merchantName,
          upiUrl: activeExisting.upiUrl,
          qrImage: activeExisting.qrImage,
          expiresIn: remainingSecs
        }
      });
    }

    const orderId = 'ord-' + nowMs;
    let payment = null;
    let payableAmount = '';
    let upiUrl = '';
    let qrImage = '';

    if (upiId && upiId.includes('@')) {
      payableAmount = generateUniquePayableAmount(baseAmount, existingOrders);
      const payload = buildUpiPayload({
        upiId,
        merchantName,
        amount: payableAmount,
        orderId,
        mcc
      });
      upiUrl = payload.upiUrl;
      qrImage = payload.qrImage;
      payment = {
        orderId,
        amount: payableAmount,
        upiId,
        merchantName,
        upiUrl,
        qrImage,
        expiresIn: 180
      };
    }

    const newOrder = await addOrder({
      id: orderId,
      scriptId: String(product.id || ''),
      scriptTitle: String(product.title || ''),
      plan: cleanPlan,
      price: authoritativePrice,
      payableAmount,
      upiUrl,
      qrImage,
      createdTimestamp: nowMs,
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      whatsapp: cleanWhatsapp
    });

    return res.status(201).json({ success: true, order: newOrder, payment });
  } catch (err) {
    console.error('[Error] Order submission:', err.message);
    return res.status(500).json({ error: 'Failed to record order.' });
  }
});

// 7c. Order Payment Status Polling API
app.get('/api/orders/:id/status', async (req, res) => {
  try {
    const order = await getOrderById(req.params.id);
    if (!order) {
      return res.status(404).json({ status: 'error', message: 'Order not found' });
    }
    const createdMs = order.createdTimestamp ? Number(order.createdTimestamp) : Date.parse(order.createdAt || '') || 0;
    let currentStatus = order.status || 'pending';
    if (currentStatus === 'pending' && createdMs > 0 && (Date.now() - createdMs) >= 180000) {
      currentStatus = 'expired';
    }

    let downloadUrl = null;
    const isPaid = currentStatus === 'paid' || currentStatus === 'delivered';
    const isPermanent = String(order.plan || '').trim().toLowerCase() === 'permanent';
    if (isPaid && isPermanent) {
      const marketplace = await getMarketplace();
      const product = (marketplace || []).find(
        (m) => (order.scriptId && String(m.id) === String(order.scriptId)) || m.title === order.scriptTitle
      );
      if (product && product.zipFilePath && fs.existsSync(product.zipFilePath)) {
        let token = order.downloadToken;
        let expiresAt = Number(order.downloadExpiresAt || 0);
        if (!token || !expiresAt || Date.now() >= expiresAt) {
          token = crypto.randomBytes(24).toString('hex');
          expiresAt = Date.now() + 24 * 60 * 60 * 1000;
          await updateOrderStatus(order.id, currentStatus, { downloadToken: token, downloadExpiresAt: expiresAt });
        }
        downloadUrl = `/api/orders/${encodeURIComponent(order.id)}/download?token=${encodeURIComponent(token)}`;
      }
    }

    return res.json({
      status: currentStatus,
      orderId: order.id,
      amount: order.payableAmount || order.price,
      utr: order.utr || null,
      paidAt: order.paidAt || null,
      zipEmailed: Boolean(order.zipEmailed),
      downloadUrl
    });
  } catch (err) {
    return res.status(500).json({ status: 'error', message: 'Status check failed' });
  }
});

// 7c-bis. Secure Tokenized ZIP Download for Paid Permanent Orders
app.get('/api/orders/:id/download', webhookRateLimiter, async (req, res) => {
  try {
    const token = typeof req.query.token === 'string' ? req.query.token.trim() : '';
    if (!token || token.length < 32 || token.length > 128) {
      return res.status(403).send('Forbidden: Invalid download token.');
    }

    const order = await getOrderById(req.params.id);
    if (!order) {
      return res.status(404).send('Order not found.');
    }

    const isPaid = order.status === 'paid' || order.status === 'delivered';
    const isPermanent = String(order.plan || '').trim().toLowerCase() === 'permanent';
    if (!isPaid || !isPermanent || !order.downloadToken) {
      return res.status(403).send('Forbidden: Download not authorized for this order.');
    }

    if (order.downloadExpiresAt && Date.now() > Number(order.downloadExpiresAt)) {
      return res.status(410).send('Download link has expired. Please contact support or check your email.');
    }

    const expectedBuf = Buffer.from(String(order.downloadToken), 'utf8');
    const providedBuf = Buffer.from(token, 'utf8');
    if (expectedBuf.length !== providedBuf.length || !crypto.timingSafeEqual(expectedBuf, providedBuf)) {
      return res.status(403).send('Forbidden: Token mismatch.');
    }

    const marketplace = await getMarketplace();
    const product = (marketplace || []).find(
      (m) => (order.scriptId && String(m.id) === String(order.scriptId)) || m.title === order.scriptTitle
    );
    if (!product || !product.zipFilePath) {
      return res.status(404).send('Product package not found.');
    }

    const resolvedZip = path.resolve(product.zipFilePath);
    const resolvedBase = path.resolve(ZIP_UPLOAD_DIR);
    if (!resolvedZip.startsWith(resolvedBase + path.sep) || !fs.existsSync(resolvedZip)) {
      return res.status(404).send('Package file unavailable.');
    }

    const safeFilename = path.basename(product.zipFileName || 'package.zip').replace(/[^a-zA-Z0-9._-]+/g, '_');
    return res.download(resolvedZip, safeFilename);
  } catch (err) {
    console.error('[Secure Download Error]:', err.message);
    return res.status(500).send('Download failed.');
  }
});

// 7d. Payment Capture Android App Webhook (SMS & Notification Auto-Verification)
app.all(['/api/upi-webhook', '/api/upi-webhook/api/sms-webhook.php', '/api/sms-webhook.php'], webhookRateLimiter, async (req, res) => {
  try {
    const siteSettings = await getSettings();
    const expectedSecret = String(siteSettings.upiWebhookSecret || process.env.APP_WEBHOOK_SECRET || '').trim();
    const providedSecret = String(
      req.query.secret ||
      req.headers['x-user-token'] ||
      req.body?.secret ||
      req.body?.token ||
      ''
    ).trim();

    const expectedBuf = Buffer.from(expectedSecret, 'utf8');
    const providedBuf = Buffer.from(providedSecret, 'utf8');
    if (
      !expectedSecret ||
      !providedSecret ||
      expectedBuf.length !== providedBuf.length ||
      !crypto.timingSafeEqual(expectedBuf, providedBuf)
    ) {
      return res.status(403).json({ status: 'error', message: 'Invalid webhook secret' });
    }

    const action = String(req.query.action || req.body?.action || '').toLowerCase();
    if (action === 'connect' || action === 'ping' || action === 'handshake') {
      return res.json({
        status: 'success',
        message: 'Connected to WebSolverCafe Marketplace UPI',
        data: {
          merchant_name: siteSettings.upiMerchantName || process.env.MERCHANT_NAME || 'WebSolverCafe',
          upi_id: siteSettings.upiId || process.env.MERCHANT_UPI_ID || ''
        }
      });
    }

    const message = String(req.body?.message || req.body?.text || req.query.message || '').trim();
    if (!message) {
      return res.json({ status: 'error', message: 'Empty notification message' });
    }

    const { amount, utr } = extractAmountAndUtr(message);
    if (!amount || amount <= 0 || amount > 1000000) {
      return res.json({ status: 'success', matched: false, message: 'No valid amount detected' });
    }

    // Reject duplicate UTRs to prevent replay / double-spending
    if (utr && await isUtrAlreadyUsed(utr)) {
      return res.json({
        status: 'success',
        matched: false,
        message: 'Duplicate UTR ignored'
      });
    }

    const checkAmt = amount.toFixed(2);
    const nowMs = Date.now();
    // Tight 3-minute matching window (matches 180s QR expiry)
    const threeMinsAgo = nowMs - 180 * 1000;
    const rawMsgTs = Number(req.body?.timestamp || req.query?.timestamp || 0);
    const msgTs = Number.isFinite(rawMsgTs) && rawMsgTs > 1000000000000 ? rawMsgTs : 0;

    const orders = await getOrders();
    const matchedOrder = orders.find((o) => {
      if ((o.status || 'pending') !== 'pending') return false;
      const oAmt = o.payableAmount ? Number(o.payableAmount).toFixed(2) : null;
      if (oAmt !== checkAmt) return false;
      const createdMs = o.createdTimestamp ? Number(o.createdTimestamp) : Date.parse(o.createdAt || '') || 0;
      if (createdMs <= 0 || createdMs < threeMinsAgo) return false;
      // Reject pre-checkout payments if SMS timestamp is earlier than checkout creation (-5s tolerance)
      if (msgTs > 0 && msgTs < createdMs - 5000) return false;
      return true;
    });

    if (!matchedOrder) {
      return res.json({
        status: 'success',
        matched: false,
        message: 'Notification recorded (no matching active pending order)',
        data: { amount: checkAmt, utr: utr || '' }
      });
    }

    const finalUtr = utr || ('AUTO_' + nowMs);
    const paidAt = new Date().toLocaleString();
    // Atomic pending -> paid claim prevents duplicate webhook race conditions
    const claimedOrder = await claimPendingOrderAsPaid(matchedOrder.id, {
      utr: finalUtr,
      paidAt,
      paymentMethod: 'UPI'
    });

    if (!claimedOrder) {
      return res.json({
        status: 'success',
        matched: false,
        message: 'Order already claimed or no longer pending'
      });
    }

    // Auto-email ZIP file if Permanent plan was purchased
    deliverPermanentOrderZip(claimedOrder);

    return res.json({
      status: 'success',
      matched: true,
      message: `Payment of ₹${checkAmt} verified for order ${claimedOrder.id}`,
      data: {
        amount: checkAmt,
        utr: finalUtr,
        order_id: claimedOrder.id
      }
    });
  } catch (err) {
    console.error('[UPI Webhook Error]:', err.message);
    return res.status(500).json({ status: 'error', message: 'Webhook processing error' });
  }
});

// ----------------------------------------------------
// 8. Hardened Admin Authentication Routes
// ----------------------------------------------------

// Admin Login Form
app.get('/admin/login', async (req, res) => {
  if (req.session && req.session.isAdmin) {
    return res.redirect('/admin');
  }
  const siteSettings = await getSettings();
  res.render('admin/login', { siteSettings, error: null });
});

// Admin Login Process with Rate Limiting & Anti-Brute-Force
app.post('/admin/login', authRateLimiter, async (req, res) => {
  const { password } = req.body;
  const siteSettings = await getSettings();

  // Strict type verification: blocks NoSQL object injection like { "$gt": "" }
  if (!password || typeof password !== 'string' || password.length > 256) {
    return res.render('admin/login', {
      siteSettings,
      error: 'Invalid password format.'
    });
  }

  const isValid = await verifyAdminPassword(password);
  if (isValid) {
    const passwordVersion = await getAdminPasswordVersion();
    // Anti-Session Fixation: regenerate session ID upon privilege escalation
    req.session.regenerate((err) => {
      if (err) {
        console.error('[Session Fixation Defense] Regenerate failed:', err);
        return res.status(500).render('admin/login', {
          siteSettings,
          error: 'An internal session error occurred. Please try again.'
        });
      }
      req.session.isAdmin = true;
      req.session.passwordVersion = passwordVersion;
      req.session.save((saveErr) => {
        if (saveErr) {
          console.error('[Session] Save error:', saveErr);
          return res.status(500).render('admin/login', {
            siteSettings,
            error: 'Session save failed. Please try again.'
          });
        }
        return res.redirect('/admin');
      });
    });
  } else {
    return res.render('admin/login', {
      siteSettings,
      error: 'Incorrect admin password. Please try again.'
    });
  }
});

// Admin Logout
app.get('/admin/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('__wsc_session');
    res.redirect('/');
  });
});

// ----------------------------------------------------
// 9. Protected Admin Dashboard & Management
// ----------------------------------------------------

app.get('/admin', requireAdmin, async (req, res) => {
  try {
    const [
      siteSettings,
      stats,
      services,
      portfolio,
      ourProjects,
      marketplace,
      testimonials,
      leads,
      orders,
      features,
      invoices,
      agreements,
      proposals
    ] = await Promise.all([
      getSettings(),
      getStats(),
      getServices(),
      getPortfolio(),
      getOurProjects(),
      getMarketplace(),
      getTestimonials(),
      getLeads(),
      getOrders(),
      getFeatures(),
      getInvoices(),
      getAgreements(),
      getProposals()
    ]);
    const msg = req.query.msg || null;
    const mongoStatus = getMongoStatus();
    const mongoConnected = isMongoConnected();

    res.render('admin/dashboard', {
      siteSettings,
      stats,
      services,
      portfolio,
      ourProjects,
      marketplace,
      testimonials,
      leads,
      orders,
      features,
      invoices,
      agreements,
      proposals,
      msg,
      mongoStatus,
      mongoConnected
    });
  } catch (err) {
    console.error('[Error] Rendering admin dashboard:', err.message);
    res.status(500).send('Internal Server Error');
  }
});

// ----------------------------------------------------
// 10. Admin CRUD Actions
// ----------------------------------------------------

// Update Lead Status
app.post('/admin/leads/status/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  if (typeof status === 'string') {
    await updateLeadStatus(id, status.trim().slice(0, 50));
  }
  res.redirect('/admin#leads');
});

// Delete Lead
app.post('/admin/leads/delete/:id', requireAdmin, async (req, res) => {
  await deleteLead(req.params.id);
  res.redirect('/admin#leads');
});

// Update Order Status
app.post('/admin/orders/status/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  if (typeof status === 'string') {
    const cleanStatus = status.trim().slice(0, 50);
    await updateOrderStatus(id, cleanStatus);
    if (cleanStatus === 'paid' || cleanStatus === 'delivered') {
      const orders = await getOrders();
      const targetOrder = orders.find((o) => o.id === id);
      if (targetOrder) {
        await deliverPermanentOrderZip({ ...targetOrder, status: cleanStatus });
      }
    }
  }
  res.redirect('/admin?msg=Order+status+updated#marketplace');
});

// Delete Order
app.post('/admin/orders/delete/:id', requireAdmin, async (req, res) => {
  await deleteOrder(req.params.id);
  res.redirect('/admin?msg=Order+deleted#marketplace');
});

// Save Marketplace UPI Payment Settings (overrides .env defaults)
app.post('/admin/marketplace/payment-settings', requireAdmin, async (req, res) => {
  const { upiId, upiMerchantName, upiMcc, upiWebhookSecret } = req.body;
  await updateSettings({
    upiId: typeof upiId === 'string' ? upiId.trim().slice(0, 120) : '',
    upiMerchantName: typeof upiMerchantName === 'string' ? upiMerchantName.trim().slice(0, 120) : 'WebSolverCafe',
    upiMcc: typeof upiMcc === 'string' && upiMcc.trim() ? upiMcc.trim().slice(0, 10) : '5411',
    upiWebhookSecret: typeof upiWebhookSecret === 'string' ? upiWebhookSecret.trim().slice(0, 120) : ''
  });
  res.redirect('/admin?msg=Payment+settings+saved+successfully#marketplace');
});

// Update Marketplace Storefront Settings (Title, Subtitle & Email Delivery)
app.post('/admin/marketplace/settings', requireAdmin, async (req, res) => {
  const { marketplaceTitle, marketplaceSubtitle, smtpUser, smtpPass, smtpHost, smtpPort } = req.body;
  const current = await getSettings();
  await updateSettings({
    ...current,
    marketplaceTitle: typeof marketplaceTitle === 'string' ? marketplaceTitle.trim().slice(0, 120) : current.marketplaceTitle,
    marketplaceSubtitle: typeof marketplaceSubtitle === 'string' ? marketplaceSubtitle.trim().slice(0, 300) : current.marketplaceSubtitle,
    smtpUser: typeof smtpUser === 'string' ? smtpUser.trim().slice(0, 150) : (current.smtpUser || ''),
    smtpPass: typeof smtpPass === 'string' && smtpPass.trim() ? smtpPass.trim().slice(0, 150) : (current.smtpPass || ''),
    smtpHost: typeof smtpHost === 'string' ? smtpHost.trim().slice(0, 150) : (current.smtpHost || ''),
    smtpPort: typeof smtpPort === 'string' ? smtpPort.trim().slice(0, 10) : (current.smtpPort || '587')
  });
  res.redirect('/admin?msg=Marketplace+store+settings+updated#marketplace');
});

// Add Custom Marketplace Filter / Category
app.post('/admin/marketplace/categories/add', requireAdmin, async (req, res) => {
  const rawLabel = typeof req.body.label === 'string' ? req.body.label.trim().slice(0, 50) : '';
  if (!rawLabel) {
    return res.redirect('/admin?msg=Filter+name+is+required#marketplace');
  }
  const slug = rawLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || ('cat-' + Date.now());
  const current = await getSettings();
  const existing = Array.isArray(current.marketplaceCategories) ? [...current.marketplaceCategories] : [];
  if (!existing.some(c => c.slug === slug)) {
    existing.push({ slug, label: rawLabel, itemLabel: rawLabel });
    await updateSettings({ ...current, marketplaceCategories: existing });
  }
  res.redirect('/admin?msg=Marketplace+filter+added#marketplace');
});

// Delete Marketplace Filter / Category
app.post('/admin/marketplace/categories/delete/:slug', requireAdmin, async (req, res) => {
  const slug = String(req.params.slug || '').trim();
  const current = await getSettings();
  const existing = Array.isArray(current.marketplaceCategories) ? current.marketplaceCategories : [];
  const updated = existing.filter(c => c.slug !== slug);
  await updateSettings({ ...current, marketplaceCategories: updated });
  res.redirect('/admin?msg=Marketplace+filter+deleted#marketplace');
});

// Add Service
app.post('/admin/services/add', requireAdmin, async (req, res) => {
  const { title, subtitle, iconName, timeline, shortDesc, fullDesc, deliverables, techTags } = req.body;

  const delArray = typeof deliverables === 'string' ? deliverables.split(',').map(s => s.trim().slice(0, 100)).filter(Boolean) : [];
  const techArray = typeof techTags === 'string' ? techTags.split(',').map(s => s.trim().slice(0, 50)).filter(Boolean) : [];

  await addService({
    title: typeof title === 'string' ? title.trim().slice(0, 150) : '',
    subtitle: typeof subtitle === 'string' ? subtitle.trim().slice(0, 200) : '',
    iconName: typeof iconName === 'string' ? iconName.trim().slice(0, 50) : 'Globe',
    timeline: typeof timeline === 'string' ? timeline.trim().slice(0, 50) : '3 - 6 Weeks',
    shortDesc: typeof shortDesc === 'string' ? shortDesc.trim().slice(0, 300) : '',
    fullDesc: typeof fullDesc === 'string' ? fullDesc.trim().slice(0, 2000) : (typeof shortDesc === 'string' ? shortDesc.trim().slice(0, 2000) : ''),
    deliverables: delArray,
    features: ['24/7 dedicated support', 'Production-grade code', 'Milestone demo reviews'],
    techTags: techArray
  });

  res.redirect('/admin?msg=Service+added+successfully#services');
});

// Update Service
app.post('/admin/services/update/:id', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, subtitle, iconName, timeline, shortDesc, fullDesc, deliverables, techTags } = req.body;

    const delArray = typeof deliverables === 'string'
      ? deliverables.split(',').map(s => s.trim().slice(0, 100)).filter(Boolean)
      : [];
    const techArray = typeof techTags === 'string'
      ? techTags.split(',').map(s => s.trim().slice(0, 50)).filter(Boolean)
      : [];

    await updateService(id, {
      title: typeof title === 'string' ? title.trim().slice(0, 150) : '',
      subtitle: typeof subtitle === 'string' ? subtitle.trim().slice(0, 200) : '',
      iconName: typeof iconName === 'string' ? iconName.trim().slice(0, 50) : 'Globe',
      timeline: typeof timeline === 'string' ? timeline.trim().slice(0, 50) : '3 - 6 Weeks',
      shortDesc: typeof shortDesc === 'string' ? shortDesc.trim().slice(0, 300) : '',
      fullDesc: typeof fullDesc === 'string' ? fullDesc.trim().slice(0, 2000) : (typeof shortDesc === 'string' ? shortDesc.trim().slice(0, 2000) : ''),
      deliverables: delArray,
      techTags: techArray
    });

    res.redirect('/admin?msg=Service+updated+successfully#services');
  } catch (err) {
    console.error('[Error] Updating service:', err.message);
    res.redirect('/admin?msg=Error+updating+service#services');
  }
});

// Delete Service
app.post('/admin/services/delete/:id', requireAdmin, async (req, res) => {
  await deleteService(req.params.id);
  res.redirect('/admin?msg=Service+deleted#services');
});

// Add Portfolio Project
app.post('/admin/portfolio/add', requireAdmin, async (req, res) => {
  const {
    title,
    client,
    category,
    categoryLabel,
    image,
    description,
    results,
    technologies,
    liveUrl,
    playStoreUrl
  } = req.body;

  const techArray = typeof technologies === 'string' ? technologies.split(',').map(s => s.trim().slice(0, 50)).filter(Boolean) : [];

  await addProject({
    title: typeof title === 'string' ? title.trim().slice(0, 150) : '',
    client: typeof client === 'string' ? client.trim().slice(0, 150) : '',
    category: typeof category === 'string' ? category.trim().slice(0, 50) : 'web',
    categoryLabel: typeof categoryLabel === 'string' ? categoryLabel.trim().slice(0, 100) : 'Custom Web Dev',
    image: sanitizeUrl(image) || 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=80',
    description: typeof description === 'string' ? description.trim().slice(0, 1500) : '',
    results: typeof results === 'string' ? results.trim().slice(0, 200) : 'High ROI & scalability achieved',
    technologies: techArray,
    liveUrl: sanitizeUrl(liveUrl),
    playStoreUrl: sanitizeUrl(playStoreUrl)
  });

  res.redirect('/admin?msg=Project+added+successfully#portfolio');
});

// Update Portfolio Project
app.post('/admin/portfolio/update/:id', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      client,
      category,
      categoryLabel,
      image,
      description,
      results,
      technologies,
      liveUrl,
      playStoreUrl
    } = req.body;

    const techArray = typeof technologies === 'string'
      ? technologies.split(',').map(s => s.trim().slice(0, 50)).filter(Boolean)
      : [];

    await updateProject(id, {
      title: typeof title === 'string' ? title.trim().slice(0, 150) : '',
      client: typeof client === 'string' ? client.trim().slice(0, 150) : '',
      category: typeof category === 'string' ? category.trim().slice(0, 50) : 'web',
      categoryLabel: typeof categoryLabel === 'string' ? categoryLabel.trim().slice(0, 100) : 'Custom Web Dev',
      image: sanitizeUrl(image) || 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=80',
      description: typeof description === 'string' ? description.trim().slice(0, 1500) : '',
      results: typeof results === 'string' ? results.trim().slice(0, 200) : 'High ROI & scalability achieved',
      technologies: techArray,
      liveUrl: sanitizeUrl(liveUrl),
      playStoreUrl: sanitizeUrl(playStoreUrl)
    });

    res.redirect('/admin?msg=Project+updated+successfully#portfolio');
  } catch (err) {
    console.error('[Error] Updating portfolio project:', err.message);
    res.redirect('/admin?msg=Error+updating+project#portfolio');
  }
});

// Delete Portfolio Project
app.post('/admin/portfolio/delete/:id', requireAdmin, async (req, res) => {
  await deleteProject(req.params.id);
  res.redirect('/admin?msg=Project+deleted#portfolio');
});

// Add In-House Project (Our Projects)
app.post('/admin/our-projects/add', requireAdmin, async (req, res) => {
  const {
    title,
    tagline,
    badge,
    category,
    description,
    image,
    technologies,
    status,
    demoUrl,
    highlights
  } = req.body;

  const techArray = typeof technologies === 'string' ? technologies.split(',').map(s => s.trim().slice(0, 50)).filter(Boolean) : [];

  await addOurProject({
    title: typeof title === 'string' ? title.trim().slice(0, 150) : '',
    tagline: typeof tagline === 'string' ? tagline.trim().slice(0, 200) : '',
    badge: typeof badge === 'string' ? badge.trim().slice(0, 100) : 'In-House Product',
    category: typeof category === 'string' ? category.trim().slice(0, 50) : 'tools',
    description: typeof description === 'string' ? description.trim().slice(0, 1500) : '',
    image: sanitizeUrl(image) || 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=80',
    technologies: techArray,
    status: typeof status === 'string' ? status.trim().slice(0, 50) : 'Production Ready',
    demoUrl: sanitizeUrl(demoUrl),
    highlights: typeof highlights === 'string' ? highlights.trim().slice(0, 300) : ''
  });

  res.redirect('/admin?msg=In-House+Project+added+successfully#our-projects');
});

// Update In-House Project
app.post('/admin/our-projects/update/:id', requireAdmin, async (req, res) => {
  const {
    title,
    tagline,
    badge,
    category,
    description,
    image,
    technologies,
    status,
    demoUrl,
    highlights
  } = req.body;

  const techArray = typeof technologies === 'string' ? technologies.split(',').map(s => s.trim().slice(0, 50)).filter(Boolean) : [];

  await updateOurProject(req.params.id, {
    title: typeof title === 'string' ? title.trim().slice(0, 150) : '',
    tagline: typeof tagline === 'string' ? tagline.trim().slice(0, 200) : '',
    badge: typeof badge === 'string' ? badge.trim().slice(0, 100) : 'In-House Product',
    category: typeof category === 'string' ? category.trim().slice(0, 50) : 'website',
    description: typeof description === 'string' ? description.trim().slice(0, 1500) : '',
    image: sanitizeUrl(image) || 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=80',
    technologies: techArray,
    status: typeof status === 'string' ? status.trim().slice(0, 50) : 'Production Ready',
    demoUrl: sanitizeUrl(demoUrl),
    highlights: typeof highlights === 'string' ? highlights.trim().slice(0, 300) : ''
  });

  res.redirect('/admin?msg=In-House+Project+updated+successfully#our-projects');
});

// Delete In-House Project
app.post('/admin/our-projects/delete/:id', requireAdmin, async (req, res) => {
  await deleteOurProject(req.params.id);
  res.redirect('/admin?msg=In-House+Project+deleted#our-projects');
});

// Add Testimonial
app.post('/admin/testimonials/add', requireAdmin, async (req, res) => {
  const { name, role, company, avatar, content } = req.body;

  await addTestimonial({
    name: typeof name === 'string' ? name.trim().slice(0, 100) : '',
    role: typeof role === 'string' ? role.trim().slice(0, 100) : '',
    company: typeof company === 'string' ? company.trim().slice(0, 100) : '',
    avatar: sanitizeUrl(avatar) || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    content: typeof content === 'string' ? content.trim().slice(0, 1000) : '',
    rating: 5
  });

  res.redirect('/admin?msg=Testimonial+added+successfully#testimonials');
});

// Delete Testimonial
app.post('/admin/testimonials/delete/:id', requireAdmin, async (req, res) => {
  await deleteTestimonial(req.params.id);
  res.redirect('/admin?msg=Testimonial+deleted#testimonials');
});

// Update Settings & Metrics
app.post('/admin/settings', requireAdmin, async (req, res) => {
  const b = req.body;
  const str = (v, max = 300, fallback = '') => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : fallback);

  const existing = await getSettings();
  await updateSettings({
    ...existing,
    whatsappNumber: str(b.whatsappNumber, 30, existing.whatsappNumber),
    contactEmail: str(b.contactEmail, 120, existing.contactEmail),
    officeAddress: str(b.officeAddress, 300, existing.officeAddress),
    companyName: str(b.companyName, 100, existing.companyName),
    tagline: str(b.tagline, 150, existing.tagline),
    brandName: str(b.brandName, 80, existing.brandName),
    brandSubtext: str(b.brandSubtext, 80, existing.brandSubtext),
    fullName: str(b.fullName, 80, existing.fullName),
    roleLine: str(b.roleLine, 180, existing.roleLine),
    heroBadge: str(b.heroBadge, 120, existing.heroBadge),
    heroHeadline: str(b.heroHeadline, 180, existing.heroHeadline),
    heroHighlight: str(b.heroHighlight, 180, existing.heroHighlight),
    heroBio: str(b.heroBio, 500, existing.heroBio),
    heroPrimaryCta: str(b.heroPrimaryCta, 60, existing.heroPrimaryCta),
    heroSecondaryCta: str(b.heroSecondaryCta, 60, existing.heroSecondaryCta),
    metric1Value: str(b.metric1Value, 30, existing.metric1Value),
    metric1Label: str(b.metric1Label, 60, existing.metric1Label),
    metric2Value: str(b.metric2Value, 30, existing.metric2Value),
    metric2Label: str(b.metric2Label, 60, existing.metric2Label),
    metric3Value: str(b.metric3Value, 30, existing.metric3Value),
    metric3Label: str(b.metric3Label, 60, existing.metric3Label),
    aboutTitle: str(b.aboutTitle, 180, existing.aboutTitle),
    aboutBio: str(b.aboutBio, 600, existing.aboutBio),
    servicesTitle: str(b.servicesTitle, 180, existing.servicesTitle),
    servicesSubtitle: str(b.servicesSubtitle, 300, existing.servicesSubtitle),
    marketplaceTitle: str(b.marketplaceTitle, 180, existing.marketplaceTitle),
    marketplaceSubtitle: str(b.marketplaceSubtitle, 300, existing.marketplaceSubtitle),
    projectsTitle: str(b.projectsTitle, 180, existing.projectsTitle),
    contactTitle: str(b.contactTitle, 180, existing.contactTitle),
    contactSubtitle: str(b.contactSubtitle, 300, existing.contactSubtitle),
    domain: str(b.domain, 120, existing.domain),
    telegramHandle: str(b.telegramHandle, 80, existing.telegramHandle),
    telegramUrl: sanitizeUrl(str(b.telegramUrl, 200, existing.telegramUrl)) || existing.telegramUrl || '#',
    githubUrl: sanitizeUrl(str(b.githubUrl, 200, existing.githubUrl)) || existing.githubUrl || '#',
    footerTagline: str(b.footerTagline, 300, existing.footerTagline),
  });

  if (b.stat0 || b.stat1 || b.stat2 || b.stat3) {
    await updateStats([
      { label: 'Projects Delivered', value: str(b.stat0, 30, '150+'), desc: 'Across 14+ global industries' },
      { label: 'Happy Clients', value: str(b.stat1, 30, '98%'), desc: 'Long-term recurring partnerships' },
      { label: 'Years Experience', value: str(b.stat2, 30, '8+'), desc: 'Proven digital engineering expertise' },
      { label: 'Team Members', value: str(b.stat3, 30, '25+'), desc: 'Senior engineers, designers & AI leads' }
    ]);
  }

  res.redirect('/admin?msg=Settings+updated+successfully#settings');
});

// Marketplace CRUD (Scripts & Software Store)
app.post('/admin/marketplace/add', requireAdmin, uploadZip.single('productZip'), async (req, res) => {
  const { title, category, price, price3Months, pricePermanent, enable1Month, enable3Months, enablePermanent, originalPrice, version, license, shortDesc, features, techTags, buyUrl, demoUrl } = req.body;
  const currentSettings = await getSettings();
  const cats = Array.isArray(currentSettings.marketplaceCategories) ? currentSettings.marketplaceCategories : [];
  const matchedCat = cats.find(c => c.slug === category) || cats[0] || { slug: 'script', label: 'Scripts', itemLabel: 'Automation Script' };
  const safeCat = typeof category === 'string' && category.trim() ? category.trim().slice(0, 50) : matchedCat.slug;
  const safeCatLabel = matchedCat.slug === safeCat ? (matchedCat.itemLabel || matchedCat.label) : safeCat;
  await addMarketplaceItem({
    title: (title || 'Untitled Script').trim(),
    category: safeCat,
    categoryLabel: safeCatLabel,
    price: enable1Month ? (price || '').trim() : '',
    price3Months: enable3Months ? (price3Months || '').trim() : '',
    pricePermanent: enablePermanent ? (pricePermanent || '').trim() : '',
    customPlansConfigured: true,
    originalPrice: (originalPrice || '').trim(),
    version: (version || 'v1.0').trim(),
    license: (license || 'Commercial License').trim(),
    shortDesc: (shortDesc || '').trim(),
    features: typeof features === 'string' ? features.split('\n').map(s => s.trim()).filter(Boolean) : [],
    techTags: typeof techTags === 'string' ? techTags.split(',').map(s => s.trim()).filter(Boolean) : [],
    buyUrl: sanitizeUrl((buyUrl || '').trim()),
    demoUrl: sanitizeUrl((demoUrl || '').trim()),
    zipFilePath: req.file ? req.file.path : '',
    zipFileName: req.file ? req.file.originalname : '',
    featured: true
  });
  res.redirect('/admin?msg=Marketplace+product+added#marketplace');
});

app.post('/admin/marketplace/edit/:id', requireAdmin, uploadZip.single('productZip'), async (req, res) => {
  const { title, category, price, price3Months, pricePermanent, enable1Month, enable3Months, enablePermanent, originalPrice, version, license, shortDesc, features, techTags, buyUrl, demoUrl } = req.body;
  const currentSettings = await getSettings();
  const cats = Array.isArray(currentSettings.marketplaceCategories) ? currentSettings.marketplaceCategories : [];
  const matchedCat = cats.find(c => c.slug === category) || cats[0] || { slug: 'script', label: 'Scripts', itemLabel: 'Automation Script' };
  const safeCat = typeof category === 'string' && category.trim() ? category.trim().slice(0, 50) : matchedCat.slug;
  const safeCatLabel = matchedCat.slug === safeCat ? (matchedCat.itemLabel || matchedCat.label) : safeCat;

  const updatePayload = {
    title: (title || 'Untitled Script').trim(),
    category: safeCat,
    categoryLabel: safeCatLabel,
    price: enable1Month ? (price || '').trim() : '',
    price3Months: enable3Months ? (price3Months || '').trim() : '',
    pricePermanent: enablePermanent ? (pricePermanent || '').trim() : '',
    customPlansConfigured: true,
    originalPrice: (originalPrice || '').trim(),
    version: (version || 'v1.0').trim(),
    license: (license || 'Commercial License').trim(),
    shortDesc: (shortDesc || '').trim(),
    features: typeof features === 'string' ? features.split('\n').map(s => s.trim()).filter(Boolean) : [],
    techTags: typeof techTags === 'string' ? techTags.split(',').map(s => s.trim()).filter(Boolean) : [],
    buyUrl: sanitizeUrl((buyUrl || '').trim()),
    demoUrl: sanitizeUrl((demoUrl || '').trim())
  };

  if (req.file) {
    updatePayload.zipFilePath = req.file.path;
    updatePayload.zipFileName = req.file.originalname;
  }

  await updateMarketplaceItem(req.params.id, updatePayload);
  res.redirect('/admin?msg=Marketplace+product+updated#marketplace');
});

app.post('/admin/marketplace/delete/:id', requireAdmin, async (req, res) => {
  await deleteMarketplaceItem(req.params.id);
  res.redirect('/admin?msg=Marketplace+product+deleted#marketplace');
});

// Update Password (Invalidates other active sessions)
app.post('/admin/password', requireAdmin, adminSensitiveLimiter, async (req, res) => {
  const { newPassword } = req.body;
  if (newPassword && typeof newPassword === 'string' && newPassword.trim().length >= 8) {
    const newVersion = await updateAdminPassword(newPassword.trim());
    // Update current session to new password version so current admin remains authenticated
    req.session.passwordVersion = newVersion;
    req.session.save(() => {
      res.redirect('/admin?msg=Admin+password+updated+successfully.+All+other+active+sessions+have+been+invalidated.#settings');
    });
  } else {
    res.redirect('/admin?msg=Password+must+be+at+least+8+characters#settings');
  }
});

// ----------------------------------------------------
// Features & Functionalities Library Admin Actions
// ----------------------------------------------------
app.post('/admin/features/add', requireAdmin, async (req, res) => {
  const { name, description, cost, category, returnTab } = req.body;
  const targetTab = sanitizeTab(returnTab);
  if (!name || typeof name !== 'string') {
    return res.redirect('/admin?msg=Feature+name+is+required#' + targetTab);
  }

  await addFeature({
    name: name.trim().slice(0, 150),
    description: typeof description === 'string' ? description.trim().slice(0, 500) : '',
    cost: Number(cost) || 0,
    category: typeof category === 'string' ? category.trim().slice(0, 50) : 'General'
  });

  res.redirect('/admin?msg=Feature+added+successfully#' + targetTab);
});

app.post('/admin/features/update/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { name, description, cost, category, returnTab } = req.body;
  const targetTab = sanitizeTab(returnTab);

  await updateFeature(id, {
    name: typeof name === 'string' ? name.trim().slice(0, 150) : '',
    description: typeof description === 'string' ? description.trim().slice(0, 500) : '',
    cost: Number(cost) || 0,
    category: typeof category === 'string' ? category.trim().slice(0, 50) : 'General'
  });

  res.redirect('/admin?msg=Feature+updated+successfully#' + targetTab);
});

app.post('/admin/features/delete/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;
  const targetTab = sanitizeTab(req.body.returnTab || req.query.returnTab);
  await deleteFeature(id);
  res.redirect('/admin?msg=Feature+deleted#' + targetTab);
});

// ----------------------------------------------------
// Invoice Admin Actions & Print View
// ----------------------------------------------------
app.post('/admin/invoices/save', requireAdmin, async (req, res) => {
  const {
    id,
    invoiceNumber,
    clientName,
    clientCompany,
    clientEmail,
    clientPhone,
    clientAddress,
    issueDate,
    dueDate,
    items,
    subtotal,
    discount,
    taxRate,
    taxAmount,
    total,
    totalInWords,
    notes,
    bankName,
    accountNumber,
    ifsc,
    upiId,
    status
  } = req.body;

  let parsedItems = [];
  if (typeof items === 'string') {
    try {
      parsedItems = JSON.parse(items);
    } catch (e) {
      parsedItems = [];
    }
  } else if (Array.isArray(items)) {
    parsedItems = items;
  }
  // Cap items array to protect against CPU/Memory Exhaustion DoS
  if (Array.isArray(parsedItems)) {
    parsedItems = parsedItems.slice(0, 100);
  }

  const invoiceData = {
    invoiceNumber: typeof invoiceNumber === 'string' && invoiceNumber.trim() ? invoiceNumber.trim() : ('WSC-INV-' + Date.now().toString().slice(-6)),
    clientName: typeof clientName === 'string' ? clientName.trim() : '',
    clientCompany: typeof clientCompany === 'string' ? clientCompany.trim() : '',
    clientEmail: typeof clientEmail === 'string' ? clientEmail.trim() : '',
    clientPhone: typeof clientPhone === 'string' ? clientPhone.trim() : '',
    clientAddress: typeof clientAddress === 'string' ? clientAddress.trim() : '',
    issueDate: typeof issueDate === 'string' ? issueDate.trim() : new Date().toISOString().split('T')[0],
    dueDate: typeof dueDate === 'string' ? dueDate.trim() : '',
    items: parsedItems,
    subtotal: Number(subtotal) || 0,
    discount: Number(discount) || 0,
    taxRate: Number(taxRate) || 0,
    taxAmount: Number(taxAmount) || 0,
    total: Number(total) || 0,
    totalInWords: typeof totalInWords === 'string' ? totalInWords.trim() : '',
    notes: typeof notes === 'string' ? notes.trim() : '',
    bankDetails: {
      bankName: typeof bankName === 'string' ? bankName.trim() : 'HDFC Bank',
      accountNumber: typeof accountNumber === 'string' ? accountNumber.trim() : '',
      ifsc: typeof ifsc === 'string' ? ifsc.trim() : '',
      upiId: typeof upiId === 'string' ? upiId.trim() : ''
    },
    status: typeof status === 'string' ? status.trim() : 'Paid'
  };

  if (id && typeof id === 'string' && id.trim()) {
    await updateInvoice(id.trim(), invoiceData);
  } else {
    await addInvoice(invoiceData);
  }

  res.redirect('/admin?msg=Invoice+saved+successfully#invoice');
});

app.post('/admin/invoices/delete/:id', requireAdmin, async (req, res) => {
  await deleteInvoice(req.params.id);
  res.redirect('/admin?msg=Invoice+deleted#invoice');
});

app.get('/admin/invoices/print/:id', requireAdmin, async (req, res) => {
  const invoice = await getInvoiceById(req.params.id);
  if (!invoice) {
    return res.status(404).send('Invoice not found');
  }
  const siteSettings = await getSettings();
  res.render('admin/print-invoice', { invoice, siteSettings });
});

// ----------------------------------------------------
// Agreement Admin Actions & Print View
// ----------------------------------------------------
app.post('/admin/agreements/save', requireAdmin, async (req, res) => {
  const {
    id,
    agreementNumber,
    projectTitle,
    clientName,
    clientTitle,
    clientCompany,
    clientEmail,
    clientPhone,
    clientAddress,
    agreementDate,
    effectiveDate,
    timeline,
    warrantyPeriod,
    features,
    totalCost,
    paymentSchedule,
    scopeOfWorkTerms,
    intellectualPropertyTerms,
    confidentialityTerms,
    terminationTerms,
    governingLaw,
    status
  } = req.body;

  let parsedFeatures = [];
  if (typeof features === 'string') {
    try {
      parsedFeatures = JSON.parse(features);
    } catch (e) {
      parsedFeatures = [];
    }
  } else if (Array.isArray(features)) {
    parsedFeatures = features;
  }
  // Cap features array to protect against CPU/Memory Exhaustion DoS
  if (Array.isArray(parsedFeatures)) {
    parsedFeatures = parsedFeatures.slice(0, 100);
  }

  const agreementData = {
    agreementNumber: typeof agreementNumber === 'string' && agreementNumber.trim() ? agreementNumber.trim() : ('WSC-AGR-' + Date.now().toString().slice(-6)),
    projectTitle: typeof projectTitle === 'string' && projectTitle.trim() ? projectTitle.trim() : 'Custom Software Development & Implementation',
    clientName: typeof clientName === 'string' ? clientName.trim() : '',
    clientTitle: typeof clientTitle === 'string' ? clientTitle.trim() : 'Authorized Representative',
    clientCompany: typeof clientCompany === 'string' ? clientCompany.trim() : '',
    clientEmail: typeof clientEmail === 'string' ? clientEmail.trim() : '',
    clientPhone: typeof clientPhone === 'string' ? clientPhone.trim() : '',
    clientAddress: typeof clientAddress === 'string' ? clientAddress.trim() : '',
    agreementDate: typeof agreementDate === 'string' ? agreementDate.trim() : new Date().toISOString().split('T')[0],
    effectiveDate: typeof effectiveDate === 'string' ? effectiveDate.trim() : new Date().toISOString().split('T')[0],
    timeline: typeof timeline === 'string' ? timeline.trim() : '4 - 6 Weeks',
    warrantyPeriod: typeof warrantyPeriod === 'string' ? warrantyPeriod.trim() : '30 Days Post-Launch Free Bug Support',
    features: parsedFeatures,
    totalCost: Number(totalCost) || 0,
    paymentSchedule: typeof paymentSchedule === 'string' ? paymentSchedule.trim() : '',
    scopeOfWorkTerms: typeof scopeOfWorkTerms === 'string' ? scopeOfWorkTerms.trim() : '',
    intellectualPropertyTerms: typeof intellectualPropertyTerms === 'string' ? intellectualPropertyTerms.trim() : '',
    confidentialityTerms: typeof confidentialityTerms === 'string' ? confidentialityTerms.trim() : '',
    terminationTerms: typeof terminationTerms === 'string' ? terminationTerms.trim() : '',
    governingLaw: typeof governingLaw === 'string' ? governingLaw.trim() : 'Jurisdiction of Sagar, Madhya Pradesh, India',
    status: typeof status === 'string' ? status.trim() : 'Draft'
  };

  if (id && typeof id === 'string' && id.trim()) {
    await updateAgreement(id.trim(), agreementData);
  } else {
    await addAgreement(agreementData);
  }

  res.redirect('/admin?msg=Agreement+saved+successfully#agreement');
});

app.post('/admin/agreements/delete/:id', requireAdmin, async (req, res) => {
  await deleteAgreement(req.params.id);
  res.redirect('/admin?msg=Agreement+deleted#agreement');
});

app.get('/admin/agreements/print/:id', requireAdmin, async (req, res) => {
  const agreement = await getAgreementById(req.params.id);
  if (!agreement) {
    return res.status(404).send('Agreement not found');
  }
  const siteSettings = await getSettings();
  res.render('admin/print-agreement', { agreement, siteSettings });
});

// ----------------------------------------------------
// Proposal Admin Actions & Print View
// ----------------------------------------------------
app.post('/admin/proposals/save', requireAdmin, async (req, res) => {
  const {
    id,
    proposalNumber,
    projectTitle,
    clientName,
    clientTitle,
    clientCompany,
    clientEmail,
    clientPhone,
    clientAddress,
    proposalDate,
    validUntil,
    executiveSummary,
    proposedSolution,
    techStack,
    timeline,
    features,
    subtotal,
    discount,
    totalCost,
    deliverablesRoadmap,
    paymentTerms,
    warrantySupport,
    status
  } = req.body;

  let parsedFeatures = [];
  if (typeof features === 'string') {
    try {
      parsedFeatures = JSON.parse(features);
    } catch (e) {
      parsedFeatures = [];
    }
  } else if (Array.isArray(features)) {
    parsedFeatures = features;
  }
  // Cap features array to protect against CPU/Memory Exhaustion DoS
  if (Array.isArray(parsedFeatures)) {
    parsedFeatures = parsedFeatures.slice(0, 100);
  }

  const proposalData = {
    proposalNumber: typeof proposalNumber === 'string' && proposalNumber.trim() ? proposalNumber.trim() : ('WSC-PROP-' + Date.now().toString().slice(-6)),
    projectTitle: typeof projectTitle === 'string' && projectTitle.trim() ? projectTitle.trim() : 'Custom Software Solution & Digital Engineering',
    clientName: typeof clientName === 'string' ? clientName.trim() : '',
    clientTitle: typeof clientTitle === 'string' ? clientTitle.trim() : 'Decision Maker',
    clientCompany: typeof clientCompany === 'string' ? clientCompany.trim() : '',
    clientEmail: typeof clientEmail === 'string' ? clientEmail.trim() : '',
    clientPhone: typeof clientPhone === 'string' ? clientPhone.trim() : '',
    clientAddress: typeof clientAddress === 'string' ? clientAddress.trim() : '',
    proposalDate: typeof proposalDate === 'string' ? proposalDate.trim() : new Date().toISOString().split('T')[0],
    validUntil: typeof validUntil === 'string' ? validUntil.trim() : '',
    executiveSummary: typeof executiveSummary === 'string' ? executiveSummary.trim() : '',
    proposedSolution: typeof proposedSolution === 'string' ? proposedSolution.trim() : '',
    techStack: typeof techStack === 'string' ? techStack.trim() : 'React / Next.js, Node.js, Express, MongoDB, Tailwind CSS, AWS Cloud',
    timeline: typeof timeline === 'string' ? timeline.trim() : '4 - 6 Weeks',
    features: parsedFeatures,
    subtotal: Number(subtotal) || 0,
    discount: Number(discount) || 0,
    totalCost: Number(totalCost) || 0,
    deliverablesRoadmap: typeof deliverablesRoadmap === 'string' ? deliverablesRoadmap.trim() : '',
    paymentTerms: typeof paymentTerms === 'string' ? paymentTerms.trim() : '40% Project Kickoff, 40% Staging Approval, 20% Final Production Launch',
    warrantySupport: typeof warrantySupport === 'string' ? warrantySupport.trim() : '30 Days Complimentary Post-Deployment Bug Support & SLA',
    status: typeof status === 'string' ? status.trim() : 'Sent'
  };

  if (id && typeof id === 'string' && id.trim()) {
    await updateProposal(id.trim(), proposalData);
  } else {
    await addProposal(proposalData);
  }

  res.redirect('/admin?msg=Proposal+saved+successfully#proposal');
});

app.post('/admin/proposals/delete/:id', requireAdmin, async (req, res) => {
  await deleteProposal(req.params.id);
  res.redirect('/admin?msg=Proposal+deleted#proposal');
});

app.get('/admin/proposals/print/:id', requireAdmin, async (req, res) => {
  const proposal = await getProposalById(req.params.id);
  if (!proposal) {
    return res.status(404).send('Proposal not found');
  }
  const siteSettings = await getSettings();
  res.render('admin/print-proposal', { proposal, siteSettings });
});

// Factory Reset (Requires Admin Password Confirmation & Rate Limiting)
app.post('/admin/reset', requireAdmin, adminSensitiveLimiter, async (req, res) => {
  const { confirmPassword } = req.body;
  if (!confirmPassword || typeof confirmPassword !== 'string') {
    return res.redirect('/admin?msg=Password+confirmation+required+to+reset+database#settings');
  }
  const isMatch = await verifyAdminPassword(confirmPassword);
  if (!isMatch) {
    return res.redirect('/admin?msg=Incorrect+password.+Database+reset+cancelled.#settings');
  }
  await resetDefaults();
  res.redirect('/admin?msg=Website+reset+to+factory+defaults#settings');
});

// 404 Route Not Found Handler
app.use(async (req, res) => {
  if (req.accepts('html')) {
    try {
      const siteSettings = await getSettings();
      return res.status(404).render('404', { siteSettings });
    } catch {
      return res.status(404).send('404 - Page Not Found');
    }
  }
  res.status(404).json({ error: 'Endpoint not found.' });
});

// Global Centralized Production Error Handler (Anti-Information Leak)
app.use((err, req, res, next) => {
  console.error('[Unhandled Server Error]', err);
  if (res.headersSent) {
    return next(err);
  }
  res.status(500).send('Internal Server Error. Please contact administrator.');
});

// Start Server
app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`🛡️ WebSolverCafe Fully Secured Production Server!`);
  console.log(`🌐 Live Website:   http://localhost:${PORT}`);
  console.log(`🔒 Admin Panel:    http://localhost:${PORT}/admin`);
  console.log(`🍃 MongoDB URI:    ${process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/websolvercafe'}`);
  console.log(`====================================================`);
});
