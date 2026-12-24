import { MarketplaceItem } from '../types';

export const MARKETPLACE_ITEMS: MarketplaceItem[] = [
  {
    id: 'mkt-1',
    title: 'Telegram Bot Payment & Auto-Delivery Script',
    category: 'bot',
    categoryLabel: 'Bot & AI',
    price: '₹1,499',
    originalPrice: '₹2,499',
    version: 'v2.1',
    license: 'Commercial License',
    shortDesc:
      'Production-ready Python Telegram bot with automated UPI/gateway verification, instant file/license delivery, and admin broadcast panel.',
    features: [
      'Instant digital product & license key delivery',
      'Built-in admin dashboard & user analytics',
      'Anti-spam rate limiting & webhook support',
    ],
    techTags: ['Python', 'Telegram Bot API', 'SQLite / MySQL'],
    buyUrl: '',
    demoUrl: '',
    featured: true,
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
    shortDesc:
      'Full-stack Next.js + Node.js AI chatbot platform that ingests PDFs, docs, and URLs to answer customer queries 24/7.',
    features: [
      'PDF, DOCX & website URL ingestion pipeline',
      'Embeddable chat widget for any website',
      'OpenAI & Gemini API switchable backend',
    ],
    techTags: ['Next.js', 'TypeScript', 'Node.js', 'OpenAI / Gemini'],
    buyUrl: '',
    demoUrl: '',
    featured: true,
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
    shortDesc:
      'Lightweight Node.js automation script that captures website/form leads, sends instant WhatsApp alerts, and syncs to Google Sheets or CRM.',
    features: [
      'Zero-code webhook receiver for any form',
      'Instant WhatsApp & Telegram lead alerts',
      'Auto-syncs leads to Google Sheets & MongoDB',
    ],
    techTags: ['Node.js', 'Express', 'Webhooks', 'REST API'],
    buyUrl: '',
    demoUrl: '',
    featured: false,
  },
];
