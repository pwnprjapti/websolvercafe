import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { TestimonialItem } from '../../types';
import { Plus, Edit3, Trash2, X, Star, Quote } from 'lucide-react';

export const TestimonialsTab: React.FC = () => {
  const { testimonials, addTestimonial, updateTestimonial, deleteTestimonial } = useData();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<TestimonialItem | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [company, setCompany] = useState('');
  const [avatar, setAvatar] = useState('');
  const [content, setContent] = useState('');
  const [rating, setRating] = useState(5);

  const openAddModal = () => {
    setEditingItem(null);
    setName('');
    setRole('Founder & CEO');
    setCompany('Company Name');
    setAvatar('https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80');
    setContent('WebSolverCafe delivered our platform with exceptional quality, speed, and dedication.');
    setRating(5);
    setModalOpen(true);
  };

  const openEditModal = (t: TestimonialItem) => {
    setEditingItem(t);
    setName(t.name);
    setRole(t.role);
    setCompany(t.company);
    setAvatar(t.avatar);
    setContent(t.content);
    setRating(t.rating);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingItem) {
      updateTestimonial({
        ...editingItem,
        name,
        role,
        company,
        avatar,
        content,
        rating
      });
    } else {
      addTestimonial({
        name,
        role,
        company,
        avatar,
        content,
        rating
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
            Client Testimonials ({testimonials.length})
          </h3>
          <p className="text-xs text-slate-400">
            Manage client reviews, executive quotes, and ratings.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="btn-gold px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md"
        >
          <Plus className="w-4 h-4" />
          <span>Add Testimonial</span>
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {testimonials.map((t) => (
          <div
            key={t.id}
            className="p-6 rounded-3xl bg-[#0B1F33]/90 border border-white/10 hover:border-gold-500/30 transition-all flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1 text-gold-400">
                  {[...Array(t.rating)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-gold-400" />
                  ))}
                </div>
                <Quote className="w-5 h-5 text-gold-400/30" />
              </div>

              <p className="text-xs text-slate-300 italic leading-relaxed">
                "{t.content}"
              </p>
            </div>

            <div className="pt-4 border-t border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={t.avatar}
                  alt={t.name}
                  className="w-10 h-10 rounded-full object-cover border border-gold-500/40"
                />
                <div>
                  <h5 className="text-xs font-bold text-white">{t.name}</h5>
                  <p className="text-[10px] text-slate-400">{t.role}, {t.company}</p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => openEditModal(t)}
                  className="p-1.5 rounded-lg bg-[#060F1A] text-slate-300 hover:text-gold-400"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => {
                    if (confirm(`Delete testimonial from "${t.name}"?`)) {
                      deleteTestimonial(t.id);
                    }
                  }}
                  className="p-1.5 rounded-lg bg-red-950/40 text-red-400 hover:bg-red-900/60"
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
          <div className="relative w-full max-w-md rounded-3xl bg-[#0B1F33] border border-gold-500/30 p-6 sm:p-8 shadow-2xl space-y-4">
            
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="text-xl font-bold text-white font-heading">
                {editingItem ? 'Edit Testimonial' : 'Add Testimonial'}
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
                <label className="text-xs font-semibold text-slate-300">Client Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. David Sterling"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#060F1A] border border-white/10 text-white text-xs focus:outline-none focus:border-gold-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Role / Job Title</label>
                  <input
                    type="text"
                    required
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="e.g. Founder & CTO"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#060F1A] border border-white/10 text-white text-xs focus:outline-none focus:border-gold-400"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Company</label>
                  <input
                    type="text"
                    required
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="e.g. Acme Corp"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#060F1A] border border-white/10 text-white text-xs focus:outline-none focus:border-gold-400"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Avatar Image URL</label>
                <input
                  type="url"
                  required
                  value={avatar}
                  onChange={(e) => setAvatar(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#060F1A] border border-white/10 text-white text-xs focus:outline-none focus:border-gold-400"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Rating (Stars)</label>
                <select
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#060F1A] border border-white/10 text-white text-xs focus:outline-none focus:border-gold-400"
                >
                  <option value={5}>5 Stars (★★★★★)</option>
                  <option value={4}>4 Stars (★★★★☆)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Review Quote *</label>
                <textarea
                  rows={3}
                  required
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="What the client said..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#060F1A] border border-white/10 text-white text-xs focus:outline-none focus:border-gold-400 resize-none"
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
                  Save Testimonial
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
};
