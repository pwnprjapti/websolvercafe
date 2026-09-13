import { ServiceItem, PortfolioItem, TestimonialItem, ProcessStep } from '../types';

export const AGENCY_STATS = [
  { label: 'Projects Delivered', value: '150+', desc: 'Across 14+ global industries' },
  { label: 'Happy Clients', value: '98%', desc: 'Long-term recurring partnerships' },
  { label: 'Years Experience', value: '8+', desc: 'Proven digital engineering expertise' },
  { label: 'Team Members', value: '25+', desc: 'Senior engineers, designers & AI leads' },
];

export const TRUST_BADGES = [
  {
    title: 'Lightning Fast Delivery',
    desc: 'We deliver projects on time without compromising quality or performance.',
    iconName: 'Zap'
  },
  {
    title: 'Dedicated Team',
    desc: 'Experienced senior developers and designers committed to your project success.',
    iconName: 'Users'
  },
  {
    title: 'Scalable Architecture',
    desc: 'Built to grow with your business smoothly, from early startup to enterprise.',
    iconName: 'Layers'
  },
  {
    title: '100% Client Satisfaction',
    desc: 'We build lasting partnerships through transparency, milestone demos, and reliability.',
    iconName: 'ShieldCheck'
  }
];

export const SERVICES_DATA: ServiceItem[] = [
  {
    id: 'wordpress-websites',
    slug: 'wordpress-websites',
    title: 'WordPress Websites',
    subtitle: 'Stunning, scalable websites that convert visitors into customers',
    shortDesc: 'Custom WordPress solutions with bespoke themes, powerful plugins, and top-tier speed optimization.',
    fullDesc: 'We build high-converting, lightning-fast WordPress websites tailored specifically for your brand. From custom theme coding to advanced WooCommerce stores and API integrations, our builds are clean, secure, and easy for your team to manage.',
    iconName: 'Globe',
    deliverables: [
      'Custom Theme & Plugin Development',
      'High-Performance WooCommerce Storefronts',
      'Advanced On-Page SEO & Speed Optimization',
      'Enterprise Security Hardening & Automated Backups',
      'Easy-to-Manage Block Editor / Custom Fields'
    ],
    features: [
      'Sub-second page load speeds',
      'Mobile-first responsive design',
      'Payment gateways (Stripe, Razorpay, PayPal)',
      'Multi-language & currency support'
    ],
    techTags: ['WordPress', 'PHP', 'WooCommerce', 'MySQL', 'Tailwind', 'JavaScript'],
    timeline: '2 - 4 Weeks'
  },
  {
    id: 'android-app-development',
    slug: 'android-app-development',
    title: 'Android App Development',
    subtitle: 'High-performance Android apps that users love to use every day',
    shortDesc: 'Native Android applications built with modern frameworks for smooth 60fps performance and global scale.',
    fullDesc: 'Reach the massive worldwide Android user base with a polished, fluid, and robust mobile app. We develop native Kotlin applications following Google’s Material Design 3 guidelines, with full Play Store submission management and ongoing support.',
    iconName: 'Smartphone',
    deliverables: [
      'Native Android Development (Kotlin & Jetpack Compose)',
      'Material Design 3 Interactive UI/UX',
      'Play Store Preparation, Review & Deployment',
      'Secure In-App Payments & Subscriptions',
      'Firebase Push Notifications & Realtime Sync'
    ],
    features: [
      'Smooth 60fps animations',
      'Offline-first data caching',
      'Biometric authentication & encrypted storage',
      'Full tablet & foldable device optimization'
    ],
    techTags: ['Kotlin', 'Jetpack Compose', 'Android SDK', 'Firebase', 'Retrofit', 'Coroutines'],
    timeline: '4 - 8 Weeks'
  },
  {
    id: 'ios-app-development',
    slug: 'ios-app-development',
    title: 'iOS App Development',
    subtitle: 'Premium iOS experiences crafted with Apple design precision',
    shortDesc: 'Native iOS applications built with Swift and SwiftUI that delight users across iPhone and iPad.',
    fullDesc: 'We build premium iOS applications that meet Apple’s highest quality and security standards. Leveraging Swift and SwiftUI, our apps deliver unmatched fluidity, seamless Apple ecosystem integration, and high conversion for Apple’s premium audience.',
    iconName: 'Apple',
    deliverables: [
      'Native iOS Architecture with Swift & SwiftUI',
      'Apple Human Interface Guidelines (HIG) Design',
      'App Store Review Support & Guaranteed Approval',
      'Apple Pay, StoreKit 2 & In-App Purchases',
      'CoreData & CloudKit Synchronization'
    ],
    features: [
      'Flawless iOS animations & haptics',
      'Widgets & Live Activities integration',
      'Strict Apple privacy compliance',
      'Apple Watch & iPad companion adaptation'
    ],
    techTags: ['Swift', 'SwiftUI', 'Combine', 'Xcode', 'TestFlight', 'StoreKit'],
    timeline: '4 - 8 Weeks'
  },
  {
    id: 'custom-web-development',
    slug: 'custom-web-development',
    title: 'Custom Web Development',
    subtitle: 'Enterprise-grade web applications built to scale with your business',
    shortDesc: 'Full-stack web applications, SaaS platforms, and custom client portals engineered with modern frameworks.',
    fullDesc: 'When off-the-shelf templates cannot meet your business needs, we engineer bespoke full-stack web applications. Built on modern Next.js and robust microservices, our web platforms deliver blazingly fast edge performance, bank-grade security, and unlimited scalability.',
    iconName: 'Code2',
    deliverables: [
      'Next.js 15 & React Server Components Architecture',
      'Custom SaaS Dashboards & Multi-Tenant Portals',
      'High-Concurrency REST & GraphQL APIs',
      'Real-Time WebSockets & Live Data Streaming',
      'Dockerized Deployment & Cloud Infrastructure'
    ],
    features: [
      'Role-based access control (RBAC)',
      'Sub-1.2s First Contentful Paint',
      'Automated CI/CD deployment pipelines',
      'Zero single point of failure guarantee'
    ],
    techTags: ['Next.js', 'React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Docker', 'AWS'],
    timeline: '4 - 10 Weeks'
  },
  {
    id: 'ai-agents-automation',
    slug: 'ai-agents-automation',
    title: 'AI Agents & Automation',
    subtitle: 'Intelligent automation solutions powered by modern AI and machine learning',
    shortDesc: 'Custom AI chatbots, multi-agent workflows, and RAG pipelines that work around the clock to cut costs.',
    fullDesc: 'Empower your company with intelligent AI systems that automate complex, repetitive tasks. From autonomous customer support agents that resolve tickets to custom RAG systems searching your proprietary corporate documentation, we deploy practical AI that increases profits.',
    iconName: 'Bot',
    deliverables: [
      'Custom Autonomous AI Agents & Multi-Agent Chains',
      'Retrieval-Augmented Generation (RAG) for Private Docs',
      'OpenAI GPT-4, Claude & Gemini API Integrations',
      'Automated CRM & Customer Support Chatbots',
      'Zapier / Make / Webhook Business Workflows'
    ],
    features: [
      '24/7 autonomous lead handling',
      'Zero hallucination verification guardrails',
      'Seamless integration with your CRM & databases',
      'Massive reduction in operational processing hours'
    ],
    techTags: ['Python', 'OpenAI GPT-4', 'LangChain', 'FastAPI', 'Vector DBs', 'LlamaIndex'],
    timeline: '3 - 6 Weeks'
  }
];

