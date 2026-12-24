import React, { useState } from 'react';
import { ExternalLink, Lock, TrendingUp } from 'lucide-react';
import { useData } from '../context/DataContext';
import { sanitizeUrl } from '../utils/sanitizeUrl';

interface PortfolioProps {
  onStartProject?: (context?: string) => void;
}

const FILTER_TABS = [
  { id: 'all', label: 'All Projects' },
  { id: 'web', label: 'Web Apps' },
  { id: 'mobile', label: 'Mobile Apps' },
  { id: 'ai', label: 'AI & Automation' },
] as const;

export const Portfolio: React.FC<PortfolioProps> = () => {
  const { portfolio } = useData();
  const [filter, setFilter] = useState<'all' | 'web' | 'mobile' | 'ai'>('all');

  const filtered =
    filter === 'all'
      ? portfolio
      : portfolio.filter((p) => {
          if (filter === 'web') return p.category === 'web' || p.category === 'enterprise';
          return p.category === filter;
        });

  return (
    <section id="projects" className="scroll-mt-16 py-16 sm:py-24 bg-slate-50 border-y border-slate-200/70">
      <div className="max-w-6xl mx-auto px-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 reveal">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
              Selected Work
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 mt-1">
              Featured Projects
            </h2>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap gap-2">
            {FILTER_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  filter === tab.id
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-white text-slate-600 border border-slate-200 hover:border-blue-300 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project) => {
            const imgUrl = sanitizeUrl(project.image, '');
            return (
              <article
                key={project.id}
                className="surface-card group flex h-full flex-col rounded-2xl overflow-hidden reveal"
              >
                {imgUrl ? (
                  <div className="relative h-48 w-full overflow-hidden bg-slate-100 border-b border-slate-200">
                    <img
                      src={imgUrl}
                      alt={project.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <span className="absolute top-3 left-3 inline-flex items-center rounded-full bg-white/95 backdrop-blur-sm border border-blue-200 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700 shadow-sm">
                      {project.categoryLabel}
                    </span>
                  </div>
                ) : (
                  <div className="bg-gradient-to-r from-blue-50 to-sky-50 border-b border-blue-100 px-6 py-4 flex items-center justify-between">
                    <span className="inline-flex items-center rounded-full bg-white border border-blue-200 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                      {project.categoryLabel}
                    </span>
                    <span className="font-mono text-[11px] font-medium text-slate-500">
                      {project.client}
                    </span>
                  </div>
                )}

                <div className="p-6 flex flex-col flex-1">
                  {imgUrl && (
                    <div className="font-mono text-[11px] font-medium text-slate-500 mb-1">
                      {project.client}
                    </div>
                  )}
                  <h3 className="text-lg font-bold text-slate-900 mb-2">
                    {project.title}
                  </h3>

                <p className="text-sm text-slate-600 leading-relaxed mb-4 flex-1">
                  {project.description}
                </p>

                {project.results && (
                  <div className="mb-4 rounded-xl bg-blue-50/70 border border-blue-100 px-3.5 py-2.5 flex items-start gap-2">
                    <TrendingUp className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <span className="text-xs font-medium text-slate-700">
                      {project.results}
                    </span>
                  </div>
                )}

                <div className="flex flex-wrap gap-1.5 mb-5">
                  {project.technologies.slice(0, 4).map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-700"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="pt-3 border-t border-slate-100">
                  {project.liveUrl || project.playStoreUrl ? (
                    <a
                      href={project.liveUrl || project.playStoreUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline"
                    >
                      <span>View project</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400">
                      <Lock className="w-3.5 h-3.5" />
                      <span>Private Client System</span>
                    </span>
                  )}
                </div>
              </div>
            </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
