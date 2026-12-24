import React from 'react';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import { useData } from '../context/DataContext';

interface MarketplaceSectionProps {
  onOpenMarketplace: () => void;
}

export const MarketplaceSection: React.FC<MarketplaceSectionProps> = ({
  onOpenMarketplace,
}) => {
  const { marketplace, siteSettings } = useData();

  return (
    <section
      id="marketplace"
      className="scroll-mt-16 py-14 sm:py-20 bg-gradient-to-b from-blue-50/50 via-white to-white border-t border-slate-200/70"
    >
      <div className="max-w-6xl mx-auto px-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 reveal">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-600">
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Digital Store</span>
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 mt-1">
              {siteSettings.marketplaceTitle || 'Scripts & Software Marketplace'}
            </h2>
            <p className="text-sm text-slate-600 mt-1.5 max-w-2xl">
              {siteSettings.marketplaceSubtitle ||
                'Ready-to-deploy scripts, bots, and full-stack software built by me to save you weeks of development.'}
            </p>
          </div>

          <a
            href="/marketplace"
            onClick={(e) => {
              e.preventDefault();
              onOpenMarketplace();
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors shrink-0 self-start sm:self-auto"
          >
            <span>View All ({marketplace.length})</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {marketplace.slice(0, 3).map((item) => (
            <article
              key={item.id}
              className="surface-card rounded-2xl p-5 flex flex-col justify-between reveal"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                    {item.categoryLabel}
                  </span>
                  <span className="text-base font-extrabold text-slate-900">
                    {item.price}
                    {item.originalPrice && (
                      <span className="text-xs font-normal text-slate-400 line-through ml-1">
                        {item.originalPrice}
                      </span>
                    )}
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900 mb-1.5">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-2 mb-4">
                  {item.shortDesc}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="font-mono text-[11px] text-slate-500">
                  {item.version} • {item.license}
                </span>
                <a
                  href="/marketplace"
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenMarketplace();
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
                >
                  <span>Details</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
