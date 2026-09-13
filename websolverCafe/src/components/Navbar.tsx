import React, { useState, useEffect } from 'react';
import { 
  Coffee, 
  Menu, 
  X, 
  ChevronDown, 
  ArrowRight, 
  MessageCircle,
  Globe,
  Smartphone,
  Apple,
  Code2,
  Bot
} from 'lucide-react';
import { useData } from '../context/DataContext';

interface NavbarProps {
  onStartProject: () => void;
  onSelectService: (serviceId: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onStartProject, onSelectService }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [servicesDropdownOpen, setServicesDropdownOpen] = useState(false);
  const { services, siteSettings } = useData();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const getServiceIcon = (iconName: string) => {
    switch (iconName) {
      case 'Globe': return <Globe className="w-4 h-4 text-gold-400" />;
      case 'Smartphone': return <Smartphone className="w-4 h-4 text-emerald-400" />;
      case 'Apple': return <Apple className="w-4 h-4 text-slate-200" />;
      case 'Code2': return <Code2 className="w-4 h-4 text-blue-400" />;
      case 'Bot': return <Bot className="w-4 h-4 text-purple-400" />;
      default: return <Code2 className="w-4 h-4 text-gold-400" />;
    }
  };

  const openWhatsApp = () => {
    window.open(`https://wa.me/${siteSettings.whatsappNumber}?text=Hello%20WebSolverCafe,%20I%20want%20to%20discuss%20a%20new%20digital%20project.`, '_blank');
  };

