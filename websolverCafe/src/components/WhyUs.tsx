import React from 'react';
import { CheckCircle2, ShieldCheck } from 'lucide-react';
import { WHY_WORK_WITH_ME } from '../data/portfolioData';

interface WhyUsProps {
  onStartProject?: () => void;
}

export const WhyUs: React.FC<WhyUsProps> = () => {
  return (
    <section id="why" className="scroll-mt-16 py-16 sm:py-24 bg-slate-50 border-y border-slate-200/70">
      <div className="max-w-6xl mx-auto px-5">
        <div className="grid gap-8 lg:grid-cols-12 items-center">
          {/* Left 5 Columns: Blue Trust & Profit Guarantee Card */}
          <div className="lg:col-span-5 reveal">
            <div className="rounded-3xl bg-gradient-to-br from-blue-600 to-blue-800 p-8 text-white shadow-xl shadow-blue-600/15">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold mb-5">
                <ShieldCheck className="w-4 h-4" />
                <span>Trust &amp; Growth Commitment</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-snug mb-3">
                Why Clients Trust Working With Me
              </h2>
              <p className="text-sm text-blue-100 leading-relaxed mb-6">
                You work directly with the engineer building your product—no agency middlemen, no bloated timelines, just clean code focused on your business outcome.
              </p>

              <a
                href="#contact"
                className="inline-flex items-center justify-center rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-blue-700 hover:bg-blue-50 transition-colors"
              >
                Book a Free Discovery Call
              </a>
            </div>
          </div>

          {/* Right 7 Columns: 2-Column Benefit Cards */}
          <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2">
            {WHY_WORK_WITH_ME.map((benefit) => (
              <div
                key={benefit}
                className="surface-card flex items-start gap-3 rounded-xl p-4 reveal"
              >
                <CheckCircle2 className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                <span className="text-sm font-semibold text-slate-800 leading-snug">
                  {benefit}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
