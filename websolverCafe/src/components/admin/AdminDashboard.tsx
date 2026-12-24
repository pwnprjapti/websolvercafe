import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { LeadsTab } from './LeadsTab';
import { ServicesTab } from './ServicesTab';
import { PortfolioTab } from './PortfolioTab';
import { MarketplaceTab } from './MarketplaceTab';
import { TestimonialsTab } from './TestimonialsTab';
import { SettingsTab } from './SettingsTab';
import { 
  Users, 
  Layers, 
  FolderGit2, 
  ShoppingBag,
  Star, 
  Settings, 
  ExternalLink, 
  LogOut, 
  Coffee,
  LucideIcon
} from 'lucide-react';

interface AdminDashboardProps {
  onBackToSite: () => void;
}

interface NavItem {
  id: 'leads' | 'services' | 'portfolio' | 'marketplace' | 'testimonials' | 'settings';
  label: string;
  count?: number;
  icon: LucideIcon;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onBackToSite }) => {
  const { leads, services, portfolio, marketplace, testimonials, logout } = useData();
  const [activeTab, setActiveTab] = useState<'leads' | 'services' | 'portfolio' | 'marketplace' | 'testimonials' | 'settings'>('leads');

  const navItems: NavItem[] = [
    { id: 'leads', label: 'Client Inquiries', count: leads.length, icon: Users },
    { id: 'marketplace', label: 'Marketplace Store', count: marketplace.length, icon: ShoppingBag },
    { id: 'services', label: 'Services Manager', count: services.length, icon: Layers },
    { id: 'portfolio', label: 'Portfolio Projects', count: portfolio.length, icon: FolderGit2 },
    { id: 'testimonials', label: 'Testimonials', count: testimonials.length, icon: Star },
    { id: 'settings', label: 'Site Customization', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#060F1A] text-slate-100 flex flex-col">
      
      {/* Top Admin Header Bar */}
      <header className="bg-[#0B1F33] border-b border-gold-500/20 px-4 sm:px-8 py-3.5 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-[#060F1A] border border-gold-500/30 flex items-center justify-center text-gold-400">
            <Coffee className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-black text-white font-heading flex items-center gap-1.5">
              <span>WebSolverCafe Control Panel</span>
              <span className="text-[9px] uppercase px-1.5 py-0.5 rounded bg-gold-500/20 text-gold-300 font-mono font-bold">
                Admin
              </span>
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onBackToSite}
            className="px-3.5 py-1.5 rounded-xl bg-[#060F1A] border border-white/10 text-xs font-semibold text-slate-200 hover:text-gold-400 hover:border-gold-500/30 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <span>View Live Site</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => {
              logout();
              onBackToSite();
            }}
            className="p-1.5 rounded-xl bg-red-950/40 border border-red-500/30 text-red-400 hover:bg-red-900/60 transition-colors cursor-pointer"
            title="Log Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Container */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        
        {/* Navigation Tabs Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-white/5 no-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'btn-gold shadow-md'
                    : 'bg-[#0B1F33]/80 border border-white/5 text-slate-300 hover:text-white hover:border-gold-500/20'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
                {item.count !== undefined && (
                  <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono ${
                    isActive ? 'bg-black/20 text-black' : 'bg-[#060F1A] text-gold-400'
                  }`}>
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div className="pt-2">
          {activeTab === 'leads' && <LeadsTab />}
          {activeTab === 'marketplace' && <MarketplaceTab />}
          {activeTab === 'services' && <ServicesTab />}
          {activeTab === 'portfolio' && <PortfolioTab />}
          {activeTab === 'testimonials' && <TestimonialsTab />}
          {activeTab === 'settings' && <SettingsTab />}
        </div>

      </div>

    </div>
  );
};
