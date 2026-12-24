import React, { useState, useEffect } from 'react';
import { DataProvider, useData } from './context/DataContext';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { AboutSection } from './components/AboutSection';
import { Services } from './components/Services';
import { MarketplaceSection } from './components/MarketplaceSection';
import { MarketplacePage } from './components/MarketplacePage';
import { TestimonialsSection } from './components/TestimonialsSection';
import { Portfolio } from './components/Portfolio';
import { Process } from './components/Process';
import { WhyUs } from './components/WhyUs';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { AdminLogin } from './components/admin/AdminLogin';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { ShieldCheck, LogOut } from 'lucide-react';

function AppContent() {
  const { isAdmin, logout } = useData();
  const [viewMode, setViewMode] = useState<'site' | 'marketplace' | 'admin'>(() => {
    if (window.location.hash === '#admin') return 'admin';
    if (window.location.pathname === '/marketplace') return 'marketplace';
    return 'site';
  });
  const [selectedService, setSelectedService] = useState<string>('');

  const navigateTo = (mode: 'site' | 'marketplace' | 'admin', hash?: string) => {
    setViewMode(mode);
    if (mode === 'marketplace') {
      window.history.pushState({}, '', '/marketplace');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (mode === 'site') {
      window.history.pushState({}, '', hash ? `/${hash}` : '/');
      if (hash) {
        setTimeout(() => {
          document.getElementById(hash.replace('#', ''))?.scrollIntoView({ behavior: 'smooth' });
        }, 60);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  useEffect(() => {
    const syncRoute = () => {
      if (window.location.hash === '#admin') {
        setViewMode('admin');
      } else if (window.location.pathname === '/marketplace') {
        setViewMode('marketplace');
      } else {
        setViewMode('site');
      }
    };
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  useEffect(() => {
    if (viewMode !== 'site') return;

    const elements = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      elements.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [viewMode]);

  if (viewMode === 'admin') {
    if (!isAdmin) {
      return <AdminLogin onBackToSite={() => navigateTo('site')} />;
    }
    return <AdminDashboard onBackToSite={() => navigateTo('site')} />;
  }

  return (
    <div className="relative min-h-screen bg-white text-slate-900 selection:bg-blue-100 selection:text-blue-900">
      {isAdmin && (
        <div className="bg-slate-900 border-b border-blue-500/30 px-4 py-2 text-xs flex items-center justify-between sticky top-0 z-50 text-white">
          <div className="flex items-center gap-2 text-blue-400 font-semibold">
            <ShieldCheck className="w-4 h-4" />
            <span>Admin Mode Active</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewMode('admin')}
              className="px-3 py-1 rounded-lg bg-blue-600 text-white text-[11px] font-bold cursor-pointer"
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

      <Navbar
        onOpenMarketplace={() => navigateTo('marketplace')}
        onNavigateHome={(hash) => navigateTo('site', hash)}
      />

      {viewMode === 'marketplace' ? (
        <MarketplacePage
          onBackHome={() => navigateTo('site')}
          onSelectProduct={(productTitle) => {
            setSelectedService(productTitle);
            navigateTo('site', '#contact');
          }}
        />
      ) : (
        <main>
          <Hero onOpenMarketplace={() => navigateTo('marketplace')} />
          <Services onStartService={(title) => setSelectedService(title)} />
          <Portfolio />
          <MarketplaceSection onOpenMarketplace={() => navigateTo('marketplace')} />
          <TestimonialsSection />
          <AboutSection />
          <Process />
          <WhyUs />
          <ContactSection initialService={selectedService} />
        </main>
      )}

      <Footer
        onOpenAdmin={() => setViewMode('admin')}
        onOpenMarketplace={() => navigateTo('marketplace')}
      />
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
