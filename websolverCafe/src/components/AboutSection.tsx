import React, { useState } from 'react';
import { ABOUT_PILLARS, SKILL_GROUPS } from '../data/portfolioData';
import { Layers } from 'lucide-react';

export const AboutSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'all' | 'frontend' | 'backend' | 'ai'>('all');

  const visibleGroups =
    activeTab === 'all'
      ? SKILL_GROUPS
      : SKILL_GROUPS.filter((g) => g.id === activeTab);

  return (
    <section id="about" className="scroll-mt-16 py-16 sm:py-24 bg-slate-50 border-y border-slate-200/70">
      <div className="max-w-6xl mx-auto px-5">
        <div className="grid gap-12 lg:grid-cols-12 items-start">
          {/* Left 5 Columns: Personal Story & Pillars */}
          <div className="lg:col-span-5 space-y-6 reveal">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                About Me
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 mt-1">
                Focused on Trust, Speed &amp; Business Value
              </h2>
            </div>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              I&apos;m Pawan, a full-stack web &amp; app developer and AI &amp; automation engineer. I partner with startups and businesses to build software that is reliable, easy to maintain, and engineered for measurable growth.
            </p>

            <div className="space-y-3 pt-1">
              {ABOUT_PILLARS.map((pillar) => (
                <div
                  key={pillar.title}
                  className="rounded-xl bg-white border border-slate-200 p-4"
                >
                  <h3 className="text-sm font-bold text-slate-900">{pillar.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1">{pillar.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right 7 Columns: Interactive Tabbed Tech Stack */}
          <div className="lg:col-span-7 surface-card rounded-2xl p-6 sm:p-8 reveal">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Technical Stack</h3>
                  <p className="text-xs text-slate-500">Tools I use to ship production systems</p>
                </div>
              </div>

              {/* Filter Tabs */}
              <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1 rounded-xl">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'frontend', label: 'Web & Mobile' },
                  { id: 'backend', label: 'Backend' },
                  { id: 'ai', label: 'AI & Cloud' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id as typeof activeTab)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      activeTab === tab.id
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-6">
              {visibleGroups.map((group) => (
                <div key={group.id}>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-3">
                    {group.label}
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {group.items.map((skill) => (
                      <div
                        key={skill.name}
                        className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 hover:border-blue-300 hover:bg-blue-50/40 transition-colors"
                      >
                        <div className="text-sm font-semibold text-slate-900">
                          {skill.name}
                        </div>
                        <div className="text-[11px] font-medium text-slate-500">
                          {skill.level}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
