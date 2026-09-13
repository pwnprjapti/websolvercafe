import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { 
  Users, 
  MessageCircle, 
  Trash2, 
  Search, 
  Clock, 
  Mail, 
  Phone, 
  CheckCircle2, 
  Calendar 
} from 'lucide-react';

export const LeadsTab: React.FC = () => {
  const { leads, updateLeadStatus, deleteLead } = useData();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredLeads = leads.filter(l => 
    l.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    l.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    l.websiteType.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const openWhatsApp = (mobile: string, name: string, service: string) => {
    // clean phone number
    const cleanNumber = mobile.replace(/[^0-9]/g, '');
    const text = encodeURIComponent(`Hello ${name}, thank you for reaching out to WebSolverCafe regarding your ${service} project!`);
    window.open(`https://wa.me/${cleanNumber || '919999999999'}?text=${text}`, '_blank');
  };

  return (
    <div className="space-y-6">
      
      {/* Header & Search */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold text-white font-heading">
            Client Inquiries & Leads ({leads.length})
          </h3>
          <p className="text-xs text-slate-400">
            Real-time submissions captured from Hero and Contact forms.
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search leads..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#060F1A] border border-white/10 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-gold-400"
          />
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
        </div>
      </div>

      {/* Leads List */}
      {filteredLeads.length === 0 ? (
        <div className="p-12 text-center rounded-3xl bg-[#0B1F33]/50 border border-white/5 space-y-3">
          <Users className="w-10 h-10 text-slate-500 mx-auto" />
          <h4 className="text-sm font-bold text-white">No inquiries found</h4>
          <p className="text-xs text-slate-400">
            Submissions through the Hero Quick Quote and Contact forms will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredLeads.map((lead) => (
            <div
              key={lead.id}
              className="p-6 rounded-3xl bg-[#0B1F33]/90 border border-white/10 hover:border-gold-500/30 transition-all space-y-4 shadow-xl"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/5">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <h4 className="text-base font-bold text-white font-heading">{lead.name}</h4>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      lead.status === 'new' 
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        : lead.status === 'contacted'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : 'bg-slate-800 text-slate-400'
                    }`}>
                      {lead.status}
                    </span>
                  </div>
                  <p className="text-xs text-gold-400 font-medium">{lead.websiteType}</p>
                </div>

                <div className="flex items-center gap-2">
                  {/* Status Dropdown */}
                  <select
                    value={lead.status}
                    onChange={(e) => updateLeadStatus(lead.id, e.target.value as any)}
                    className="px-3 py-1.5 rounded-xl bg-[#060F1A] border border-white/10 text-xs text-slate-300 focus:outline-none focus:border-gold-400"
                  >
                    <option value="new">Mark as New</option>
                    <option value="contacted">Mark as Contacted</option>
                    <option value="archived">Mark as Archived</option>
                  </select>

                  {/* Direct WhatsApp Button */}
                  <button
                    onClick={() => openWhatsApp(lead.mobile, lead.name, lead.websiteType)}
                    className="p-2 rounded-xl bg-whatsapp-600/90 hover:bg-whatsapp-500 text-white transition-colors cursor-pointer"
                    title="Chat on WhatsApp"
                  >
                    <MessageCircle className="w-4 h-4 fill-white" />
                  </button>

                  {/* Delete Button */}
                  <button
                    onClick={() => {
                      if (confirm('Delete this inquiry permanently?')) {
                        deleteLead(lead.id);
                      }
                    }}
                    className="p-2 rounded-xl bg-red-950/40 border border-red-500/30 text-red-400 hover:bg-red-900/60 transition-colors cursor-pointer"
                    title="Delete Inquiry"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Lead Information Badges */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-300">
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[#060F1A]">
                  <Mail className="w-4 h-4 text-gold-400 shrink-0" />
                  <span className="truncate">{lead.email}</span>
                </div>
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[#060F1A]">
                  <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{lead.mobile}</span>
                </div>
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[#060F1A]">
                  <Clock className="w-4 h-4 text-blue-400 shrink-0" />
                  <span>Pref: <strong className="text-white">{lead.preferredContact}</strong></span>
                </div>
              </div>

              {/* Message Details */}
              {lead.businessDetails && (
                <div className="p-3.5 rounded-2xl bg-[#060F1A]/70 border border-white/5 text-xs text-slate-300 leading-relaxed">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">
                    Client Project Note
                  </span>
                  <p>{lead.businessDetails}</p>
                </div>
              )}

              <div className="text-[10px] text-slate-500 flex items-center gap-1.5">
                <Calendar className="w-3 h-3" />
                <span>Submitted at: {lead.createdAt}</span>
              </div>

            </div>
          ))}
        </div>
      )}

    </div>
  );
};
