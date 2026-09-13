import React from 'react';
import { PROCESS_STEPS } from '../data/agencyData';
import { GitCommit, CheckCircle2, Clock } from 'lucide-react';

export const Process: React.FC = () => {
  return (
    <section id="process" className="py-24 relative overflow-hidden bg-[#0B1F33]/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0B1F33] border border-gold-500/30 text-xs font-semibold text-gold-300">
            <GitCommit className="w-3.5 h-3.5 text-gold-400" />
            <span>HOW WE WORK</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white font-heading tracking-tight">
            A proven process that ensures <br />
            <span className="text-gold-pure">quality, transparency & on-time delivery.</span>
          </h2>

          <p className="text-slate-300 text-sm sm:text-base">
            From initial concept to production deployment, our disciplined milestone roadmap keeps you informed every step of the way.
          </p>
        </div>

        {/* Process Steps List */}
        <div className="space-y-6">
          {PROCESS_STEPS.map((step) => (
            <div
              key={step.step}
              className="p-6 sm:p-8 rounded-3xl bg-[#0B1F33]/80 border border-white/10 hover:border-gold-500/40 transition-all duration-300 backdrop-blur-xl group"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                
                {/* Step Number & Title (4 cols) */}
                <div className="lg:col-span-4 space-y-2">
                  <div className="text-4xl sm:text-5xl font-black text-gold-400 font-heading">
                    {step.step}
                  </div>
                  <h3 className="text-xl font-bold text-white font-heading group-hover:text-gold-400 transition-colors">
                    {step.title}
                  </h3>
                </div>

                {/* Description (5 cols) */}
                <div className="lg:col-span-5 text-xs sm:text-sm text-slate-300 leading-relaxed">
                  <p>{step.desc}</p>
                </div>

                {/* Deliverables Pills (3 cols) */}
                <div className="lg:col-span-3 p-4 rounded-2xl bg-[#060F1A]/70 border border-white/5 space-y-2">
                  <span className="text-[10px] font-bold text-gold-400 uppercase tracking-widest block">
                    Milestone Deliverables
                  </span>
                  <div className="space-y-1.5">
                    {step.details.map((detail, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-xs text-slate-200">
                        <CheckCircle2 className="w-3.5 h-3.5 text-gold-400 shrink-0" />
                        <span>{detail}</span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
