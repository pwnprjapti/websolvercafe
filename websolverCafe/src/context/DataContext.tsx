import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { 
  ServiceItem, 
  PortfolioItem, 
  TestimonialItem, 
  AgencyStat, 
  SiteSettings, 
  LeadRecord, 
  LeadSubmission 
} from '../types';
import { 
  SERVICES_DATA as DEFAULT_SERVICES, 
  PORTFOLIO_PROJECTS as DEFAULT_PORTFOLIO, 
  TESTIMONIALS as DEFAULT_TESTIMONIALS, 
  AGENCY_STATS as DEFAULT_STATS 
} from '../data/agencyData';

const DEFAULT_SETTINGS: SiteSettings = {
  whatsappNumber: import.meta.env.VITE_WHATSAPP_NUMBER || '919999999999',
  contactEmail: import.meta.env.VITE_CONTACT_EMAIL || 'contact@websolvercafe.com',
  officeAddress: import.meta.env.VITE_OFFICE_ADDRESS || 'Behind Makroniya Railway Station, Sagar, Madhya Pradesh, India - 470004',
  companyName: import.meta.env.VITE_COMPANY_NAME || 'WebSolverCafe',
  tagline: import.meta.env.VITE_COMPANY_TAGLINE || 'Premium Digital Development Agency'
};

const DEFAULT_LEADS: LeadRecord[] = [
  {
    id: 'lead-1',
    name: 'Tariq Al-Mansoor',
    email: 'tariq@elitemotors.ae',
    mobile: '+971 50 123 4567',
    websiteType: 'Custom Web Development',
    preferredContact: 'WhatsApp',
    businessDetails: 'Need luxury supercar showroom and booking portal with real-time fleet availability and VIP WhatsApp concierge.',
    createdAt: '2026-09-08 14:30',
    status: 'contacted'
  },
  {
    id: 'lead-2',
    name: 'Sarah Jenkins',
    email: 'sarah.j@finpulse.io',
    mobile: '+1 (415) 890-1234',
    websiteType: 'AI Agents & Automation',
    preferredContact: 'Email',
    businessDetails: 'Looking to build an autonomous AI support agent that handles customer onboarding and credit score lookups.',
    createdAt: '2026-09-08 18:15',
    status: 'new'
  }
];

interface DataContextType {
  services: ServiceItem[];
  portfolio: PortfolioItem[];
  testimonials: TestimonialItem[];
  stats: AgencyStat[];
  siteSettings: SiteSettings;
  leads: LeadRecord[];
  isAdmin: boolean;
  
  // Auth
  login: (password: string) => boolean;
  logout: () => void;
  updateAdminPassword: (newPass: string) => void;
  
  // Services CRUD
  addService: (service: Omit<ServiceItem, 'id'>) => void;
  updateService: (service: ServiceItem) => void;
  deleteService: (id: string) => void;
  
  // Portfolio CRUD
  addProject: (project: Omit<PortfolioItem, 'id'>) => void;
  updateProject: (project: PortfolioItem) => void;
  deleteProject: (id: string) => void;
  
  // Testimonials CRUD
  addTestimonial: (t: Omit<TestimonialItem, 'id'>) => void;
  updateTestimonial: (t: TestimonialItem) => void;
  deleteTestimonial: (id: string) => void;
  
  // Stats & Settings
  updateStats: (newStats: AgencyStat[]) => void;
  updateSettings: (newSettings: Partial<SiteSettings>) => void;
  
  // Leads
  addLead: (lead: LeadSubmission) => void;
  updateLeadStatus: (id: string, status: 'new' | 'contacted' | 'archived') => void;
  deleteLead: (id: string) => void;
  
  // Reset
  resetDefaults: () => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Load from localStorage or defaults
  const [services, setServices] = useState<ServiceItem[]>(() => {
    const saved = localStorage.getItem('wsc_services');
    return saved ? JSON.parse(saved) : DEFAULT_SERVICES;
  });

  const [portfolio, setPortfolio] = useState<PortfolioItem[]>(() => {
    const saved = localStorage.getItem('wsc_portfolio');
    return saved ? JSON.parse(saved) : DEFAULT_PORTFOLIO;
  });

  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(() => {
    const saved = localStorage.getItem('wsc_testimonials');
    return saved ? JSON.parse(saved) : DEFAULT_TESTIMONIALS;
  });

  const [stats, setStats] = useState<AgencyStat[]>(() => {
    const saved = localStorage.getItem('wsc_stats');
    return saved ? JSON.parse(saved) : DEFAULT_STATS;
  });

  const [siteSettings, setSiteSettings] = useState<SiteSettings>(() => {
    const saved = localStorage.getItem('wsc_settings');
    return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
  });

  const [leads, setLeads] = useState<LeadRecord[]>(() => {
    const saved = localStorage.getItem('wsc_leads');
    return saved ? JSON.parse(saved) : DEFAULT_LEADS;
  });

  const [adminPassword, setAdminPassword] = useState<string>(() => {
    return localStorage.getItem('wsc_admin_password') || import.meta.env.VITE_ADMIN_PASSWORD || 'change-this-admin-password';
  });

