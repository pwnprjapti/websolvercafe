export interface ServiceItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  shortDesc: string;
  fullDesc: string;
  iconName: string;
  deliverables: string[];
  features: string[];
  techTags: string[];
  timeline: string;
}

export interface PortfolioItem {
  id: string;
  title: string;
  category: 'web' | 'mobile' | 'ai' | 'enterprise';
  categoryLabel: string;
  client: string;
  description: string;
  image: string;
  liveUrl?: string;
  playStoreUrl?: string;
  technologies: string[];
  results: string;
}

export interface LeadSubmission {
  name: string;
  email: string;
  mobile: string;
  websiteType: string;
  preferredContact: 'WhatsApp' | 'Phone Call' | 'Email';
  businessDetails: string;
}

export interface LeadRecord extends LeadSubmission {
  id: string;
  createdAt: string;
  status: 'new' | 'contacted' | 'archived';
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  company: string;
  avatar: string;
  content: string;
  rating: number;
}

export interface ProcessStep {
  step: string;
  title: string;
  desc: string;
  details: string[];
}

export interface AgencyStat {
  label: string;
  value: string;
  desc: string;
}

export interface SiteSettings {
  whatsappNumber: string;
  contactEmail: string;
  officeAddress: string;
  companyName: string;
  tagline: string;
}
