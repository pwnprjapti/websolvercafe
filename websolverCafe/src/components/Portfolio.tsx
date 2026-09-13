import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { 
  FolderGit2, 
  ExternalLink, 
  Smartphone, 
  ArrowRight, 
  Sparkles, 
  TrendingUp,
  MessageCircle 
} from 'lucide-react';

interface PortfolioProps {
  onStartProject: (projectContext?: string) => void;
}

export const Portfolio: React.FC<PortfolioProps> = ({ onStartProject }) => {
  const { portfolio, siteSettings } = useData();
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const categories = [
    { id: 'all', label: 'All Projects' },
    { id: 'web', label: 'Web Development' },
    { id: 'mobile', label: 'Mobile Apps' },
    { id: 'ai', label: 'AI & Automation' },
    { id: 'enterprise', label: 'Enterprise' },
  ];

  const filteredProjects = activeCategory === 'all'
    ? portfolio
    : portfolio.filter(p => p.category === activeCategory);

  const openWhatsApp = () => {
    window.open(`https://wa.me/${siteSettings.whatsappNumber}?text=Hi%20WebSolverCafe,%20I%20saw%20your%20portfolio%20and%20want%20to%20build%20something%20similar.`, '_blank');
  };

  return (
    <section id="portfolio" className="py-24 relative overflow-hidden bg-[#0B1F33]/40">
      {/* Ambient background glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-gold-600/5 blur-[160px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0B1F33] border border-gold-500/30 text-xs font-semibold text-gold-300">
            <FolderGit2 className="w-3.5 h-3.5 text-gold-400" />
            <span>FEATURED PROJECTS</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white font-heading tracking-tight">
            A glimpse of the digital experiences <br />
            <span className="text-gold-pure">we've crafted for our clients.</span>
          </h2>

          <p className="text-slate-300 text-sm sm:text-base">
            Browse through our portfolio of premium web applications, mobile apps, and intelligent AI agents delivered across industries.
          </p>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-6">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  activeCategory === cat.id
                    ? 'btn-gold shadow-md'
                    : 'bg-[#060F1A] text-slate-300 hover:text-white border border-white/5'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProjects.map((project) => (
            <div
              key={project.id}
              className="rounded-3xl bg-[#0B1F33]/90 border border-white/10 hover:border-gold-500/40 overflow-hidden flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-black/70 group"
            >
              <div>
                {/* Image Preview Container */}
                <div className="relative aspect-[16/10] overflow-hidden bg-slate-950">
                  <img
                    src={project.image}
                    alt={project.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 brightness-90 group-hover:brightness-100"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F33] via-transparent to-transparent opacity-80" />

                  {/* Top Category Badge */}
                  <div className="absolute top-4 left-4">
                    <span className="px-3 py-1 rounded-full bg-[#060F1A]/90 border border-gold-500/30 text-[11px] font-semibold text-gold-300 backdrop-blur-md">
                      {project.categoryLabel}
                    </span>
                  </div>

                  {/* Play Store or Live Indicator */}
                  {project.playStoreUrl && (
                    <div className="absolute top-4 right-4">
                      <span className="px-2.5 py-1 rounded-full bg-emerald-950/90 border border-emerald-500/30 text-[10px] font-bold text-emerald-400 backdrop-blur-md flex items-center gap-1">
                        <Smartphone className="w-3 h-3" />
                        <span>Play Store</span>
                      </span>
                    </div>
                  )}
                </div>

                {/* Content Details */}
                <div className="p-6 space-y-3">
                  <div className="text-[11px] font-mono text-slate-400">
                    Client: <strong className="text-slate-200">{project.client}</strong>
                  </div>

                  <h3 className="text-xl font-bold text-white font-heading group-hover:text-gold-400 transition-colors">
                    {project.title}
                  </h3>

                  <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">
                    {project.description}
                  </p>

                  {/* Result Pill */}
                  <div className="p-2.5 rounded-xl bg-[#060F1A] border border-gold-500/20 text-xs text-gold-300 font-semibold flex items-center gap-2">
                    <TrendingUp className="w-3.5 h-3.5 text-gold-400 shrink-0" />
                    <span className="line-clamp-1">{project.results}</span>
                  </div>

                  {/* Tech Chips */}
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {project.technologies.map((tech, i) => (
                      <span
                        key={i}
                        className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#060F1A] text-slate-400 border border-white/5"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bottom Card Action */}
              <div className="p-6 pt-0 border-t border-white/5 mt-4">
                <button
                  onClick={() => onStartProject(`Project Inquiry inspired by: ${project.title}`)}
                  className="w-full py-2.5 rounded-xl text-xs font-bold text-white bg-[#060F1A] border border-white/10 hover:border-gold-500/40 hover:bg-gold-500/10 transition-all flex items-center justify-center gap-2 cursor-pointer group/btn"
                >
                  <span>Build Similar Project</span>
                  <ArrowRight className="w-3.5 h-3.5 text-gold-400 group-hover/btn:translate-x-1 transition-transform" />
                </button>
              </div>

            </div>
          ))}
        </div>

        {/* Bottom Banner */}
        <div className="mt-16 p-8 rounded-3xl bg-gradient-to-r from-[#0B1F33] via-[#0E253D] to-[#0B1F33] border border-gold-500/30 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5 text-center md:text-left">
            <h3 className="text-2xl font-black text-white font-heading">
              Want Your Project Featured Here?
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
              Let's build something amazing together that showcases your brand and delivers exponential commercial growth.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={openWhatsApp}
              className="px-5 py-3 rounded-xl text-xs font-bold text-white bg-whatsapp-600 hover:bg-whatsapp-500 flex items-center gap-2 cursor-pointer shadow-md"
            >
              <MessageCircle className="w-4 h-4 fill-white text-whatsapp-600" />
              <span>Chat on WhatsApp</span>
            </button>

            <button
              onClick={() => onStartProject('Portfolio CTA Consultation')}
              className="btn-gold px-6 py-3 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer"
            >
              <span>Get Free Consultation</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>
    </section>
  );
};