export const PORTFOLIO_PROJECTS: PortfolioItem[] = [
  {
    id: 'elite-motors-dubai',
    title: 'Elite Motors Dubai',
    category: 'web',
    categoryLabel: 'Custom Web Dev',
    client: 'Elite Motors Luxury Fleet',
    description: 'High-end luxury supercar showroom and booking portal with real-time fleet availability, VIP concierge WhatsApp integration, and automated test-drive scheduling.',
    image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1000&q=80',
    liveUrl: 'https://example.com/elite-motors',
    technologies: ['Next.js', 'Tailwind CSS', 'PostgreSQL', 'WhatsApp API'],
    results: '+180% Qualified VIP Inquiries in first 60 days'
  },
  {
    id: 'ai-customer-agent',
    title: 'AI Customer Intelligence Agent',
    category: 'ai',
    categoryLabel: 'AI & Automation',
    client: 'FinPulse Global Services',
    description: 'Autonomous multi-lingual conversational AI agent that handles client onboarding, FAQs, and instant credit score calculations with human-level accuracy.',
    image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1000&q=80',
    liveUrl: 'https://example.com/ai-agent',
    technologies: ['Python', 'OpenAI GPT-4', 'LangChain', 'FastAPI', 'Pinecone'],
    results: '74% reduction in first-response wait time'
  },
  {
    id: 'artisan-craft-marketplace',
    title: 'Artisan Craft Global Marketplace',
    category: 'web',
    categoryLabel: 'WordPress & E-Commerce',
    client: 'Handcrafted Heritage LLC',
    description: 'Bespoke WooCommerce marketplace supporting 250+ independent artisan vendors, international multi-currency checkout, and automated shipping label generation.',
    image: 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?auto=format&fit=crop&w=1000&q=80',
    liveUrl: 'https://example.com/artisan-store',
    technologies: ['WordPress', 'WooCommerce', 'PHP', 'Stripe', 'Redis'],
    results: '$1.8M GMV processed in year one'
  },
  {
    id: 'medtech-clinical-assistant',
    title: 'MedTech Clinical Assistant App',
    category: 'mobile',
    categoryLabel: 'Android & iOS App',
    client: 'HealthSync Medical Group',
    description: 'HIPAA-compliant native mobile application for healthcare practitioners featuring instant voice transcription, clinical notes structuring, and patient record access.',
    image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1000&q=80',
    playStoreUrl: 'https://play.google.com',
    liveUrl: 'https://example.com/healthsync',
    technologies: ['Kotlin', 'Swift', 'Firebase', 'WebRTC', 'AWS'],
    results: 'Saved 3.2 hours per doctor per daily shift'
  },
  {
    id: 'fintrack-business-dashboard',
    title: 'FinTrack Enterprise Dashboard',
    category: 'enterprise',
    categoryLabel: 'Enterprise Web App',
    client: 'Vanguard Capital Partners',
    description: 'Comprehensive financial operations dashboard providing real-time cash flow analytics, multi-entity reconciliation, and automated invoicing pipelines.',
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=80',
    liveUrl: 'https://example.com/fintrack',
    technologies: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Docker'],
    results: 'Zero downtime across 1.4M daily transactions'
  },
  {
    id: 'fitpulse-mobile-platform',
    title: 'FitPulse Fitness & Workout Tracker',
    category: 'mobile',
    categoryLabel: 'Android & iOS',
    client: 'FitPulse Studios',
    description: 'High-engagement mobile fitness application with AI personal trainer coaching, interactive video workouts, and wearable smartwatch synchronization.',
    image: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=1000&q=80',
    playStoreUrl: 'https://play.google.com',
    technologies: ['Jetpack Compose', 'SwiftUI', 'HealthKit', 'Stripe'],
    results: '4.8 Star rating with 50,000+ active users'
  }
];

