import React from 'react';
import { WORKFLOW_STEPS } from '../data/portfolioData';

export const Process: React.FC = () => {
  return (
    <section id="workflow" className="scroll-mt-16 py-16 sm:py-24 bg-white">
      <div className="max-w-6xl mx-auto px-5">
        <div className="text-center max-w-2xl mx-auto mb-12 reveal">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
            Execution Process
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 mt-1">
            How I Take Ideas to Production
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-2">
            A structured, transparent workflow designed for fast launches and zero surprises.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {WORKFLOW_STEPS.map((item) => (
            <div
              key={item.number}
              className="surface-card rounded-2xl p-6 reveal"
            >
              <div className="inline-flex items-center justify-center rounded-xl bg-blue-600 text-white font-mono text-xs font-bold px-3 py-1.5 mb-4 shadow-sm shadow-blue-600/20">
                STEP {item.number}
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">
                {item.title}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
