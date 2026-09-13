import React, { useState } from 'react';
import { ShieldCheck, Lock, ArrowRight, ArrowLeft, KeyRound } from 'lucide-react';
import { useData } from '../../context/DataContext';

interface AdminLoginProps {
  onBackToSite: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onBackToSite }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const { login } = useData();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const success = login(password);
    if (!success) {
      setError(true);
    }
  };

  return (
    <div className="min-h-screen bg-[#060F1A] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Ambient background glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-gold-600/10 blur-[150px] rounded-full pointer-events-none" />

      <div className="relative w-full max-w-md rounded-3xl bg-[#0B1F33] border border-gold-500/30 p-8 shadow-2xl shadow-black/90 backdrop-blur-2xl space-y-6">
        
        <button
          onClick={onBackToSite}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-gold-400 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Live Website</span>
        </button>

        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-[#060F1A] border border-gold-500/30 flex items-center justify-center mx-auto text-gold-400 shadow-lg">
            <Lock className="w-7 h-7" />
          </div>

          <h2 className="text-2xl font-black text-white font-heading">
            Admin Control Center
          </h2>
          <p className="text-xs text-slate-400">
            Sign in to manage services, portfolio, client leads, and site settings.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4 pt-2">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
              <span>Admin Password</span>
              <span className="text-[10px] text-gold-400 font-mono">Default: admin123</span>
            </label>
            <div className="relative">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError(false);
                }}
                placeholder="Enter admin password..."
                className="w-full px-4 py-3 rounded-xl bg-[#060F1A] border border-white/10 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-gold-400 transition-colors pr-10"
              />
              <KeyRound className="w-4 h-4 text-slate-500 absolute right-3.5 top-3.5" />
            </div>
            {error && (
              <p className="text-[11px] text-red-400">Incorrect password. Please try again.</p>
            )}
          </div>

          <button
            type="submit"
            className="btn-gold w-full py-3.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow-lg"
          >
            <span>Access Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="p-3 rounded-xl bg-[#060F1A]/70 border border-white/5 text-[11px] text-slate-400 text-center flex items-center justify-center gap-2">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>Authorized Agency Personnel Only</span>
        </div>

      </div>
    </div>
  );
};
