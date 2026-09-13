import React from 'react';
import { Coffee, MessageCircle, ShieldCheck, ArrowRight, Lock } from 'lucide-react';
import { useData } from '../context/DataContext';

interface FooterProps {
  onStartProject: () => void;
  onSelectService: (serviceId: string) => void;
  onOpenAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onStartProject, onSelectService, onOpenAdmin }) => {
  const { services, siteSettings } = useData();

  const openWhatsApp = () => {
    window.open(`https://wa.me/${siteSettings.whatsappNumber}?text=Hello%20WebSolverCafe,%20I%20have%20an%20inquiry.`, '_blank');
  };

  return (
    <footer className="bg-[#040B13] border-t border-gold-500/15 pt-16 pb-12 relative overflow-hidden text-slate-400">
      {/* Ambient background glow */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[800px] h-[250px] bg-gold-600/5 blur-[160px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-12">
        
        {/* Top Callout Banner */}
        <div className="p-8 sm:p-10 rounded-3xl bg-[#0B1F33]/90 border border-gold-500/25 flex flex-col md:flex-row items-center justify-between gap-6 backdrop-blur-2xl">
          <div className="space-y-1.5 text-center md:text-left">
            <h3 className="text-2xl sm:text-3xl font-black text-white font-heading">
              Ready to Build Something Extraordinary?
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
              Partner with experienced developers and designers committed to your project’s long-term commercial success.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <button
              onClick={openWhatsApp}
              className="w-full sm:w-auto px-5 py-3.5 rounded-xl text-xs font-bold text-white bg-whatsapp-600 hover:bg-whatsapp-500 shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 fill-white text-whatsapp-600" />
              <span>Chat on WhatsApp</span>
            </button>

            <button
              onClick={onStartProject}
              className="btn-gold w-full sm:w-auto px-6 py-3.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Get Free Consultation</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main Footer Silos */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8">
          
          {/* Brand Info (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <a href="#" className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-gold-600 via-gold-400 to-amber-300 p-[1.5px] shadow-lg shadow-gold-500/20">
                <div className="w-full h-full bg-[#040B13] rounded-[9px] flex items-center justify-center">
                  <Coffee className="w-4 h-4 text-gold-400" />
                </div>
              </div>
              <span className="text-xl font-black text-white font-heading tracking-tight">
                WebSolver<span className="text-gold-400">Cafe</span>
              </span>
            </a>

            <p className="text-xs text-slate-400 leading-relaxed max-w-md">
              WebSolverCafe is a premium digital development agency specializing in custom web development, native mobile apps, enterprise cloud coding, and autonomous AI agents.
            </p>

            <div className="pt-2 text-xs space-y-1">
              <p className="text-slate-300 font-semibold">Registered Office:</p>
              <p className="text-slate-400">
                {siteSettings.officeAddress}
              </p>
              <p className="text-gold-400 font-mono pt-1">
                {siteSettings.contactEmail}
              </p>
            </div>
          </div>

          {/* Quick Links (3 cols) */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white font-heading">
              Quick Links
            </h4>
            <ul className="space-y-2 text-xs">
              <li><a href="#" className="hover:text-gold-400 transition-colors">Home</a></li>
              <li><a href="#services" className="hover:text-gold-400 transition-colors">Services</a></li>
              <li><a href="#portfolio" className="hover:text-gold-400 transition-colors">Featured Projects</a></li>
              <li><a href="#why-us" className="hover:text-gold-400 transition-colors">Why Choose Us</a></li>
              <li><a href="#process" className="hover:text-gold-400 transition-colors">Our Process</a></li>
              <li><a href="#contact" className="hover:text-gold-400 transition-colors">Contact Us</a></li>
            </ul>
          </div>

          {/* Services Directory (4 cols) */}
          <div className="lg:col-span-4 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white font-heading">
              Our Services
            </h4>
            <ul className="space-y-2 text-xs">
              {services.map((service) => (
                <li key={service.id}>
                  <button
                    onClick={() => onSelectService(service.id)}
                    className="hover:text-gold-400 transition-colors text-left cursor-pointer"
                  >
                    {service.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>

        </div>

        {/* Bottom Legal & Copyright & Admin Link */}
        <div className="pt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} {siteSettings.companyName}. All rights reserved.</p>
          
          <div className="flex items-center gap-4">
            <a href="#contact" className="hover:text-gold-400 transition-colors">Privacy Policy</a>
            <span>•</span>
            <a href="#contact" className="hover:text-gold-400 transition-colors">Terms of Service</a>
            <span>•</span>
            
            {/* Admin Portal Gateway */}
            <button
              onClick={onOpenAdmin}
              className="hover:text-gold-400 transition-colors flex items-center gap-1.5 cursor-pointer text-slate-400 hover:underline"
            >
              <Lock className="w-3 h-3 text-gold-400" />
              <span>Admin Panel</span>
            </button>
          </div>
        </div>

      </div>
    </footer>
  );
};
