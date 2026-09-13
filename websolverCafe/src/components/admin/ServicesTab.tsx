import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { ServiceItem } from '../../types';
import { 
  Plus, 
  Edit3, 
  Trash2, 
  X, 
  Check, 
  Clock, 
  Layers,
  Globe,
  Sparkles 
} from 'lucide-react';

export const ServicesTab: React.FC = () => {
  const { services, addService, updateService, deleteService } = useData();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<ServiceItem | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [shortDesc, setShortDesc] = useState('');
  const [fullDesc, setFullDesc] = useState('');
  const [timeline, setTimeline] = useState('');
  const [iconName, setIconName] = useState('Code2');
  const [deliverablesStr, setDeliverablesStr] = useState('');
  const [featuresStr, setFeaturesStr] = useState('');
  const [techTagsStr, setTechTagsStr] = useState('');

  const openAddModal = () => {
    setEditingService(null);
    setTitle('');
    setSubtitle('');
    setShortDesc('');
    setFullDesc('');
    setTimeline('2 - 4 Weeks');
    setIconName('Code2');
    setDeliverablesStr('Custom Architecture, UI/UX Design, Full Stack Coding, QA Audit');
    setFeaturesStr('Sub-second speed, 100% Type-Safe, Multi-device responsive');
    setTechTagsStr('React, Node.js, TypeScript, Tailwind');
    setModalOpen(true);
  };

  const openEditModal = (service: ServiceItem) => {
    setEditingService(service);
    setTitle(service.title);
    setSubtitle(service.subtitle);
    setShortDesc(service.shortDesc);
    setFullDesc(service.fullDesc);
    setTimeline(service.timeline);
    setIconName(service.iconName);
    setDeliverablesStr(service.deliverables.join(', '));
    setFeaturesStr(service.features.join(', '));
    setTechTagsStr(service.techTags.join(', '));
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const deliverables = deliverablesStr.split(',').map(s => s.trim()).filter(Boolean);
    const features = featuresStr.split(',').map(s => s.trim()).filter(Boolean);
    const techTags = techTagsStr.split(',').map(s => s.trim()).filter(Boolean);
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    if (editingService) {
      updateService({
        ...editingService,
        title,
        subtitle,
        slug,
        shortDesc,
        fullDesc,
        timeline,
        iconName,
        deliverables,
        features,
        techTags
      });
    } else {
      addService({
        title,
        subtitle,
        slug,
        shortDesc,
        fullDesc,
        timeline,
        iconName,
        deliverables,
        features,
        techTags
      });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold text-white font-heading">
            Services Manager ({services.length})
          </h3>
          <p className="text-xs text-slate-400">
            Add, modify, or remove software capabilities displayed on the website.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="btn-gold px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Service</span>
        </button>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {services.map((service) => (
          <div
            key={service.id}
            className="p-6 rounded-3xl bg-[#0B1F33]/90 border border-white/10 hover:border-gold-500/30 transition-all flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gold-400 font-mono">
                  {service.timeline}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => openEditModal(service)}
                    className="p-2 rounded-xl bg-[#060F1A] border border-white/10 text-slate-300 hover:text-gold-400 transition-colors cursor-pointer"
                    title="Edit Service"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Delete service "${service.title}"?`)) {
                        deleteService(service.id);
                      }
                    }}
                    className="p-2 rounded-xl bg-red-950/40 border border-red-500/30 text-red-400 hover:bg-red-900/60 transition-colors cursor-pointer"
                    title="Delete Service"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div>
                <h4 className="text-lg font-bold text-white font-heading">{service.title}</h4>
                <p className="text-xs text-slate-400 mt-0.5">{service.subtitle}</p>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">
                {service.shortDesc}
              </p>

              {/* Deliverables snippet */}
              <div className="space-y-1 pt-2 border-t border-white/5">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                  Deliverables ({service.deliverables.length})
                </span>
                <div className="flex flex-wrap gap-1">
                  {service.deliverables.slice(0, 3).map((d, i) => (
                    <span key={i} className="text-[10px] px-2 py-0.5 rounded bg-[#060F1A] text-slate-300 border border-white/5">
                      {d}
                    </span>
                  ))}
                  {service.deliverables.length > 3 && (
                    <span className="text-[10px] px-2 py-0.5 rounded bg-[#060F1A] text-slate-400">
                      +{service.deliverables.length - 3} more
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-1 pt-2 border-t border-white/5">
              {service.techTags.map((tech, i) => (
                <span key={i} className="text-[9px] font-mono px-2 py-0.5 rounded bg-gold-500/10 text-gold-300 border border-gold-500/20">
                  {tech}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xl animate-in fade-in duration-150">
          <div className="relative w-full max-w-xl rounded-3xl bg-[#0B1F33] border border-gold-500/30 p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto space-y-5">
            
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="text-xl font-bold text-white font-heading">
                {editingService ? 'Edit Service' : 'Add New Service'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-xl bg-[#060F1A] text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Service Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. AI Agents & Automation"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#060F1A] border border-white/10 text-white text-xs focus:outline-none focus:border-gold-400"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Subtitle / Tagline *</label>
                  <input
                    type="text"
                    required
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    placeholder="e.g. Autonomous AI workflows"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#060F1A] border border-white/10 text-white text-xs focus:outline-none focus:border-gold-400"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Estimated Timeline *</label>
                  <input
                    type="text"
                    required
                    value={timeline}
                    onChange={(e) => setTimeline(e.target.value)}
                    placeholder="e.g. 3 - 6 Weeks"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#060F1A] border border-white/10 text-white text-xs focus:outline-none focus:border-gold-400"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Short Summary (Card Preview) *</label>
                <textarea
                  rows={2}
                  required
                  value={shortDesc}
                  onChange={(e) => setShortDesc(e.target.value)}
                  placeholder="Brief 1-2 sentence overview..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#060F1A] border border-white/10 text-white text-xs focus:outline-none focus:border-gold-400 resize-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Full Description (Detail Modal)</label>
                <textarea
                  rows={3}
                  value={fullDesc}
                  onChange={(e) => setFullDesc(e.target.value)}
                  placeholder="In-depth description of this service..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#060F1A] border border-white/10 text-white text-xs focus:outline-none focus:border-gold-400 resize-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">
                  Deliverables (comma separated)
                </label>
                <input
                  type="text"
                  value={deliverablesStr}
                  onChange={(e) => setDeliverablesStr(e.target.value)}
                  placeholder="Custom Themes, WooCommerce, API Setup, Speed Audit"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#060F1A] border border-white/10 text-white text-xs focus:outline-none focus:border-gold-400"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">
                  Key Features (comma separated)
                </label>
                <input
                  type="text"
                  value={featuresStr}
                  onChange={(e) => setFeaturesStr(e.target.value)}
                  placeholder="Sub-second speed, Mobile-first, Secure payment gateway"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#060F1A] border border-white/10 text-white text-xs focus:outline-none focus:border-gold-400"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">
                  Technologies (comma separated)
                </label>
                <input
                  type="text"
                  value={techTagsStr}
                  onChange={(e) => setTechTagsStr(e.target.value)}
                  placeholder="Python, LangChain, FastAPI, Docker"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#060F1A] border border-white/10 text-white text-xs focus:outline-none focus:border-gold-400"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-300 hover:bg-white/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-gold px-6 py-2.5 rounded-xl text-xs font-bold"
                >
                  Save Service
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
};
