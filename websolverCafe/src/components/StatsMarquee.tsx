import React from 'react';
import { useData } from '../context/DataContext';
import { Award, HeartHandshake, History, Users } from 'lucide-react';

export const StatsMarquee: React.FC = () => {
  const { stats } = useData();

  const getStatIcon = (index: number) => {
    switch (index % 4) {
      case 0: return <Award className="w-5 h-5 text-gold-400" />;
      case 1: return <HeartHandshake className="w-5 h-5 text-emerald-400" />;
      case 2: return <History className="w-5 h-5 text-blue-400" />;
      case 3: return <Users className="w-5 h-5 text-purple-400" />;
      default: return <Award className="w-5 h-5 text-gold-400" />;
    }
  };

  return (
    <section className="py-12 border-y border-gold-500/15 bg-[#0B1F33]/80 backdrop-blur-xl relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 lg:gap-8">
          {stats.map((stat, idx) => (
            <div 
              key={idx} 
              className="p-4 rounded-2xl bg-[#060F1A]/70 border border-white/5 hover:border-gold-500/30 transition-all text-center md:text-left space-y-1.5 group"
            >
              <div className="flex items-center justify-center md:justify-start gap-2.5">
                <div className="p-2 rounded-xl bg-[#0B1F33] border border-white/10 group-hover:border-gold-500/30 transition-colors">
                  {getStatIcon(idx)}
                </div>
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  {stat.label}
                </span>
              </div>

              <div className="text-3xl sm:text-4xl font-black text-white font-heading tracking-tight pt-1">
                {stat.value}
              </div>

              <p className="text-[11px] text-slate-400">
                {stat.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
