import React, { useState } from 'react';
import { 
  Send, 
  MessageCircle, 
  Mail, 
  MapPin, 
  Clock, 
  ShieldCheck, 
  CheckCircle2, 
  Sparkles 
} from 'lucide-react';
import { LeadSubmission } from '../types';
import { useData } from '../context/DataContext';

interface ContactSectionProps {
  initialService?: string;
}

export const ContactSection: React.FC<ContactSectionProps> = ({ initialService }) => {
  const { addLead, siteSettings, services } = useData();

  const [formData, setFormData] = useState<LeadSubmission>({
    name: '',
    email: '',
    mobile: '',
    websiteType: initialService || services[0]?.title || 'Custom Web Development',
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
    window.open(`https://wa.me/${siteSettings.whatsappNumber}?text=Hello%20WebSolverCafe,%20I%20have%20a%20project%20inquiry.`, '_blank');
  };

  return (
    <section id="contact" className="py-24 relative overflow-hidden bg-[#060F1A]">
      {/* Background ambient lighting */}
      <div className="absolute top-1/2 left-1/4 w-[600px] h-[400px] bg-navy-800/40 blur-[150px] rounded-full pointer-events-none" />
      <div className="absolute bottom-10 right-1/4 w-[500px] h-[350px] bg-gold-600/5 blur-[150px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* Left Column: Contact Info & Fast Connect (5 Cols) */}
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0B1F33] border border-gold-500/30 text-xs font-semibold text-gold-300">
                <Sparkles className="w-3.5 h-3.5 text-gold-400" />
                <span>HAVE A PROJECT IN MIND?</span>
              </div>

              <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white font-heading tracking-tight leading-[1.15]">
                Let's Build Something <br />
                <span className="text-gold-pure">Extraordinary Together.</span>
              </h2>

              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                Send us a message with your requirements and we'll respond as soon as possible with a tailored roadmap and quote.
              </p>
            </div>

            {/* Direct Connect Cards */}
            <div className="space-y-3.5 pt-2">
              {/* WhatsApp Card */}
              <div 
                onClick={openWhatsApp}
                className="p-5 rounded-3xl bg-[#0B1F33]/80 border border-whatsapp-500/30 hover:border-whatsapp-500/60 transition-all flex items-center justify-between cursor-pointer group shadow-lg"
              >
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-2xl bg-whatsapp-600/20 text-whatsapp-500 group-hover:scale-110 transition-transform">
                    <MessageCircle className="w-6 h-6 fill-current" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white group-hover:text-whatsapp-400 transition-colors">
                      Chat on WhatsApp
                    </h4>
                    <p className="text-xs text-slate-400">
                      Get a faster response via WhatsApp
                    </p>
                  </div>
                </div>
                <span className="text-xs font-bold text-whatsapp-400 font-mono">
                  Instant →
                </span>
              </div>

              {/* Email Card */}
              <div className="p-5 rounded-3xl bg-[#0B1F33]/80 border border-white/5 flex items-center gap-4">
                <div className="p-3 rounded-2xl bg-[#060F1A] border border-gold-500/20 text-gold-400 shrink-0">
                  <Mail className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Email Address</h4>
                  <p className="text-xs text-slate-400 mt-0.5">{siteSettings.contactEmail}</p>
                </div>
              </div>

              {/* Office Address Card */}
              <div className="p-5 rounded-3xl bg-[#0B1F33]/80 border border-white/5 flex items-start gap-4">
                <div className="p-3 rounded-2xl bg-[#060F1A] border border-gold-500/20 text-gold-400 shrink-0 mt-0.5">
                  <MapPin className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Registered Office</h4>
                  <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                    {siteSettings.officeAddress}
                  </p>
                </div>
              </div>

              {/* Response Time SLA */}
              <div className="p-4 rounded-2xl bg-[#060F1A] border border-white/10 flex items-center justify-between text-xs text-slate-400">
                <span className="flex items-center gap-2 text-slate-300 font-medium">
                  <Clock className="w-4 h-4 text-gold-400" />
                  Average Response Time: &lt; 4 Hours
                </span>
                <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                  <ShieldCheck className="w-4 h-4" /> Mutual NDA
                </span>
              </div>
            </div>

          </div>

          {/* Right Column: Contact Inquiry Form (7 Cols) */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl bg-[#0B1F33]/95 border border-gold-500/30 p-6 sm:p-10 shadow-2xl backdrop-blur-2xl">
              
              {submitted ? (
                <div className="py-12 text-center space-y-4 animate-in fade-in zoom-in-95 duration-300">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/40">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h3 className="text-2xl font-bold text-white font-heading">Message Sent Successfully</h3>
                  <p className="text-slate-300 text-sm max-w-md mx-auto leading-relaxed">
                    Thank you, <strong className="text-white">{formData.name}</strong>. Our technical director is reviewing your project details. We will contact you via <strong className="text-gold-400">{formData.preferredContact}</strong> shortly.
                  </p>
                  <button
                    onClick={() => {
                      setSubmitted(false);
                      setFormData({
                        name: '',
                        email: '',
                        mobile: '',
                        websiteType: services[0]?.title || 'Custom Web Development',
                        preferredContact: 'WhatsApp',
                        businessDetails: ''
                      });
                    }}
                    className="px-6 py-2.5 rounded-xl text-xs font-semibold text-slate-300 bg-white/10 hover:bg-white/15 transition-colors cursor-pointer"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-1">
                    <h3 className="text-xl font-bold text-white font-heading">
                      Tell Us About Your Project
                    </h3>
                    <p className="text-xs text-slate-400">
                      Fill out this quick form and we’ll schedule a free architectural consultation.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-300">Your Name *</label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="e.g. Alex Morgan"
                        className="w-full px-4 py-3 rounded-xl bg-[#060F1A] border border-white/10 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-gold-400 transition-colors"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-300">Email Address *</label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="name@company.com"
                        className="w-full px-4 py-3 rounded-xl bg-[#060F1A] border border-white/10 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-gold-400 transition-colors"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-300">Mobile Number *</label>
                      <input
                        type="tel"
                        required
                        value={formData.mobile}
                        onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                        placeholder="+1 (555) 000-0000"
                        className="w-full px-4 py-3 rounded-xl bg-[#060F1A] border border-white/10 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-gold-400 transition-colors"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-300">Service Required *</label>
                      <select
                        value={formData.websiteType}
                        onChange={(e) => setFormData({ ...formData, websiteType: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl bg-[#060F1A] border border-white/10 text-white text-xs focus:outline-none focus:border-gold-400 transition-colors"
                      >
                        {services.map((s) => (
                          <option key={s.id} value={s.title}>{s.title}</option>
                        ))}
                        <option value="Complete Digital Transformation">Complete Digital Transformation</option>
                      </select>
                    </div>
                  </div>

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

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-300">Project Details *</label>
                    <textarea
                      rows={4}
                      required
                      value={formData.businessDetails}
                      onChange={(e) => setFormData({ ...formData, businessDetails: e.target.value })}
                      placeholder="Tell us about your project, timeline, target audience, or desired features..."
                      className="w-full px-4 py-3 rounded-xl bg-[#060F1A] border border-white/10 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-gold-400 transition-colors resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-gold w-full py-4 rounded-xl text-xs font-bold tracking-wide flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {loading ? (
                      <span>Sending Your Request...</span>
                    ) : (
                      <>
                        <span>Submit Project Inquiry</span>
                        <Send className="w-4 h-4" />
                      </>
                    )}
                  </button>

                  <p className="text-[11px] text-center text-slate-400 pt-1 flex items-center justify-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Your information is protected by strict confidentiality. Zero spam guarantee.</span>
                  </p>
                </form>
              )}

            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