export const WHY_CHOOSE_US = [
  {
    title: 'Innovation First',
    desc: 'We stay ahead of fast-evolving technology trends to deliver cutting-edge web, mobile, and AI solutions.',
    iconName: 'Sparkles'
  },
  {
    title: 'Quality Craftsmanship',
    desc: 'Every project is crafted with extreme attention to detail, robust clean code, and zero technical debt.',
    iconName: 'Award'
  },
  {
    title: 'Transparent Partnerships',
    desc: 'We build lasting client partnerships through honesty, weekly video demos, and reliable milestone delivery.',
    iconName: 'ShieldCheck'
  },
  {
    title: 'Measurable Business Growth',
    desc: 'We focus on digital solutions that directly boost conversions, streamline workflows, and drive commercial ROI.',
    iconName: 'TrendingUp'
  }
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    step: '01',
    title: 'Discovery & Consultation',
    desc: 'We understand your business model, goals, target audience, and feature requirements to build a clear project scope.',
    details: ['Strategic roadmap', 'Tech stack selection', 'Timeline & milestone SLA']
  },
  {
    step: '02',
    title: 'UX/UI Design & Prototyping',
    desc: 'Our design team crafts intuitive, modern, pixel-perfect user interfaces aligned with your brand identity.',
    details: ['Interactive Figma mockups', 'User journey mapping', 'Design system definition']
  },
  {
    step: '03',
    title: 'Agile Development Sprints',
    desc: 'Senior developers build your product with clean, scalable code in rapid 2-week transparent agile sprints.',
    details: ['Bi-weekly staging builds', 'Commit transparency', 'Regular progress updates']
  },
  {
    step: '04',
    title: 'QA & Rigorous Testing',
    desc: 'Every endpoint, screen, and feature is tested across multiple devices and browsers for flawless performance.',
    details: ['Cross-device testing', 'Security & speed audits', 'Zero-bug launch signoff']
  },
  {
    step: '05',
    title: 'Launch & Ongoing Support',
    desc: 'We manage full deployment to your server, domain, or App Store, and provide continuous SLA maintenance.',
    details: ['Zero-downtime cutover', 'App Store / Play Store launch', 'Post-launch warranty']
  }
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: '1',
    name: 'Tariq Al-Mansoor',
    role: 'Managing Director',
    company: 'Elite Motors Dubai',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    content: 'WebSolverCafe transformed our digital presence completely. The custom showroom website and WhatsApp booking flow brought us high-ticket international clients within the first week of launch.',
    rating: 5
  },
  {
    id: '2',
    name: 'Sarah Jenkins',
    role: 'Co-Founder & COO',
    company: 'FinPulse Services',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    content: 'Their team built our AI customer agent and modern client portal with incredible speed and technical rigor. They feel like technical co-founders rather than just another agency.',
    rating: 5
  },
  {
    id: '3',
    name: 'Vikram Mehta',
    role: 'Founder',
    company: 'Handcrafted Heritage',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
    content: 'Our custom WooCommerce marketplace handles hundreds of vendors and thousands of orders effortlessly. WebSolverCafe’s post-launch support and dedication are truly world-class.',
    rating: 5
  }
];

