import React, { useState, useEffect } from 'react';
import { Globe, Send, Mail, CheckCircle2, ArrowRight } from 'lucide-react';
import { PORTFOLIO_PROFILE } from '../data/portfolioData';
import { useData } from '../context/DataContext';

interface ContactSectionProps {
  initialService?: string;
}

export const ContactSection: React.FC<ContactSectionProps> = ({ initialService }) => {
  const { addLead, services, siteSettings } = useData();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [serviceType, setServiceType] = useState(
    initialService || services[0]?.title || 'Custom Web Development'
  );
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (initialService) {
      setServiceType(initialService);
    }
  }, [initialService]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addLead({
      name,
      email,
      mobile: 'N/A',
      websiteType: serviceType,
      preferredContact: 'Email',
      businessDetails: message,
    });
    setSubmitted(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <section id="contact" className="scroll-mt-16 py-16 sm:py-24 bg-white">
      <div className="max-w-6xl mx-auto px-5">
        <div className="grid gap-10 lg:grid-cols-12 items-start">
          {/* Left 5 Columns: Direct Contact Channels */}
          <div className="lg:col-span-5 space-y-6 reveal">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                Get In Touch
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 mt-1">
                Let&apos;s Build Something Profitable &amp; Reliable
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed">
                Share your project idea or requirements and I&apos;ll get back to you with a clear plan and timeline.
              </p>
            </div>

            <div className="space-y-3">
              <a
                href="#home"
                className="surface-card rounded-xl p-4 flex items-center gap-3.5"
              >
                <div className="p-2.5 rounded-lg bg-blue-50 text-blue-600 shrink-0">
                  <Globe className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-medium text-slate-500">Website</div>
                  <div className="text-sm font-semibold text-slate-900 truncate">
                    {siteSettings.domain || PORTFOLIO_PROFILE.domain}
                  </div>
                </div>
              </a>

              <a
                href={siteSettings.telegramUrl || PORTFOLIO_PROFILE.telegramUrl}
                target="_blank"
                rel="noreferrer"
                className="surface-card rounded-xl p-4 flex items-center gap-3.5"
              >
                <div className="p-2.5 rounded-lg bg-blue-50 text-blue-600 shrink-0">
                  <Send className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-medium text-slate-500">Telegram</div>
                  <div className="text-sm font-semibold text-slate-900 truncate">
                    {siteSettings.telegramHandle || PORTFOLIO_PROFILE.telegramHandle}
                  </div>
                </div>
              </a>

              <a
                href={`mailto:${siteSettings.contactEmail || PORTFOLIO_PROFILE.email}`}
                className="surface-card rounded-xl p-4 flex items-center gap-3.5"
              >
                <div className="p-2.5 rounded-lg bg-blue-50 text-blue-600 shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-medium text-slate-500">Email</div>
                  <div className="text-sm font-semibold text-slate-900 truncate">
                    {siteSettings.contactEmail || PORTFOLIO_PROFILE.email}
                  </div>
                </div>
              </a>
            </div>
          </div>

          {/* Right 7 Columns: Clean Project Inquiry Form */}
          <div className="lg:col-span-7 surface-card rounded-2xl p-6 sm:p-8 reveal">
            {submitted ? (
              <div className="py-12 text-center space-y-4">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">
                  Message Received!
                </h3>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  Thanks for reaching out. I&apos;ll review your project details and reply shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
                >
                  Send another inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Your Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your name"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    What do you want to build?
                  </label>
                  <select
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                  >
                    {services.map((s) => (
                      <option key={s.id} value={s.title}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Project Details
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Briefly describe your goals, features, and timeline..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 px-6 py-3 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors cursor-pointer"
                >
                  <span>Send Project Inquiry</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
