import express from 'express';
import session from 'express-session';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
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
  resetDefaults,
  isMongoConnected,
  getMongoStatus
} from './lib/db.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// View engine setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middlewares
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(session({
  secret: process.env.SESSION_SECRET || 'websolvercafe_ultra_secret_key_2026',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 24 * 60 * 60 * 1000 } // 1 day
}));

// Authentication middleware
function requireAdmin(req, res, next) {
  if (req.session && req.session.isAdmin) {
    return next();
  }
  return res.redirect('/admin/login');
}

// ----------------------------------------------------
// Public Website & SEO / AI Crawler Routes (GEO / AEO)
// ----------------------------------------------------


//stoping website to go on sleep 
app.get("/health", (req, res)=>{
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
    console.error('Error rendering homepage:', err);
    res.status(500).send('Internal Server Error');
  }
});

// Lead Submission API (used by Hero and Contact AJAX forms)
app.post('/api/leads', async (req, res) => {
  try {
    const { name, email, mobile, websiteType, preferredContact, businessDetails } = req.body;
    if (!name || !email || !mobile) {
      return res.status(400).json({ error: 'Name, email, and mobile are required.' });
    }

    const newLead = await addLead({
      name,
      email,
      mobile,
      websiteType: websiteType || 'Custom Web Development',
      preferredContact: preferredContact || 'WhatsApp',
      businessDetails: businessDetails || ''
    });

    return res.status(201).json({ success: true, lead: newLead });
  } catch (err) {
    console.error('Lead submission error:', err);
    return res.status(500).json({ error: 'Failed to record lead.' });
  }
});

// ----------------------------------------------------
// Admin Authentication Routes
// ----------------------------------------------------

// Admin Login Form
app.get('/admin/login', async (req, res) => {
  if (req.session && req.session.isAdmin) {
    return res.redirect('/admin');
  }
  const siteSettings = await getSettings();
  res.render('admin/login', { siteSettings, error: null });
});

// Admin Login Process
app.post('/admin/login', async (req, res) => {
  const { password } = req.body;
  const siteSettings = await getSettings();

  const isValid = await verifyAdminPassword(password);
  if (isValid) {
    req.session.isAdmin = true;
    return res.redirect('/admin');
  } else {
    return res.render('admin/login', {
      siteSettings,
      error: 'Incorrect admin password. Default is admin123 or check your .env'
    });
  }
});

// Admin Logout
app.get('/admin/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/');
  });
});

// ----------------------------------------------------
// Admin Panel Protected Dashboard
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
      msg,
      mongoStatus,
      mongoConnected
    });
  } catch (err) {
    console.error('Error rendering admin dashboard:', err);
    res.status(500).send('Internal Server Error');
  }
});

// ----------------------------------------------------
// Admin CRUD Actions
// ----------------------------------------------------

// Update Lead Status
app.post('/admin/leads/status/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  await updateLeadStatus(id, status);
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

  const delArray = deliverables ? deliverables.split(',').map(s => s.trim()).filter(Boolean) : [];
  const techArray = techTags ? techTags.split(',').map(s => s.trim()).filter(Boolean) : [];

  await addService({
    title,
    subtitle,
    iconName: iconName || 'Globe',
    timeline: timeline || '3 - 6 Weeks',
    shortDesc,
    fullDesc: fullDesc || shortDesc,
    deliverables: delArray,
    features: ['24/7 dedicated support', 'Production-grade code', 'Milestone demo reviews'],
    techTags: techArray
  });

  res.redirect('/admin?msg=Service+added+successfully#services');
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

  const techArray = technologies ? technologies.split(',').map(s => s.trim()).filter(Boolean) : [];

  await addProject({
    title,
    client,
    category: category || 'web',
    categoryLabel: categoryLabel || 'Custom Web Dev',
    image: image || 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=80',
    description,
    results: results || 'High ROI & scalability achieved',
    technologies: techArray,
    liveUrl: liveUrl || '',
    playStoreUrl: playStoreUrl || ''
  });

  res.redirect('/admin?msg=Project+added+successfully#portfolio');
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

  const techArray = technologies ? technologies.split(',').map(s => s.trim()).filter(Boolean) : [];

  await addOurProject({
    title,
    tagline: tagline || '',
    badge: badge || 'In-House Product',
    category: category || 'tools',
    description,
    image: image || 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=80',
    technologies: techArray,
    status: status || 'Production Ready',
    demoUrl: demoUrl || '',
    highlights: highlights || ''
  });

  res.redirect('/admin?msg=In-House+Project+added+successfully#our-projects');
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
    name,
    role,
    company,
    avatar: avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    content,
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
    whatsappNumber,
    contactEmail,
    officeAddress,
    companyName,
    tagline
  });

  await updateStats([
    { label: 'Projects Delivered', value: stat0 || '150+', desc: 'Across 14+ global industries' },
    { label: 'Happy Clients', value: stat1 || '98%', desc: 'Long-term recurring partnerships' },
    { label: 'Years Experience', value: stat2 || '8+', desc: 'Proven digital engineering expertise' },
    { label: 'Team Members', value: stat3 || '25+', desc: 'Senior engineers, designers & AI leads' }
  ]);

  res.redirect('/admin?msg=Settings+updated+successfully#settings');
});

// Update Password
app.post('/admin/password', requireAdmin, async (req, res) => {
  const { newPassword } = req.body;
  if (newPassword && newPassword.trim()) {
    await updateAdminPassword(newPassword.trim());
    res.redirect('/admin?msg=Admin+password+updated+successfully#settings');
  } else {
    res.redirect('/admin?msg=Invalid+password#settings');
  }
});

// Factory Reset
app.post('/admin/reset', requireAdmin, async (req, res) => {
  await resetDefaults();
  res.redirect('/admin?msg=Website+reset+to+factory+defaults#settings');
});

// Start Server
app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`🚀 WebSolverCafe Node.js + MongoDB Ready Server!`);
  console.log(`🌐 Live Website:   http://localhost:${PORT}`);
  console.log(`🔒 Admin Panel:    http://localhost:${PORT}/admin`);
  console.log(`🔑 Admin Pass:     ${process.env.ADMIN_PASSWORD || 'admin123'}`);
  console.log(`🍃 MongoDB URI:    ${process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/websolvercafe'}`);
  console.log(`====================================================`);
});
