import React from 'react';
import { Star } from 'lucide-react';
import { useData } from '../context/DataContext';
import { sanitizeUrl } from '../utils/sanitizeUrl';

export const TestimonialsSection: React.FC = () => {
  const { testimonials } = useData();

  if (!testimonials || testimonials.length === 0) return null;

  return (
    <section
      id="testimonials"
      className="scroll-mt-16 py-16 sm:py-24 bg-white border-t border-slate-200/70"
    >
      <div className="max-w-6xl mx-auto px-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12 reveal">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
              Client Feedback
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 mt-1">
              What Clients Say
            </h2>
          </div>
          <p className="text-sm text-slate-600 max-w-md">
            Real feedback from founders and businesses I&apos;ve partnered with.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((item) => {
            const avatarUrl = sanitizeUrl(item.avatar, '');
            return (
              <article
                key={item.id}
                className="surface-card rounded-2xl p-6 flex flex-col justify-between reveal"
              >
                <div>
                  <div
                    className="flex items-center gap-1 text-blue-600 mb-4"
                    aria-label={`${item.rating || 5} out of 5 stars`}
                  >
                    {Array.from({ length: item.rating || 5 }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>

                  <p className="text-sm text-slate-700 leading-relaxed mb-6">
                    &ldquo;{item.content}&rdquo;
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center gap-3">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={item.name}
                      loading="lazy"
                      className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-blue-50 border border-blue-200 text-blue-700 font-bold text-xs flex items-center justify-center shrink-0">
                      {(item.name || 'C').slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 truncate">
                      {item.name}
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      {item.role}
                      {item.company ? ` • ${item.company}` : ''}
                    </div>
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
