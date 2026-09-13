import React from 'react';
import { useData } from '../context/DataContext';
import { WHY_CHOOSE_US } from '../data/agencyData';
import { 
  Sparkles, 
  Award, 
  ShieldCheck, 
  TrendingUp, 
  Star, 
  Quote, 
  CheckCircle2, 
  ArrowRight 
} from 'lucide-react';

interface WhyUsProps {
  onStartProject: () => void;
}

export const WhyUs: React.FC<WhyUsProps> = ({ onStartProject }) => {
  const { testimonials } = useData();

  const getPillarIcon = (name: string) => {
    switch (name) {
      case 'Sparkles': return <Sparkles className="w-6 h-6 text-gold-400" />;
      case 'Award': return <Award className="w-6 h-6 text-emerald-400" />;
      case 'ShieldCheck': return <ShieldCheck className="w-6 h-6 text-blue-400" />;
      case 'TrendingUp': return <TrendingUp className="w-6 h-6 text-purple-400" />;
      default: return <Sparkles className="w-6 h-6 text-gold-400" />;
    }
  };

  return (
    <section id="why-us" className="py-24 relative overflow-hidden bg-[#060F1A]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0B1F33] border border-gold-500/30 text-xs font-semibold text-gold-300">
            <ShieldCheck className="w-3.5 h-3.5 text-gold-400" />
            <span>WHY CHOOSE WEBSOLVERCAFE</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white font-heading tracking-tight">
            We go beyond coding. <br />
            <span className="text-gold-pure">We build partnerships that drive results.</span>
          </h2>

          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            Our client-first philosophy combines technical excellence, proactive communication, and commercial focus to ensure your project's lasting success.
          </p>
        </div>

        {/* 4 Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {WHY_CHOOSE_US.map((item, idx) => (
            <div
              key={idx}
              className="p-8 rounded-3xl bg-[#0B1F33]/70 border border-white/10 hover:border-gold-500/40 transition-all duration-300 hover:shadow-2xl hover:shadow-navy-950/50 backdrop-blur-xl group flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="p-3.5 rounded-2xl bg-[#060F1A] border border-gold-500/20 w-fit group-hover:border-gold-500/50 transition-colors">
                  {getPillarIcon(item.iconName)}
                </div>

                <h3 className="text-xl font-bold text-white font-heading group-hover:text-gold-400 transition-colors">
                  {item.title}
                </h3>

                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {item.desc}
                </p>
              </div>

              <div className="pt-6 mt-6 border-t border-white/5 flex items-center justify-between text-xs text-slate-400">
                <span className="font-mono text-gold-400 font-semibold">Standard Commitment</span>
                <span className="text-slate-300 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Guaranteed
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Testimonials Sub-grid */}
        {testimonials.length > 0 && (
          <div className="mt-20 space-y-8">
            <div className="text-center space-y-2">
              <h3 className="text-2xl font-black text-white font-heading">
                Client Feedback & Reviews
              </h3>
              <p className="text-xs text-slate-400">
                Hear directly from the founders and executives who partner with WebSolverCafe.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {testimonials.map((t) => (
                <div
                  key={t.id}
                  className="p-6 rounded-3xl bg-[#0B1F33]/50 border border-white/5 hover:border-gold-500/30 transition-all flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 text-gold-400">
                        {[...Array(t.rating)].map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-gold-400 text-gold-400" />
                        ))}
                      </div>
                      <Quote className="w-5 h-5 text-gold-400/30" />
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed italic">
                      "{t.content}"
                    </p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-white/5 flex items-center gap-3">
                    <img
                      src={t.avatar}
                      alt={t.name}
                      className="w-10 h-10 rounded-full object-cover border border-gold-500/40"
                    />
                    <div>
                      <h5 className="text-xs font-bold text-white">{t.name}</h5>
                      <p className="text-[10px] text-slate-400">{t.role}, {t.company}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Bottom Call to Action */}
        <div className="mt-16 text-center">
          <button
            onClick={onStartProject}
            className="btn-gold px-8 py-4 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
          >
            <span>Let's Create Something Extraordinary</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </section>
  );
};
