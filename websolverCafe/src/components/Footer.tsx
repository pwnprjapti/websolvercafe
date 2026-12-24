import React from 'react';
import { Send, Mail } from 'lucide-react';
import { useData } from '../context/DataContext';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  onStartProject?: () => void;
  onSelectService?: (serviceId: string) => void;
  onOpenAdmin?: () => void;
  onOpenMarketplace?: () => void;
}

const GithubIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);

const FOOTER_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Services', href: '#services' },
  { label: 'Projects', href: '#projects' },
  { label: 'Marketplace', href: '/marketplace' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
];

export const Footer: React.FC<FooterProps> = ({ onOpenMarketplace }) => {
  const { siteSettings } = useData();
  return (
    <footer className="border-t border-slate-200 py-12 bg-slate-50">
      <div className="max-w-6xl mx-auto px-5">
        <div className="grid gap-8 md:grid-cols-3 items-start">
          {/* Left: Trust & Profit Logo + Tagline */}
          <div className="space-y-3">
            <a href="#home" aria-label="Pawan.dev Home" className="inline-block">
              <BrandLogo size="md" showSubtext />
            </a>
            <p className="text-sm text-slate-600 max-w-xs">
              {siteSettings.footerTagline || 'Engineering reliable web apps, mobile apps, and AI automation systems built for growth.'}
            </p>
          </div>

          {/* Center: Navigation Links */}
          <div className="grid grid-cols-3 gap-x-6 gap-y-2.5 text-sm">
            {FOOTER_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => {
                  if (link.href === '/marketplace' && onOpenMarketplace) {
                    e.preventDefault();
                    onOpenMarketplace();
                  }
                }}
                className="text-slate-600 hover:text-blue-600 font-medium transition-colors"
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Right: Social Icons */}
          <div className="flex items-center gap-2.5 md:justify-end">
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

        <div className="mt-10 pt-6 border-t border-slate-200 text-center text-xs text-slate-500">
          &copy; {new Date().getFullYear()} {siteSettings.fullName || 'Pawan'}. All rights reserved.
        </div>
      </div>
    </footer>
  );
};
