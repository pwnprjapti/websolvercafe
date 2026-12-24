import React from 'react';
import { ArrowRight, ShieldCheck, TrendingUp, Send, Mail, CheckCircle2 } from 'lucide-react';
import { useData } from '../context/DataContext';
import { BrandLogo } from './BrandLogo';

const GithubIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);

interface HeroProps {
  onOpenMarketplace?: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onOpenMarketplace }) => {
  const { siteSettings } = useData();
  const metrics = [
    { value: siteSettings.metric1Value || '100%', label: siteSettings.metric1Label || 'Custom Engineered' },
    { value: siteSettings.metric2Value || '24/7', label: siteSettings.metric2Label || 'AI & Automation' },
    { value: siteSettings.metric3Value || 'End-to-End', label: siteSettings.metric3Label || 'Web, Mobile & API' },
  ];

  return (
    <section
      id="home"
      className="relative py-16 sm:py-24 overflow-hidden bg-gradient-to-b from-blue-50/70 via-white to-white"
    >
      {/* Subtle Blue Dot Grid */}
      <div className="pointer-events-none absolute inset-0 blue-grid-bg opacity-60" />

      <div className="relative z-10 max-w-6xl mx-auto px-5 grid lg:grid-cols-12 items-center gap-12">
        {/* Left 7 Columns: Value Proposition */}
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 border border-blue-200 px-3.5 py-1.5">
            <span className="h-2 w-2 rounded-full bg-blue-600 animate-pulse" />
            <span className="text-xs font-semibold text-blue-700">
              {siteSettings.heroBadge || 'Available for Freelance & Consulting'}
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold tracking-tight text-slate-900 leading-[1.12]">
            {siteSettings.heroHeadline || "Hi, I'm Pawan —"}{' '}
            <span className="text-blue-600">{siteSettings.heroHighlight || 'I Engineer Digital Products'}</span>{' '}
            That Drive Growth.
          </h1>

          <p className="text-sm sm:text-base font-semibold text-slate-700">
            {siteSettings.roleLine || 'Full-Stack Web & App Developer • AI & Automation Engineer'}
          </p>

          <p className="text-base text-slate-600 leading-relaxed max-w-xl">
            {siteSettings.heroBio}
          </p>

          {/* Primary & Secondary CTAs */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href="#contact"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition-colors"
            >
              <span>{siteSettings.heroPrimaryCta || 'Start a Project'}</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="/marketplace"
              onClick={(e) => {
                if (onOpenMarketplace) {
                  e.preventDefault();
                  onOpenMarketplace();
                }
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-800 transition-colors"
            >
              <span>Browse Scripts &amp; Software</span>
            </a>
          </div>

          {/* Social Links */}
          <div className="flex items-center gap-3 pt-2">
            <span className="text-xs font-medium text-slate-500 mr-1">Connect:</span>
            <a
              href={siteSettings.telegramUrl || 'https://t.me/your-telegram'}
              target="_blank"
              rel="noreferrer"
              aria-label="Telegram"
              className="rounded-lg bg-white border border-slate-200 p-2.5 text-slate-600 hover:text-blue-600 hover:border-blue-300 transition-colors"
            >
              <Send className="w-4 h-4" />
            </a>
            <a
              href={siteSettings.githubUrl || 'https://github.com/your-github'}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="rounded-lg bg-white border border-slate-200 p-2.5 text-slate-600 hover:text-blue-600 hover:border-blue-300 transition-colors"
            >
              <GithubIcon />
            </a>
            <a
              href={`mailto:${siteSettings.contactEmail || 'your-email@example.com'}`}
              aria-label="Email"
              className="rounded-lg bg-white border border-slate-200 p-2.5 text-slate-600 hover:text-blue-600 hover:border-blue-300 transition-colors"
            >
              <Mail className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Right 5 Columns: Developer Impact & ROI Card */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl bg-white border border-slate-200 shadow-xl shadow-blue-900/5 overflow-hidden">
            {/* Top Blue Accent Bar */}
            <div className="h-1.5 bg-gradient-to-r from-blue-600 via-blue-500 to-sky-400" />

            <div className="p-6 space-y-6">
              {/* Card Header with Trust & Profit Logo */}
              <div className="flex items-center justify-between gap-3">
                <BrandLogo size="sm" showSubtext />
                <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 border border-blue-200 px-2.5 py-1 text-[11px] font-semibold text-blue-700">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Trusted Delivery
                </span>
              </div>

              {/* Key Metrics Row */}
              <div className="grid grid-cols-3 gap-3 rounded-xl bg-slate-50 border border-slate-200/80 p-3.5">
                {metrics.map((m) => (
                  <div key={m.label}>
                    <div className="text-base sm:text-lg font-extrabold text-blue-600">
                      {m.value}
                    </div>
                    <div className="text-[11px] font-medium text-slate-600 leading-tight mt-0.5">
                      {m.label}
                    </div>
                  </div>
                ))}
              </div>

              {/* Delivery Focus List */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  <span>Core Engineering Focus</span>
                  <span className="inline-flex items-center gap-1 text-blue-600">
                    <TrendingUp className="w-3.5 h-3.5" />
                    ROI Driven
                  </span>
                </div>

                {[
                  { title: 'Custom Web & SaaS Platforms', tag: 'Next.js • React • Node' },
                  { title: 'Android & iOS Mobile Apps', tag: 'Kotlin • SwiftUI' },
                  { title: 'AI Agents & Workflow Automation', tag: 'LLMs • RAG • APIs' },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white px-3.5 py-2.5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-900 truncate">
                          {item.title}
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          {item.tag}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
