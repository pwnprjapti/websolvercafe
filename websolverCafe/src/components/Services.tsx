import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { ServiceItem } from '../types';
import { 
  Globe, 
  Smartphone, 
  Apple, 
  Code2, 
  Bot, 
  Check, 
  ArrowRight, 
  Clock, 
  Sparkles,
  X,
  MessageCircle 
} from 'lucide-react';

interface ServicesProps {
  onStartService: (serviceTitle: string) => void;
}

export const Services: React.FC<ServicesProps> = ({ onStartService }) => {
  const { services, siteSettings } = useData();
  const [activeModalService, setActiveModalService] = useState<ServiceItem | null>(null);

  const getServiceIcon = (iconName: string) => {
    switch (iconName) {
      case 'Globe': return <Globe className="w-6 h-6 text-gold-400" />;
      case 'Smartphone': return <Smartphone className="w-6 h-6 text-emerald-400" />;
      case 'Apple': return <Apple className="w-6 h-6 text-slate-200" />;
      case 'Code2': return <Code2 className="w-6 h-6 text-blue-400" />;
      case 'Bot': return <Bot className="w-6 h-6 text-purple-400" />;
      default: return <Code2 className="w-6 h-6 text-gold-400" />;
    }
  };

  const openWhatsApp = (title: string) => {
    const msg = encodeURIComponent(`Hi WebSolverCafe, I want to discuss your service: ${title}.`);
    window.open(`https://wa.me/${siteSettings.whatsappNumber}?text=${msg}`, '_blank');
  };

  return (
    <section id="services" className="py-24 relative overflow-hidden bg-[#060F1A]">
      {/* Background ambient lighting */}
      <div className="absolute top-1/2 left-0 w-96 h-96 bg-gold-600/5 blur-[150px] rounded-full pointer-events-none" />
      <div className="absolute bottom-10 right-0 w-96 h-96 bg-navy-800/50 blur-[150px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0B1F33] border border-gold-500/30 text-xs font-semibold text-gold-300">
            <Sparkles className="w-3.5 h-3.5 text-gold-400" />
            <span>OUR CORE SERVICES</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white font-heading tracking-tight">
            Comprehensive digital solutions <br />
            <span className="text-gold-pure">designed to elevate your business.</span>
          </h2>

          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            We combine modern engineering, cutting-edge AI architecture, and pixel-perfect design to deliver enterprise-grade digital products that drive scale.
          </p>
        </div>

        {/* Services Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, idx) => (
            <div
              key={service.id}
              className={`rounded-3xl bg-[#0B1F33]/80 border border-white/10 hover:border-gold-500/40 p-7 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-navy-950/60 backdrop-blur-xl group ${
                idx === services.length - 1 && services.length % 3 === 1 ? 'md:col-span-2 lg:col-span-1' : ''
              }`}
            >
              <div className="space-y-4">
                {/* Header with Icon & Timeline */}
                <div className="flex items-center justify-between">
                  <div className="p-3.5 rounded-2xl bg-[#060F1A] border border-gold-500/20 group-hover:border-gold-500/50 transition-colors">
                    {getServiceIcon(service.iconName)}
                  </div>
                  <span className="flex items-center gap-1.5 text-[11px] font-mono text-gold-300 px-3 py-1 rounded-full bg-[#060F1A] border border-gold-500/20">
                    <Clock className="w-3 h-3 text-gold-400" />
                    <span>{service.timeline}</span>
                  </span>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-white font-heading group-hover:text-gold-400 transition-colors">
                    {service.title}
                  </h3>
                  <p className="text-xs font-medium text-gold-400/90 mt-1">
                    {service.subtitle}
                  </p>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  {service.shortDesc}
                </p>

                {/* Core Deliverables */}
                <div className="space-y-2 pt-2 border-t border-white/5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                    Key Capabilities
                  </span>
                  <div className="space-y-1.5">
                    {service.deliverables.slice(0, 3).map((item, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs text-slate-300">
                        <Check className="w-3.5 h-3.5 text-gold-400 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Tech Chips */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {service.techTags.map((tech, i) => (
                    <span
                      key={i}
                      className="text-[10px] font-mono px-2 py-0.5 rounded-lg bg-[#060F1A] text-slate-300 border border-white/5"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="mt-6 pt-4 border-t border-white/10 grid grid-cols-2 gap-2">
                <button
                  onClick={() => setActiveModalService(service)}
                  className="py-2.5 px-3 rounded-xl text-xs font-semibold text-slate-200 bg-[#060F1A] hover:bg-white/5 border border-white/10 transition-colors cursor-pointer text-center"
                >
                  View Details
                </button>

                <button
                  onClick={() => onStartService(service.title)}
                  className="btn-gold py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

      </div>

      {/* Service Detailed Deep-Dive Modal */}
      {activeModalService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xl animate-in fade-in duration-200">
          <div className="relative w-full max-w-2xl rounded-3xl bg-[#0B1F33] border border-gold-500/30 p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto space-y-6">
            
            <div className="flex items-start justify-between pb-4 border-b border-white/10">
              <div className="flex items-center gap-3.5">
                <div className="p-3.5 rounded-2xl bg-[#060F1A] border border-gold-500/30">
                  {getServiceIcon(activeModalService.iconName)}
                </div>
                <div>
                  <h3 className="text-2xl font-black text-white font-heading">
                    {activeModalService.title}
                  </h3>
                  <p className="text-xs text-gold-400 font-medium mt-0.5">
                    {activeModalService.subtitle}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setActiveModalService(null)}
                className="p-2 rounded-xl bg-[#060F1A] border border-white/10 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              {activeModalService.fullDesc}
            </p>

            <div className="space-y-3 p-4 rounded-2xl bg-[#060F1A]/70 border border-white/5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gold-400">
                Full Scope of Deliverables
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {activeModalService.deliverables.map((item, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs text-slate-300">
                    <Check className="w-3.5 h-3.5 text-gold-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Key Technical Guarantees
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {activeModalService.features.map((feat, i) => (
                  <div key={i} className="p-2.5 rounded-xl bg-[#060F1A] border border-white/5 text-xs text-slate-300 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-gold-400" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
              <button
                onClick={() => openWhatsApp(activeModalService.title)}
                className="w-full sm:w-auto px-5 py-3 rounded-xl text-xs font-bold text-white bg-whatsapp-600 hover:bg-whatsapp-500 flex items-center justify-center gap-2 cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 fill-white text-whatsapp-600" />
                <span>Discuss on WhatsApp</span>
              </button>

              <button
                onClick={() => {
                  onStartService(activeModalService.title);
                  setActiveModalService(null);
                }}
                className="btn-gold w-full sm:w-auto px-6 py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Start This Project</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

          </div>
        </div>
      )}

    </section>
  );
};