export const AI_KNOWLEDGE_BASE = [
  {
    trigger: ['service', 'services', 'what do you do', 'offer'],
    response: 'We specialize in 5 core digital engineering services: 1) Custom Web Development (Next.js & full-stack apps), 2) Android App Development (Native Kotlin & Play Store), 3) iOS App Development (Swift & SwiftUI), 4) AI Agents & Automation (Custom GPT-4 & RAG workflows), and 5) WordPress Websites & WooCommerce stores. Which service would you like to explore?'
  },
  {
    trigger: ['cost', 'price', 'pricing', 'how much', 'budget', 'rate'],
    response: 'Our pricing is project-based and structured in transparent milestones with zero surprise fees. Typical projects range from $1,500 for focused WordPress builds to $5,000 - $15,000+ for custom mobile apps, SaaS platforms, or enterprise AI agents. You can get an instant estimate by filling the form in our Hero section or chatting with us on WhatsApp!'
  },
  {
    trigger: ['time', 'timeline', 'how long', 'duration', 'weeks'],
    response: 'Most projects are delivered in 2 to 8 weeks depending on scope. WordPress sites take 2-4 weeks, native mobile apps take 4-8 weeks, and custom web or AI agent solutions typically take 3-6 weeks. We follow strict bi-weekly agile sprints with live demo links every Friday!'
  },
  {
    trigger: ['ai', 'agent', 'automation', 'bot', 'gpt'],
    response: 'Our AI engineering team builds autonomous agents, custom RAG systems for private company documents, customer support bots, and automated workflows using OpenAI GPT-4, Claude, LangChain, and Python. They operate 24/7 to reduce overhead and boost revenue!'
  },
  {
    trigger: ['mobile', 'app', 'android', 'ios', 'phone'],
    response: 'We build native Android apps (Kotlin, Jetpack Compose) and native iOS apps (Swift, SwiftUI), with full Google Play Store and Apple App Store submission management, in-app payments, and push notifications.'
  },
  {
    trigger: ['contact', 'whatsapp', 'call', 'talk', 'hire', 'start'],
    response: 'You can start immediately! Tap the "WhatsApp Us" button to chat with our technical lead directly, or submit your project details in the form above and we will reach out within a few hours.'
  }
];
