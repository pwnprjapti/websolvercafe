import express from 'express';
import session from 'express-session';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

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
  getTestimonials,
  addTestimonial,
  updateTestimonial,
  deleteTestimonial,
  getLeads,
  addLead,
  updateLeadStatus,
  deleteLead,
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

// ----------------------------------------------------
// 1. Core Security Defenses: Identity, Headers & Proxy
// ----------------------------------------------------

// Hide server technology stack from attackers
app.disable('x-powered-by');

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
        "'unsafe-eval'",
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
        "http:"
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

// Static Assets
app.use(express.static(path.join(__dirname, 'public'), {
  maxAge: process.env.NODE_ENV === 'production' ? '1d' : '0'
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
      const hostHeader = (req.headers['x-forwarded-host'] || req.headers.host || '').toLowerCase();
      const originHost = originUrl.host.toLowerCase();
      const originHostname = originUrl.hostname.toLowerCase();

      // Check match against host, forwarded host, or localhost loopback
      const isAllowed =
        originHost === hostHeader ||
        (hostHeader && hostHeader.split(',')[0].trim() === originHost) ||
        (hostHeader && hostHeader.includes(originHostname)) ||
        originHostname === 'localhost' ||
        originHostname === '127.0.0.1' ||
        originHostname === '::1';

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
  const allowed = ['services', 'portfolio', 'our-projects', 'testimonials', 'leads', 'settings', 'features', 'invoice', 'agreement', 'proposal'];
  return (typeof tab === 'string' && allowed.includes(tab.trim())) ? tab.trim() : 'features';
}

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
    const siteSettings = await getSettings();
    const stats = await getStats();
    const services = await getServices();
    const portfolio = await getPortfolio();
    const ourProjects = await getOurProjects();
    const testimonials = await getTestimonials();

    res.render('index', {
      siteSettings,
      stats,
      services,
      portfolio,
      ourProjects,
      testimonials
    });
  } catch (err) {
    console.error('[Error] Rendering homepage:', err.message);
    res.status(500).send('Internal Server Error');
  }
});

// Client Portfolio Page (SSR - View All)
app.get('/portfolio', async (req, res) => {
  try {
    const siteSettings = await getSettings();
    const services = await getServices();
    const portfolio = await getPortfolio();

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
    const siteSettings = await getSettings();
    const services = await getServices();
    const ourProjects = await getOurProjects();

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
    const siteSettings = await getSettings();
    const services = await getServices();
    res.render('privacy-policy', { siteSettings, services });
  } catch (err) {
    console.error('[Error] Rendering privacy policy page:', err.message);
    res.status(500).send('Internal Server Error');
  }
});

// Terms of Service Page
app.get(['/terms-of-service', '/terms', '/terms-and-conditions'], async (req, res) => {
  try {
    const siteSettings = await getSettings();
    const services = await getServices();
    res.render('terms-of-service', { siteSettings, services });
  } catch (err) {
    console.error('[Error] Rendering terms of service page:', err.message);
    res.status(500).send('Internal Server Error');
  }
});

// Refund & Cancellation Policy Page
app.get(['/refund-policy', '/refund'], async (req, res) => {
  try {
    const siteSettings = await getSettings();
    const services = await getServices();
    res.render('refund-policy', { siteSettings, services });
  } catch (err) {
    console.error('[Error] Rendering refund policy page:', err.message);
    res.status(500).send('Internal Server Error');
  }
});

// About Us Page
app.get(['/about', '/about-us'], async (req, res) => {
  try {
    const siteSettings = await getSettings();
    const services = await getServices();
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
    const siteSettings = await getSettings();
    const stats = await getStats();
    const services = await getServices();
    const portfolio = await getPortfolio();
    const ourProjects = await getOurProjects();
    const testimonials = await getTestimonials();
    const leads = await getLeads();
    const features = await getFeatures();
    const invoices = await getInvoices();
    const agreements = await getAgreements();
    const proposals = await getProposals();
    const msg = req.query.msg || null;
    const mongoStatus = getMongoStatus();
    const mongoConnected = isMongoConnected();

    res.render('admin/dashboard', {
      siteSettings,
      stats,
      services,
      portfolio,
      ourProjects,
      testimonials,
      leads,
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
    fullDesc: typeof fullDesc === 'string' ? fullDesc.trim().slice(0, 2000) : (shortDesc || ''),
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
      fullDesc: typeof fullDesc === 'string' ? fullDesc.trim().slice(0, 2000) : (shortDesc || ''),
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
  const { whatsappNumber, contactEmail, officeAddress, companyName, tagline, stat0, stat1, stat2, stat3 } = req.body;

  await updateSettings({
    whatsappNumber: typeof whatsappNumber === 'string' ? whatsappNumber.trim().slice(0, 30) : '919999999999',
    contactEmail: typeof contactEmail === 'string' ? contactEmail.trim().slice(0, 120) : 'contact@websolvercafe.com',
    officeAddress: typeof officeAddress === 'string' ? officeAddress.trim().slice(0, 300) : '',
    companyName: typeof companyName === 'string' ? companyName.trim().slice(0, 100) : 'WebSolverCafe',
    tagline: typeof tagline === 'string' ? tagline.trim().slice(0, 150) : 'SOLVE • BUILD • GROW'
  });

  await updateStats([
    { label: 'Projects Delivered', value: typeof stat0 === 'string' ? stat0.trim().slice(0, 30) : '150+', desc: 'Across 14+ global industries' },
    { label: 'Happy Clients', value: typeof stat1 === 'string' ? stat1.trim().slice(0, 30) : '98%', desc: 'Long-term recurring partnerships' },
    { label: 'Years Experience', value: typeof stat2 === 'string' ? stat2.trim().slice(0, 30) : '8+', desc: 'Proven digital engineering expertise' },
    { label: 'Team Members', value: typeof stat3 === 'string' ? stat3.trim().slice(0, 30) : '25+', desc: 'Senior engineers, designers & AI leads' }
  ]);

  res.redirect('/admin?msg=Settings+updated+successfully#settings');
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
app.use((req, res) => {
  if (req.accepts('html')) {
    return res.status(404).redirect('/');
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
