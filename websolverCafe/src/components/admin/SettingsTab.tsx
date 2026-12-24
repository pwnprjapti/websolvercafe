import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { Save, RotateCcw, KeyRound, CheckCircle2, AlertTriangle } from 'lucide-react';

export const SettingsTab: React.FC = () => {
  const { siteSettings, updateSettings, updateAdminPassword, resetDefaults } = useData();

  const [form, setForm] = useState({
    brandName: siteSettings.brandName || 'Pawan.dev',
    brandSubtext: siteSettings.brandSubtext || 'Build • Trust • Grow',
    fullName: siteSettings.fullName || 'Pawan',
    roleLine: siteSettings.roleLine || 'Full-Stack Web & App Developer • AI & Automation Engineer',
    heroBadge: siteSettings.heroBadge || 'Available for Freelance & Consulting',
    heroHeadline: siteSettings.heroHeadline || "Hi, I'm Pawan —",
    heroHighlight: siteSettings.heroHighlight || 'I Engineer Digital Products',
    heroBio: siteSettings.heroBio || '',
    heroPrimaryCta: siteSettings.heroPrimaryCta || 'Start a Project',
    heroSecondaryCta: siteSettings.heroSecondaryCta || 'Explore Work',
    metric1Value: siteSettings.metric1Value || '100%',
    metric1Label: siteSettings.metric1Label || 'Custom Engineered',
    metric2Value: siteSettings.metric2Value || '24/7',
    metric2Label: siteSettings.metric2Label || 'AI & Automation',
    metric3Value: siteSettings.metric3Value || 'End-to-End',
    metric3Label: siteSettings.metric3Label || 'Web, Mobile & API',
    aboutTitle: siteSettings.aboutTitle || 'Focused on Trust, Speed & Business Value',
    aboutBio: siteSettings.aboutBio || '',
    servicesTitle: siteSettings.servicesTitle || 'How I Can Help Your Business',
    servicesSubtitle: siteSettings.servicesSubtitle || '',
    marketplaceTitle: siteSettings.marketplaceTitle || 'Scripts & Software Marketplace',
    marketplaceSubtitle: siteSettings.marketplaceSubtitle || '',
    projectsTitle: siteSettings.projectsTitle || 'Featured Projects',
    contactTitle: siteSettings.contactTitle || "Let's Build Something Profitable & Reliable",
    contactSubtitle: siteSettings.contactSubtitle || '',
    domain: siteSettings.domain || 'pawan.dev',
    contactEmail: siteSettings.contactEmail || 'your-email@example.com',
    telegramHandle: siteSettings.telegramHandle || '@pawandev',
    telegramUrl: siteSettings.telegramUrl || 'https://t.me/your-telegram',
    githubUrl: siteSettings.githubUrl || 'https://github.com/your-github',
    whatsappNumber: siteSettings.whatsappNumber || '910000000000',
    footerTagline: siteSettings.footerTagline || '',
  });

  const [newPassword, setNewPassword] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [settingsSuccess, setSettingsSuccess] = useState(false);

  const handleChange = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      ...form,
      companyName: form.brandName,
      tagline: form.roleLine,
    });
    setSettingsSuccess(true);
    setTimeout(() => setSettingsSuccess(false), 2500);
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword.trim()) return;
    updateAdminPassword(newPassword);
    setPasswordSuccess(true);
    setNewPassword('');
    setTimeout(() => setPasswordSuccess(false), 2500);
  };

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-xl bg-[#060F1A] border border-white/10 text-xs text-white focus:border-blue-500 focus:outline-none';

  return (
    <div className="space-y-8 max-w-5xl">
      <div>
        <h3 className="text-xl font-bold text-white font-heading">
          Full Website Customization
        </h3>
        <p className="text-xs text-slate-400">
          Customize every section heading, bio, hero metrics, marketplace titles, and contact links in real time.
        </p>
      </div>

      <form onSubmit={handleSaveSettings} className="p-6 sm:p-8 rounded-3xl bg-[#0B1F33]/90 border border-white/10 space-y-6">
        <h4 className="text-sm font-bold text-blue-400 uppercase tracking-wider">Brand &amp; Identity</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Brand Name</label>
            <input type="text" value={form.brandName} onChange={(e) => handleChange('brandName', e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Logo Subtext</label>
            <input type="text" value={form.brandSubtext} onChange={(e) => handleChange('brandSubtext', e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Your Name</label>
            <input type="text" value={form.fullName} onChange={(e) => handleChange('fullName', e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Domain Display</label>
            <input type="text" value={form.domain} onChange={(e) => handleChange('domain', e.target.value)} className={inputClass} />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Role / Tagline</label>
          <input type="text" value={form.roleLine} onChange={(e) => handleChange('roleLine', e.target.value)} className={inputClass} />
        </div>

        <h4 className="text-sm font-bold text-blue-400 uppercase tracking-wider pt-2">Hero Section &amp; Metrics</h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Hero Status Badge</label>
            <input type="text" value={form.heroBadge} onChange={(e) => handleChange('heroBadge', e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Headline Prefix</label>
            <input type="text" value={form.heroHeadline} onChange={(e) => handleChange('heroHeadline', e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Blue Highlight Text</label>
            <input type="text" value={form.heroHighlight} onChange={(e) => handleChange('heroHighlight', e.target.value)} className={inputClass} />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Hero Bio</label>
          <textarea rows={2} value={form.heroBio} onChange={(e) => handleChange('heroBio', e.target.value)} className={inputClass} />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Metric 1 Value</label>
            <input type="text" value={form.metric1Value} onChange={(e) => handleChange('metric1Value', e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Metric 2 Value</label>
            <input type="text" value={form.metric2Value} onChange={(e) => handleChange('metric2Value', e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Metric 3 Value</label>
            <input type="text" value={form.metric3Value} onChange={(e) => handleChange('metric3Value', e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Metric 1 Label</label>
            <input type="text" value={form.metric1Label} onChange={(e) => handleChange('metric1Label', e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Metric 2 Label</label>
            <input type="text" value={form.metric2Label} onChange={(e) => handleChange('metric2Label', e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Metric 3 Label</label>
            <input type="text" value={form.metric3Label} onChange={(e) => handleChange('metric3Label', e.target.value)} className={inputClass} />
          </div>
        </div>

        <h4 className="text-sm font-bold text-blue-400 uppercase tracking-wider pt-2">Section Headings</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">About Title</label>
            <input type="text" value={form.aboutTitle} onChange={(e) => handleChange('aboutTitle', e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Services Title</label>
            <input type="text" value={form.servicesTitle} onChange={(e) => handleChange('servicesTitle', e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Marketplace Title</label>
            <input type="text" value={form.marketplaceTitle} onChange={(e) => handleChange('marketplaceTitle', e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Projects Title</label>
            <input type="text" value={form.projectsTitle} onChange={(e) => handleChange('projectsTitle', e.target.value)} className={inputClass} />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Marketplace Subtitle</label>
          <input type="text" value={form.marketplaceSubtitle} onChange={(e) => handleChange('marketplaceSubtitle', e.target.value)} className={inputClass} />
        </div>

        <h4 className="text-sm font-bold text-blue-400 uppercase tracking-wider pt-2">Contact &amp; Social Links</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address</label>
            <input type="email" value={form.contactEmail} onChange={(e) => handleChange('contactEmail', e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Telegram Handle</label>
            <input type="text" value={form.telegramHandle} onChange={(e) => handleChange('telegramHandle', e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Telegram URL</label>
            <input type="text" value={form.telegramUrl} onChange={(e) => handleChange('telegramUrl', e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">GitHub URL</label>
            <input type="text" value={form.githubUrl} onChange={(e) => handleChange('githubUrl', e.target.value)} className={inputClass} />
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-white/10">
          {settingsSuccess ? (
            <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              All site settings saved!
            </span>
          ) : (
            <span />
          )}

          <button type="submit" className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-bold text-white flex items-center gap-2 cursor-pointer">
            <Save className="w-4 h-4" />
            <span>Save All Changes</span>
          </button>
        </div>
      </form>

      {/* Password & Reset */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <form onSubmit={handleUpdatePassword} className="p-6 rounded-3xl bg-[#0B1F33]/90 border border-white/10 space-y-4">
          <h4 className="text-sm font-bold text-white flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-blue-400" />
            <span>Admin Security</span>
          </h4>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New Admin Password"
            className={inputClass}
          />
          {passwordSuccess && (
            <p className="text-xs text-emerald-400 font-semibold">Password updated!</p>
          )}
          <button type="submit" className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-bold text-white cursor-pointer">
            Update Password
          </button>
        </form>

        <div className="p-6 rounded-3xl bg-[#0B1F33]/90 border border-red-500/20 space-y-4">
          <h4 className="text-sm font-bold text-red-400 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            <span>Factory Reset</span>
          </h4>
          <p className="text-xs text-slate-400">
            Restore default portfolio, marketplace items, and settings.
          </p>
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Reset all local changes to factory defaults?')) {
                resetDefaults();
              }
            }}
            className="px-4 py-2 rounded-xl bg-red-950/60 border border-red-500/30 text-xs font-bold text-red-400 hover:bg-red-900/60 flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>
        </div>
      </div>
    </div>
  );
};