  return (
    <header 
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled 
          ? 'bg-[#060F1A]/95 backdrop-blur-xl border-b border-gold-500/15 shadow-xl shadow-navy-950/40 py-3.5' 
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          
          {/* Brand Logo */}
          <a href="#" className="flex items-center gap-3 group">
            <div className="relative w-10 h-10 rounded-xl bg-gradient-to-tr from-gold-600 via-gold-400 to-amber-300 p-[1.5px] shadow-lg shadow-gold-500/20 transition-transform duration-300 group-hover:scale-105">
              <div className="w-full h-full bg-[#060F1A] rounded-[10px] flex items-center justify-center">
                <Coffee className="w-5 h-5 text-gold-400 group-hover:text-gold-300 transition-colors" />
              </div>
            </div>
            
            <div className="flex flex-col">
              <span className="text-xl font-black tracking-tight text-white font-heading flex items-center gap-1">
                WebSolver<span className="text-gold-400">Cafe</span>
              </span>
              <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">
                {siteSettings.tagline || 'Digital Development Agency'}
              </span>
            </div>
          </a>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 bg-[#0B1F33]/80 px-4 py-1.5 rounded-full border border-gold-500/20 backdrop-blur-md">
            <a 
              href="#" 
              className="px-3.5 py-1.5 text-xs font-semibold text-slate-200 hover:text-gold-400 hover:bg-gold-500/10 rounded-full transition-colors"
            >
              Home
            </a>

            {/* Services Dropdown */}
            <div 
              className="relative"
              onMouseEnter={() => setServicesDropdownOpen(true)}
              onMouseLeave={() => setServicesDropdownOpen(false)}
            >
              <a
                href="#services"
                className="px-3.5 py-1.5 text-xs font-semibold text-slate-200 hover:text-gold-400 hover:bg-gold-500/10 rounded-full transition-colors flex items-center gap-1"
              >
                <span>Services</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${servicesDropdownOpen ? 'rotate-180 text-gold-400' : ''}`} />
              </a>

              {servicesDropdownOpen && (
                <div className="absolute top-full left-0 mt-2 w-72 rounded-2xl bg-[#0B1F33] border border-gold-500/30 p-2 shadow-2xl shadow-black/80 animate-in fade-in slide-in-from-top-2 duration-150 backdrop-blur-2xl">
                  {services.map((service) => (
                    <button
                      key={service.id}
                      onClick={() => {
                        onSelectService(service.id);
                        setServicesDropdownOpen(false);
                      }}
                      className="w-full text-left p-2.5 rounded-xl hover:bg-white/5 transition-colors flex items-center gap-3 cursor-pointer group"
                    >
                      <div className="p-2 rounded-lg bg-[#060F1A] border border-white/10 group-hover:border-gold-500/40 transition-colors">
                        {getServiceIcon(service.iconName)}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white group-hover:text-gold-400 transition-colors">
                          {service.title}
                        </div>
                        <div className="text-[10px] text-slate-400 line-clamp-1">
                          {service.subtitle}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <a 
              href="#portfolio" 
              className="px-3.5 py-1.5 text-xs font-semibold text-slate-200 hover:text-gold-400 hover:bg-gold-500/10 rounded-full transition-colors"
            >
              Portfolio
            </a>

            <a 
              href="#why-us" 
              className="px-3.5 py-1.5 text-xs font-semibold text-slate-200 hover:text-gold-400 hover:bg-gold-500/10 rounded-full transition-colors"
            >
              Why Us
            </a>

            <a 
              href="#process" 
              className="px-3.5 py-1.5 text-xs font-semibold text-slate-200 hover:text-gold-400 hover:bg-gold-500/10 rounded-full transition-colors"
            >
              Process
            </a>

            <a 
              href="#contact" 
              className="px-3.5 py-1.5 text-xs font-semibold text-slate-200 hover:text-gold-400 hover:bg-gold-500/10 rounded-full transition-colors"
            >
              Contact
            </a>
          </nav>

          {/* Right Action CTAs */}
          <div className="hidden md:flex items-center gap-3">
            {/* Direct WhatsApp Button */}
            <button
              onClick={openWhatsApp}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-whatsapp-600 hover:bg-whatsapp-500 shadow-lg shadow-whatsapp-500/20 flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 fill-white text-whatsapp-600" />
              <span>WhatsApp Us</span>
            </button>

            {/* Start Your Project CTA */}
            <button
              onClick={onStartProject}
              className="btn-gold px-5 py-2 rounded-xl text-xs font-bold tracking-wide flex items-center gap-1.5 cursor-pointer"
            >
              <span>Start Your Project</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Mobile Hamburger Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl bg-[#0B1F33] border border-gold-500/20 text-slate-300 hover:text-white lg:hidden"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>

        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#060F1A]/98 border-b border-gold-500/20 backdrop-blur-2xl px-6 py-6 space-y-4">
          <div className="flex flex-col space-y-1">
            <a 
              href="#" 
              onClick={() => setMobileMenuOpen(false)}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-200 hover:bg-white/5"
            >
              Home
            </a>
            
            <div className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-gold-400">
              Services
            </div>
            {services.map((service) => (
              <button
                key={service.id}
                onClick={() => {
                  onSelectService(service.id);
                  setMobileMenuOpen(false);
                }}
                className="text-left px-6 py-2 rounded-lg text-xs text-slate-300 hover:text-gold-400 flex items-center gap-2"
              >
                <span>•</span>
                <span>{service.title}</span>
              </button>
            ))}

            <a 
              href="#portfolio" 
              onClick={() => setMobileMenuOpen(false)}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-200 hover:bg-white/5"
            >
              Portfolio
            </a>

            <a 
              href="#why-us" 
              onClick={() => setMobileMenuOpen(false)}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-200 hover:bg-white/5"
            >
              Why Us
            </a>

            <a 
              href="#process" 
              onClick={() => setMobileMenuOpen(false)}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-200 hover:bg-white/5"
            >
              Process
            </a>

            <a 
              href="#contact" 
              onClick={() => setMobileMenuOpen(false)}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-200 hover:bg-white/5"
            >
              Contact
            </a>
          </div>

          <div className="pt-4 border-t border-white/10 space-y-3">
            <button
              onClick={openWhatsApp}
              className="w-full py-3 rounded-xl text-xs font-bold text-white bg-whatsapp-600 hover:bg-whatsapp-500 shadow-md flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4 fill-white text-whatsapp-600" />
              <span>WhatsApp Us Directly</span>
            </button>

            <button
              onClick={() => {
                onStartProject();
                setMobileMenuOpen(false);
              }}
              className="btn-gold w-full py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2"
            >
              <span>Start Your Project</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