  const [isAdmin, setIsAdmin] = useState<boolean>(() => {
    return sessionStorage.getItem('wsc_is_admin') === 'true';
  });

  // Sync state to localStorage
  useEffect(() => {
    localStorage.setItem('wsc_services', JSON.stringify(services));
  }, [services]);

  useEffect(() => {
    localStorage.setItem('wsc_portfolio', JSON.stringify(portfolio));
  }, [portfolio]);

  useEffect(() => {
    localStorage.setItem('wsc_testimonials', JSON.stringify(testimonials));
  }, [testimonials]);

  useEffect(() => {
    localStorage.setItem('wsc_stats', JSON.stringify(stats));
  }, [stats]);

  useEffect(() => {
    localStorage.setItem('wsc_settings', JSON.stringify(siteSettings));
  }, [siteSettings]);

  useEffect(() => {
    localStorage.setItem('wsc_leads', JSON.stringify(leads));
  }, [leads]);

  useEffect(() => {
    localStorage.setItem('wsc_admin_password', adminPassword);
  }, [adminPassword]);

  useEffect(() => {
    sessionStorage.setItem('wsc_is_admin', isAdmin ? 'true' : 'false');
  }, [isAdmin]);

  // Auth functions
  const login = (password: string) => {
    if (password === adminPassword) {
      setIsAdmin(true);
      return true;
    }
    return false;
  };

  const logout = () => {
    setIsAdmin(false);
  };

  const updateAdminPassword = (newPass: string) => {
    setAdminPassword(newPass);
  };

  // Services CRUD
  const addService = (newService: Omit<ServiceItem, 'id'>) => {
    const service: ServiceItem = {
      ...newService,
      id: 'srv-' + Date.now()
    };
    setServices(prev => [service, ...prev]);
  };

  const updateService = (updated: ServiceItem) => {
    setServices(prev => prev.map(s => s.id === updated.id ? updated : s));
  };

  const deleteService = (id: string) => {
    setServices(prev => prev.filter(s => s.id !== id));
  };

  // Portfolio CRUD
  const addProject = (newProject: Omit<PortfolioItem, 'id'>) => {
    const project: PortfolioItem = {
      ...newProject,
      id: 'proj-' + Date.now()
    };
    setPortfolio(prev => [project, ...prev]);
  };

  const updateProject = (updated: PortfolioItem) => {
    setPortfolio(prev => prev.map(p => p.id === updated.id ? updated : p));
  };

  const deleteProject = (id: string) => {
    setPortfolio(prev => prev.filter(p => p.id !== id));
  };

  // Testimonials CRUD
  const addTestimonial = (newT: Omit<TestimonialItem, 'id'>) => {
    const item: TestimonialItem = {
      ...newT,
      id: 'test-' + Date.now()
    };
    setTestimonials(prev => [item, ...prev]);
  };

  const updateTestimonial = (updated: TestimonialItem) => {
    setTestimonials(prev => prev.map(t => t.id === updated.id ? updated : t));
  };

  const deleteTestimonial = (id: string) => {
    setTestimonials(prev => prev.filter(t => t.id !== id));
  };

  // Stats & Settings
  const updateStats = (newStats: AgencyStat[]) => {
    setStats(newStats);
  };

  const updateSettings = (partial: Partial<SiteSettings>) => {
    setSiteSettings(prev => ({ ...prev, ...partial }));
  };

  // Leads
  const addLead = (lead: LeadSubmission) => {
    const newRecord: LeadRecord = {
      ...lead,
      id: 'lead-' + Date.now(),
      createdAt: new Date().toLocaleString(),
      status: 'new'
    };
    setLeads(prev => [newRecord, ...prev]);
  };

  const updateLeadStatus = (id: string, status: 'new' | 'contacted' | 'archived') => {
    setLeads(prev => prev.map(l => l.id === id ? { ...l, status } : l));
  };

  const deleteLead = (id: string) => {
    setLeads(prev => prev.filter(l => l.id !== id));
  };

  // Reset to factory defaults
  const resetDefaults = () => {
    setServices(DEFAULT_SERVICES);
    setPortfolio(DEFAULT_PORTFOLIO);
    setTestimonials(DEFAULT_TESTIMONIALS);
    setStats(DEFAULT_STATS);
    setSiteSettings(DEFAULT_SETTINGS);
    setLeads(DEFAULT_LEADS);
    setAdminPassword('admin123');
    localStorage.clear();
  };

  return (
    <DataContext.Provider value={{
      services,
      portfolio,
      testimonials,
      stats,
      siteSettings,
      leads,
      isAdmin,
      login,
      logout,
      updateAdminPassword,
      addService,
      updateService,
      deleteService,
      addProject,
      updateProject,
      deleteProject,
      addTestimonial,
      updateTestimonial,
      deleteTestimonial,
      updateStats,
      updateSettings,
      addLead,
      updateLeadStatus,
      deleteLead,
      resetDefaults
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
