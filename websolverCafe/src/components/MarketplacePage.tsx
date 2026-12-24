import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, ExternalLink, Sparkles } from 'lucide-react';
import { useData } from '../context/DataContext';

interface MarketplacePageProps {
  onBackHome: () => void;
  onSelectProduct: (productTitle: string) => void;
}

const MARKETPLACE_FILTERS = [
  { id: 'all', label: 'All Products' },
  { id: 'script', label: 'Scripts' },
  { id: 'software', label: 'Software & SaaS' },
  { id: 'bot', label: 'Bots & AI' },
  { id: 'template', label: 'Templates' },
] as const;

export const MarketplacePage: React.FC<MarketplacePageProps> = ({
  onBackHome,
  onSelectProduct,
}) => {
  const { marketplace, siteSettings } = useData();
  const [filter, setFilter] = useState<'all' | 'script' | 'software' | 'bot' | 'template'>('all');
  const [search, setSearch] = useState('');

  const filtered = marketplace.filter((item) => {
    const catMatch = filter === 'all' || item.category === filter;
    const q = search.trim().toLowerCase();
    const searchMatch =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.shortDesc.toLowerCase().includes(q) ||
      item.techTags.some((t) => t.toLowerCase().includes(q));
    return catMatch && searchMatch;
  });

  return (
    <main className="min-h-screen bg-gradient-to-b from-blue-50/60 via-white to-white py-14 sm:py-20">
      <div className="max-w-6xl mx-auto px-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 mb-3 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Home</span>
            </button>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900">
              {siteSettings.marketplaceTitle || 'Scripts & Software Marketplace'}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-2xl">
              {siteSettings.marketplaceSubtitle ||
                'Ready-to-deploy scripts, bots, and full-stack software built by me to save you weeks of development.'}
            </p>
          </div>

          <div className="w-full md:w-72">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search scripts, bots, tech..."
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none shadow-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-8">
          {MARKETPLACE_FILTERS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                filter === tab.id
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:border-blue-300'
              }`}
            >
              {tab.id === 'all' ? `All Products (${marketplace.length})` : tab.label}
            </button>
          ))}
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="surface-card flex h-full flex-col rounded-2xl overflow-hidden"
            >
              <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4 text-white flex items-center justify-between">
                <div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-100 uppercase tracking-wider">
                    <Sparkles className="w-3 h-3" />
                    {item.categoryLabel}
                  </span>
                  <div className="text-[11px] text-blue-200 mt-0.5 font-mono">
                    {item.version} • {item.license}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xl font-extrabold leading-none">{item.price}</div>
                  {item.originalPrice && (
                    <div className="text-xs text-blue-200 line-through mt-0.5">
                      {item.originalPrice}
                    </div>
                  )}
                </div>
              </div>

              <div className="p-6 flex flex-col flex-1">
                <h2 className="text-lg font-bold text-slate-900 mb-2">{item.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed mb-4">
                  {item.shortDesc}
                </p>

                {item.features && item.features.length > 0 && (
                  <ul className="space-y-1.5 mb-5 flex-1">
                    {item.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2 text-xs text-slate-700">
                        <Check className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="flex flex-wrap gap-1.5 mb-5">
                  {item.techTags.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-700"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                  {item.buyUrl ? (
                    <a
                      href={item.buyUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors"
                    >
                      <span>Buy Now</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSelectProduct(`Purchase: ${item.title} (${item.price})`)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors cursor-pointer"
                    >
                      <span>Get This Script</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}

                  {item.demoUrl && (
                    <a
                      href={item.demoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 hover:border-blue-300 px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:text-blue-600 transition-colors"
                    >
                      <span>Demo</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
};
