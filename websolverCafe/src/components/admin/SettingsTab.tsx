import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { 
  Save, 
  RotateCcw, 
  KeyRound, 
  MessageCircle, 
  Mail, 
  MapPin, 
  CheckCircle2, 
  AlertTriangle 
} from 'lucide-react';

export const SettingsTab: React.FC = () => {
  const { 
    siteSettings, 
    updateSettings, 
    stats, 
    updateStats, 
    updateAdminPassword, 
    resetDefaults 
  } = useData();

  // Settings State
  const [whatsapp, setWhatsapp] = useState(siteSettings.whatsappNumber);
  const [email, setEmail] = useState(siteSettings.contactEmail);
  const [address, setAddress] = useState(siteSettings.officeAddress);
  const [companyName, setCompanyName] = useState(siteSettings.companyName);
  
  // Stats State
  const [projectsCount, setProjectsCount] = useState(stats[0]?.value || '150+');
  const [satisfaction, setSatisfaction] = useState(stats[1]?.value || '98%');
  const [experience, setExperience] = useState(stats[2]?.value || '8+');
  const [teamMembers, setTeamMembers] = useState(stats[3]?.value || '25+');

  // Password State
  const [newPassword, setNewPassword] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [settingsSuccess, setSettingsSuccess] = useState(false);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      whatsappNumber: whatsapp,
      contactEmail: email,
      officeAddress: address,
      companyName
    });

    updateStats([
      { label: 'Projects Delivered', value: projectsCount, desc: 'Across 14+ global industries' },
      { label: 'Happy Clients', value: satisfaction, desc: 'Long-term recurring partnerships' },
      { label: 'Years Experience', value: experience, desc: 'Proven digital engineering expertise' },
      { label: 'Team Members', value: teamMembers, desc: 'Senior engineers, designers & AI leads' },
    ]);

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

  return (
    <div className="space-y-8 max-w-4xl">
      
      <div>
        <h3 className="text-xl font-bold text-white font-heading">
          Site Settings & Agency Information
        </h3>
        <p className="text-xs text-slate-400">
          Changes made here reflect immediately across all pages, buttons, and contact forms.
        </p>
      </div>

      {/* Main Agency Settings Form */}
      <form onSubmit={handleSaveSettings} className="p-6 sm:p-8 rounded-3xl bg-[#0B1F33]/90 border border-white/10 space-y-6">
        <h4 className="text-sm font-bold text-gold-400 uppercase tracking-wider">
          Contact Channels & Location
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <MessageCircle className="w-3.5 h-3.5 text-whatsapp-500" />
              <span>WhatsApp Number (Country Code + Digits) *</span>
            </label>
            <input
              type="text"
              required
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="e.g. 919999999999"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#060F1A] border border-white/10 text-white text-xs focus:outline-none focus:border-gold-400 font-mono"
            />
            <p className="text-[10px] text-slate-400">
              All "WhatsApp Us" and chat buttons will link directly to this number.
            </p>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-gold-400" />
              <span>Contact Email *</span>
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="contact@websolvercafe.com"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#060F1A] border border-white/10 text-white text-xs focus:outline-none focus:border-gold-400"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-emerald-400" />
            <span>Registered Office Address *</span>
          </label>
          <input
            type="text"
            required
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Office address..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#060F1A] border border-white/10 text-white text-xs focus:outline-none focus:border-gold-400"
          />
        </div>

        <div className="pt-4 border-t border-white/5 space-y-4">
          <h4 className="text-sm font-bold text-gold-400 uppercase tracking-wider">
            Agency Key Metric Counters (Displayed in Stats Bar)
          </h4>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="space-y-1">
              <label className="text-[11px] text-slate-400">Projects Delivered</label>
              <input
                type="text"
                value={projectsCount}
                onChange={(e) => setProjectsCount(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#060F1A] border border-white/10 text-white text-xs font-bold text-center"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] text-slate-400">Happy Clients %</label>
              <input
                type="text"
                value={satisfaction}
                onChange={(e) => setSatisfaction(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#060F1A] border border-white/10 text-white text-xs font-bold text-center"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] text-slate-400">Years Experience</label>
              <input
                type="text"
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#060F1A] border border-white/10 text-white text-xs font-bold text-center"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] text-slate-400">Team Members</label>
              <input
                type="text"
                value={teamMembers}
                onChange={(e) => setTeamMembers(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#060F1A] border border-white/10 text-white text-xs font-bold text-center"
              />
            </div>
          </div>
        </div>

        <div className="pt-2 flex items-center justify-between">
          {settingsSuccess && (
            <span className="text-xs text-emerald-400 flex items-center gap-1.5 font-medium">
              <CheckCircle2 className="w-4 h-4" /> Settings updated successfully!
            </span>
          )}
          <button
            type="submit"
            className="btn-gold px-6 py-2.5 rounded-xl text-xs font-bold ml-auto flex items-center gap-2 cursor-pointer shadow-md"
          >
            <Save className="w-4 h-4" />
            <span>Save All Changes</span>
          </button>
        </div>
      </form>

      {/* Change Password Card */}
      <form onSubmit={handleUpdatePassword} className="p-6 sm:p-8 rounded-3xl bg-[#0B1F33]/90 border border-white/10 space-y-4">
        <div className="flex items-center gap-2">
          <KeyRound className="w-4 h-4 text-gold-400" />
          <h4 className="text-sm font-bold text-white font-heading">
            Change Admin Password
          </h4>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3">
          <input
            type="password"
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Enter new admin password..."
            className="w-full sm:w-80 px-3.5 py-2.5 rounded-xl bg-[#060F1A] border border-white/10 text-white text-xs focus:outline-none focus:border-gold-400"
          />

          <button
            type="submit"
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-[#060F1A] hover:bg-white/10 border border-white/10 transition-colors cursor-pointer"
          >
            Update Password
          </button>

          {passwordSuccess && (
            <span className="text-xs text-emerald-400 flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" /> Password updated!
            </span>
          )}
        </div>
      </form>

      {/* Factory Reset Danger Zone */}
      <div className="p-6 rounded-3xl bg-red-950/20 border border-red-500/20 space-y-3">
        <div className="flex items-center gap-2 text-red-400 font-bold text-sm">
          <AlertTriangle className="w-4 h-4" />
          <span>Reset to Factory Defaults</span>
        </div>
        <p className="text-xs text-slate-400 leading-relaxed">
          If you ever want to reset all services, portfolio items, and settings back to the original sample data, click below.
        </p>
        <button
          type="button"
          onClick={() => {
            if (confirm('Are you sure you want to reset all website data back to defaults?')) {
              resetDefaults();
              alert('Website data reset to factory defaults!');
              window.location.reload();
            }
          }}
          className="px-4 py-2 rounded-xl text-xs font-semibold text-red-400 bg-red-950/40 border border-red-500/40 hover:bg-red-900/40 transition-colors cursor-pointer flex items-center gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset All Data</span>
        </button>
      </div>

    </div>
  );
};
