import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { PortfolioItem } from '../../types';
import { 
  Plus, 
  Edit3, 
  Trash2, 
  X, 
  ExternalLink, 
  Smartphone, 
  TrendingUp, 
  Image as ImageIcon 
} from 'lucide-react';

export const PortfolioTab: React.FC = () => {
  const { portfolio, addProject, updateProject, deleteProject } = useData();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<PortfolioItem | null>(null);

  // Form state
  const [title, setTitle] = useState('');
  const [client, setClient] = useState('');
  const [category, setCategory] = useState<'web' | 'mobile' | 'ai' | 'enterprise'>('web');
  const [categoryLabel, setCategoryLabel] = useState('Custom Web Dev');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [playStoreUrl, setPlayStoreUrl] = useState('');
  const [results, setResults] = useState('');
  const [technologiesStr, setTechnologiesStr] = useState('');

  const openAddModal = () => {
    setEditingProject(null);
    setTitle('');
    setClient('');
    setCategory('web');
    setCategoryLabel('Custom Web Dev');
    setDescription('');
    setImage('https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1000&q=80');
    setLiveUrl('https://example.com');
    setPlayStoreUrl('');
    setResults('+150% Increase in User Engagement');
    setTechnologiesStr('React, Node.js, PostgreSQL, Tailwind');
    setModalOpen(true);
  };

  const openEditModal = (proj: PortfolioItem) => {
    setEditingProject(proj);
    setTitle(proj.title);
    setClient(proj.client);
    setCategory(proj.category);
    setCategoryLabel(proj.categoryLabel);
    setDescription(proj.description);
    setImage(proj.image);
    setLiveUrl(proj.liveUrl || '');
    setPlayStoreUrl(proj.playStoreUrl || '');
    setResults(proj.results);
    setTechnologiesStr(proj.technologies.join(', '));
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const technologies = technologiesStr.split(',').map(s => s.trim()).filter(Boolean);

    if (editingProject) {
      updateProject({
        ...editingProject,
        title,
        client,
        category,
        categoryLabel,
        description,
        image,
        liveUrl: liveUrl || undefined,
        playStoreUrl: playStoreUrl || undefined,
        results,
        technologies
      });
    } else {
      addProject({
        title,
        client,
        category,
        categoryLabel,
        description,
        image,
        liveUrl: liveUrl || undefined,
        playStoreUrl: playStoreUrl || undefined,
        results,
        technologies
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
            Portfolio Manager ({portfolio.length})
          </h3>
          <p className="text-xs text-slate-400">
            Showcase your completed case studies, apps, and client successes.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="btn-gold px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Project</span>
        </button>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {portfolio.map((proj) => (
          <div
            key={proj.id}
            className="rounded-3xl bg-[#0B1F33]/90 border border-white/10 hover:border-gold-500/30 overflow-hidden flex flex-col justify-between"
          >
            <div>
              <div className="relative aspect-[16/9] bg-slate-950">
                <img
                  src={proj.image}
                  alt={proj.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 left-3">
                  <span className="px-2.5 py-1 rounded-full bg-[#060F1A]/90 border border-gold-500/30 text-[10px] font-semibold text-gold-300">
                    {proj.categoryLabel}
                  </span>
                </div>
              </div>

              <div className="p-5 space-y-2.5">
                <div className="text-[11px] text-slate-400">
                  Client: <strong className="text-slate-200">{proj.client}</strong>
                </div>

                <h4 className="text-base font-bold text-white font-heading">{proj.title}</h4>

                <p className="text-xs text-slate-300 line-clamp-2">
                  {proj.description}
                </p>

                <div className="p-2 rounded-xl bg-[#060F1A] border border-gold-500/20 text-[11px] text-gold-300 font-semibold flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-gold-400 shrink-0" />
                  <span className="truncate">{proj.results}</span>
                </div>
              </div>
            </div>

            <div className="p-5 pt-0 border-t border-white/5 flex items-center justify-between gap-2 mt-2">
              <div className="flex items-center gap-1.5">
                {proj.liveUrl && (
                  <a
                    href={proj.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 rounded-xl bg-[#060F1A] text-slate-400 hover:text-white transition-colors"
                    title="Live Link"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                {proj.playStoreUrl && (
                  <a
                    href={proj.playStoreUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 rounded-xl bg-[#060F1A] text-emerald-400 hover:text-emerald-300 transition-colors"
                    title="Play Store Link"
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => openEditModal(proj)}
                  className="p-2 rounded-xl bg-[#060F1A] border border-white/10 text-slate-300 hover:text-gold-400 transition-colors cursor-pointer"
                  title="Edit Project"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => {
                    if (confirm(`Delete project "${proj.title}"?`)) {
                      deleteProject(proj.id);
                    }
                  }}
                  className="p-2 rounded-xl bg-red-950/40 border border-red-500/30 text-red-400 hover:bg-red-900/60 transition-colors cursor-pointer"
                  title="Delete Project"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

          </div>
        ))}
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xl animate-in fade-in duration-150">
          <div className="relative w-full max-w-xl rounded-3xl bg-[#0B1F33] border border-gold-500/30 p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto space-y-4">
            
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="text-xl font-bold text-white font-heading">
                {editingProject ? 'Edit Project' : 'Add New Project'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-xl bg-[#060F1A] text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Project Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Elite Motors Supercar Portal"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#060F1A] border border-white/10 text-white text-xs focus:outline-none focus:border-gold-400"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Client Name *</label>
                  <input
                    type="text"
                    required
                    value={client}
                    onChange={(e) => setClient(e.target.value)}
                    placeholder="e.g. Elite Motors Dubai"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#060F1A] border border-white/10 text-white text-xs focus:outline-none focus:border-gold-400"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Category Filter *</label>
                  <select
                    value={category}
                    onChange={(e) => {
                      const cat = e.target.value as any;
                      setCategory(cat);
                      if (cat === 'web') setCategoryLabel('Custom Web Dev');
                      if (cat === 'mobile') setCategoryLabel('Android & iOS');
                      if (cat === 'ai') setCategoryLabel('AI & Automation');
                      if (cat === 'enterprise') setCategoryLabel('Enterprise Platform');
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#060F1A] border border-white/10 text-white text-xs focus:outline-none focus:border-gold-400"
                  >
                    <option value="web">Web Development</option>
                    <option value="mobile">Mobile Apps</option>
                    <option value="ai">AI & Automation</option>
                    <option value="enterprise">Enterprise</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Description *</label>
                <textarea
                  rows={2}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Brief summary of what was built..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#060F1A] border border-white/10 text-white text-xs focus:outline-none focus:border-gold-400 resize-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Cover Image URL *</label>
                <input
                  type="url"
                  required
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#060F1A] border border-white/10 text-white text-xs focus:outline-none focus:border-gold-400"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Live Website URL</label>
                  <input
                    type="url"
                    value={liveUrl}
                    onChange={(e) => setLiveUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#060F1A] border border-white/10 text-white text-xs focus:outline-none focus:border-gold-400"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Play Store URL (Optional)</label>
                  <input
                    type="url"
                    value={playStoreUrl}
                    onChange={(e) => setPlayStoreUrl(e.target.value)}
                    placeholder="https://play.google.com/..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#060F1A] border border-white/10 text-white text-xs focus:outline-none focus:border-gold-400"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Measurable Result / KPI *</label>
                <input
                  type="text"
                  required
                  value={results}
                  onChange={(e) => setResults(e.target.value)}
                  placeholder="e.g. +180% Qualified VIP Inquiries in first 60 days"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#060F1A] border border-white/10 text-white text-xs focus:outline-none focus:border-gold-400"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Technologies (comma separated)</label>
                <input
                  type="text"
                  value={technologiesStr}
                  onChange={(e) => setTechnologiesStr(e.target.value)}
                  placeholder="Next.js, Tailwind, PostgreSQL, WhatsApp API"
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
                  Save Project
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
};
