import React, { useState } from 'react';
import { 
  Zap, 
  Users, 
  Layers, 
  ShieldCheck, 
  ArrowRight, 
  MessageCircle, 
  CheckCircle2, 
  Sparkles 
} from 'lucide-react';
import { LeadSubmission } from '../types';
import { useData } from '../context/DataContext';

export const Hero: React.FC = () => {
  const { addLead, siteSettings, services } = useData();

  const [formData, setFormData] = useState<LeadSubmission>({
    name: '',
    email: '',
    mobile: '',
    websiteType: services[0]?.title || 'Custom Web Development',
    preferredContact: 'WhatsApp',
    businessDetails: ''
  });

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      addLead(formData);
      setLoading(false);
      setSubmitted(true);
    }, 600);
  };

  const openWhatsApp = () => {
    const text = encodeURIComponent(`Hi WebSolverCafe, I want to start a project for: ${formData.websiteType}. My name is ${formData.name || 'there'}.`);
    window.open(`https://wa.me/${siteSettings.whatsappNumber}?text=${text}`, '_blank');
  };

  return (
    <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 overflow-hidden bg-[#060F1A]">
      {/* Subtle Dotted Background & Ambient Navy/Gold Glows */}
      <div className="absolute inset-0 navy-dots opacity-40 pointer-events-none" />
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-navy-800/40 blur-[140px] rounded-full pointer-events-none" />
      <div className="absolute top-1/3 right-10 w-[450px] h-[450px] bg-gold-600/10 blur-[130px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Column: Value Proposition & Trust Features (7 Cols) */}
          <div className="lg:col-span-7 space-y-8 text-center lg:text-left">
            
            {/* Top Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0B1F33] border border-gold-500/30 shadow-md">
              <Sparkles className="w-3.5 h-3.5 text-gold-400" />
              <span className="text-xs font-semibold text-gold-300 uppercase tracking-wider">
                {siteSettings.tagline || 'PREMIUM DIGITAL DEVELOPMENT AGENCY'}
              </span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black font-heading text-white tracking-tight leading-[1.15]">
              We craft <br className="hidden sm:inline" />
              <span className="text-gold-pure">
                premium digital solutions
              </span>
              <br />
              that help businesses scale.
            </h1>

            {/* Subtitle */}
            <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto lg:mx-0 font-normal leading-relaxed">
              From high-performance custom web development and mobile applications to autonomous AI automation, we deliver enterprise-grade results that drive measurable growth.
            </p>

            {/* Trust Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 max-w-2xl mx-auto lg:mx-0 text-left">
              <div className="p-4 rounded-2xl bg-[#0B1F33]/60 border border-white/5 hover:border-gold-500/20 transition-all flex items-start gap-3.5">
                <div className="p-2.5 rounded-xl bg-[#060F1A] border border-gold-500/20 text-gold-400 shrink-0">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Lightning Fast Delivery</h4>
                  <p className="text-xs text-slate-400 mt-0.5">We deliver projects on time without compromising quality.</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#0B1F33]/60 border border-white/5 hover:border-gold-500/20 transition-all flex items-start gap-3.5">
                <div className="p-2.5 rounded-xl bg-[#060F1A] border border-emerald-500/20 text-emerald-400 shrink-0">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Dedicated Team</h4>
                  <p className="text-xs text-slate-400 mt-0.5">Experienced developers committed to your project success.</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#0B1F33]/60 border border-white/5 hover:border-gold-500/20 transition-all flex items-start gap-3.5">
                <div className="p-2.5 rounded-xl bg-[#060F1A] border border-blue-500/20 text-blue-400 shrink-0">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Scalable Architecture</h4>
                  <p className="text-xs text-slate-400 mt-0.5">Built to grow with your business, from startup to enterprise.</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#0B1F33]/60 border border-white/5 hover:border-gold-500/20 transition-all flex items-start gap-3.5">
                <div className="p-2.5 rounded-xl bg-[#060F1A] border border-purple-500/20 text-purple-400 shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">100% Satisfaction</h4>
                  <p className="text-xs text-slate-400 mt-0.5">We build partnerships that drive real commercial results.</p>
                </div>
              </div>
            </div>

            {/* Quick Action Badges */}
            <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-3 text-xs text-slate-400">
              <span className="flex items-center gap-1.5 text-slate-300 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Free Architectural Consultation
              </span>
              <span className="text-slate-600">•</span>
              <span className="flex items-center gap-1.5 text-slate-300 font-medium">
                <CheckCircle2 className="w-4 h-4 text-gold-400" />
                Zero Technical Debt
              </span>
              <span className="text-slate-600">•</span>
              <span className="flex items-center gap-1.5 text-slate-300 font-medium">
                <CheckCircle2 className="w-4 h-4 text-blue-400" />
                Full IP Ownership
              </span>
            </div>

          </div>

          {/* Right Column: Interactive Lead Generation Card (5 Cols) */}
          <div className="lg:col-span-5 relative">
            {/* Subtle glow border */}
            <div className="relative rounded-3xl bg-[#0B1F33]/95 border border-gold-500/30 p-6 sm:p-8 shadow-2xl shadow-black/80 backdrop-blur-2xl">
              
              {submitted ? (
                <div className="py-10 text-center space-y-4 animate-in fade-in zoom-in-95 duration-300">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/40">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h3 className="text-2xl font-bold text-white font-heading">Thank You!</h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-sm mx-auto">
                    We've received your requirements for <strong className="text-gold-400">{formData.websiteType}</strong>. We will reach out via <strong className="text-white">{formData.preferredContact}</strong> shortly.
                  </p>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="px-5 py-2.5 rounded-xl text-xs font-semibold text-slate-300 bg-white/10 hover:bg-white/15 transition-colors cursor-pointer"
                  >
                    Submit Another Inquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl font-extrabold text-white font-heading flex items-center gap-2">
                        <span>Start Your Project</span>
                        <span className="w-2 h-2 rounded-full bg-gold-400 animate-ping inline-block" />
                      </h3>
                      <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-gold-500/20 text-gold-300 border border-gold-500/30">
                        Quick Quote
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">
                      Tell us what you need and get an immediate response.
                    </p>
                  </div>

                  <div className="space-y-3 pt-1">
                    {/* Full Name */}
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-300">Full Name *</label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="e.g. Michael Vance"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#060F1A] border border-white/10 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-gold-400 transition-colors"
                      />
                    </div>

                    {/* Email & Mobile */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-300">Email Address *</label>
                        <input
                          type="email"
                          required
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          placeholder="name@company.com"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#060F1A] border border-white/10 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-gold-400 transition-colors"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-300">Mobile Number *</label>
                        <input
                          type="tel"
                          required
                          value={formData.mobile}
                          onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                          placeholder="+1 (555) 000-0000"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#060F1A] border border-white/10 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-gold-400 transition-colors"
                        />
                      </div>
                    </div>

                    {/* Service Type Dropdown (Dynamically from Services) */}
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-300">Service / Project Type *</label>
                      <select
                        value={formData.websiteType}
                        onChange={(e) => setFormData({ ...formData, websiteType: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#060F1A] border border-white/10 text-white text-xs focus:outline-none focus:border-gold-400 transition-colors"
                      >
                        {services.map((s) => (
                          <option key={s.id} value={s.title}>{s.title}</option>
                        ))}
                        <option value="Complete Digital Transformation">Complete Digital Transformation (Web + App + AI)</option>
                      </select>
                    </div>

                    {/* Preferred Contact Method */}
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-300">Preferred Contact Method</label>
                      <div className="grid grid-cols-3 gap-2">
                        {(['WhatsApp', 'Phone Call', 'Email'] as const).map((method) => (
                          <button
                            type="button"
                            key={method}
                            onClick={() => setFormData({ ...formData, preferredContact: method })}
                            className={`py-2 px-2 text-center rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                              formData.preferredContact === method
                                ? 'bg-gold-500/20 border-gold-500 text-gold-300'
                                : 'bg-[#060F1A] border-white/5 text-slate-400 hover:text-white'
                            }`}
                          >
                            {method}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Business Details */}
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-300">Business Details *</label>
                      <textarea
                        rows={3}
                        required
                        value={formData.businessDetails}
                        onChange={(e) => setFormData({ ...formData, businessDetails: e.target.value })}
                        placeholder="Tell us more about your business and what you need..."
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#060F1A] border border-white/10 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-gold-400 transition-colors resize-none"
                      />
                    </div>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-gold w-full py-3.5 rounded-xl text-xs font-bold tracking-wide flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2"
                  >
                    {loading ? (
                      <span>Submitting Request...</span>
                    ) : (
                      <>
                        <span>Get Free Consultation</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>

                  {/* Or Chat on WhatsApp */}
                  <div className="pt-2 text-center">
                    <button
                      type="button"
                      onClick={openWhatsApp}
                      className="w-full py-2.5 rounded-xl text-xs font-bold text-white bg-whatsapp-600/90 hover:bg-whatsapp-500 border border-whatsapp-500/30 flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md"
                    >
                      <MessageCircle className="w-4 h-4 fill-white text-whatsapp-600" />
                      <span>Or Chat Directly on WhatsApp</span>
                    </button>
                  </div>
                </form>
              )}

            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
