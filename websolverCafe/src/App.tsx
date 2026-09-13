import React, { useState, useEffect } from 'react';
import { DataProvider, useData } from './context/DataContext';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { StatsMarquee } from './components/StatsMarquee';
import { Services } from './components/Services';
import { Portfolio } from './components/Portfolio';
import { WhyUs } from './components/WhyUs';
import { Process } from './components/Process';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { AiAssistant } from './components/AiAssistant';
import { AdminLogin } from './components/admin/AdminLogin';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { MessageCircle, ArrowUp, Lock, ShieldCheck, LogOut, ExternalLink } from 'lucide-react';

function AppContent() {
  const { isAdmin, logout, siteSettings } = useData();
  const [viewMode, setViewMode] = useState<'site' | 'admin'>('site');
  const [selectedService, setSelectedService] = useState<string>('');
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Check URL hash for #admin
  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash === '#admin') {
        setViewMode('admin');
      }
    };
    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToContact = (serviceName?: string) => {
    if (serviceName) setSelectedService(serviceName);
    const element = document.getElementById('contact');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollToServices = (serviceId?: string) => {
    const element = document.getElementById('services');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openWhatsApp = () => {
    window.open(`https://wa.me/${siteSettings.whatsappNumber}?text=Hello%20WebSolverCafe,%20I%20want%20to%20start%20a%20new%20project.`, '_blank');
  };

  // If in Admin Mode:
  if (viewMode === 'admin') {
    if (!isAdmin) {
      return <AdminLogin onBackToSite={() => setViewMode('site')} />;
    }
    return <AdminDashboard onBackToSite={() => setViewMode('site')} />;
  }

  // Public Live Site
  return (
    <div className="relative min-h-screen bg-[#060F1A] text-slate-100 selection:bg-gold-500/30 selection:text-gold-300">
      
      {/* Sticky Admin Quick Control Bar when logged in */}
      {isAdmin && (
        <div className="bg-[#0B1F33] border-b border-gold-500/30 px-4 py-2 text-xs flex items-center justify-between sticky top-0 z-50 shadow-lg">
          <div className="flex items-center gap-2 text-gold-400 font-semibold">
            <ShieldCheck className="w-4 h-4" />
            <span>Admin Mode Active</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewMode('admin')}
              className="px-3 py-1 rounded-lg btn-gold text-[11px] font-bold cursor-pointer"
            >
              Open Admin Control Panel
            </button>
            <button
              onClick={() => logout()}
              className="p-1 rounded-lg text-slate-400 hover:text-red-400"
              title="Logout"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Sticky Top Navbar */}
      <Navbar 
        onStartProject={() => scrollToContact()}
        onSelectService={(serviceId) => scrollToServices(serviceId)}
      />

      <main>
        {/* 1. Hero Section with Instant Lead Form */}
        <Hero />

        {/* 2. Agency Key Metrics Bar */}
        <StatsMarquee />

        {/* 3. Core 5 Services Suite */}
        <Services 
          onStartService={(serviceTitle) => scrollToContact(serviceTitle)}
        />

        {/* 4. Filterable Featured Portfolio */}
        <Portfolio 
          onStartProject={(context) => scrollToContact(context)}
        />

        {/* 5. Why Choose Us & Client Endorsements */}
        <WhyUs 
          onStartProject={() => scrollToContact()}
        />

        {/* 6. 5-Step Milestone Roadmap */}
        <Process />

        {/* 7. Contact & Free Consultation Form */}
        <ContactSection 
          initialService={selectedService}
        />
      </main>

      {/* Global Enterprise Footer */}
      <Footer 
        onStartProject={() => scrollToContact()}
        onSelectService={(serviceId) => scrollToServices(serviceId)}
        onOpenAdmin={() => setViewMode('admin')}
      />

      {/* Floating WhatsApp Quick Action Button (Bottom Left) */}
      <div className="fixed bottom-6 left-6 z-40">
        <button
          onClick={openWhatsApp}
          className="p-3.5 rounded-full bg-whatsapp-600 hover:bg-whatsapp-500 text-white shadow-2xl shadow-black/80 hover:scale-105 active:scale-95 transition-all flex items-center justify-center cursor-pointer group"
          aria-label="Direct WhatsApp Chat"
        >
          <MessageCircle className="w-6 h-6 fill-white" />
          <span className="hidden md:block max-w-0 overflow-hidden whitespace-nowrap group-hover:max-w-xs transition-all duration-300 group-hover:ml-2 text-xs font-bold">
            Chat on WhatsApp
          </span>
        </button>
      </div>

      {/* Scroll to Top Trigger */}
      {showScrollTop && (
        <button
          onClick={scrollToTop}
          aria-label="Scroll to top"
          className="fixed bottom-24 right-7 z-40 p-2.5 rounded-full bg-[#0B1F33] border border-gold-500/20 text-slate-300 hover:text-white hover:border-gold-400 shadow-xl backdrop-blur-md transition-all cursor-pointer"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}

      {/* Signature Floating AI Assistant Widget (Bottom Right) */}
      <AiAssistant />

    </div>
  );
}

export function App() {
  return (
    <DataProvider>
      <AppContent />
    </DataProvider>
  );
}
