import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { MarketplaceItem } from '../../types';
import { Plus, Trash2, Edit3, ShoppingBag, X } from 'lucide-react';

const CAT_LABELS: Record<MarketplaceItem['category'], string> = {
  script: 'Automation Script',
  software: 'Software & SaaS',
  bot: 'Bot & AI',
  template: 'Starter Template',
};

export const MarketplaceTab: React.FC = () => {
  const { marketplace, addMarketplaceItem, updateMarketplaceItem, deleteMarketplaceItem } = useData();

  const [editing, setEditing] = useState<MarketplaceItem | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<MarketplaceItem['category']>('script');
  const [price, setPrice] = useState('₹999');
  const [originalPrice, setOriginalPrice] = useState('');
  const [version, setVersion] = useState('v1.0');
  const [license, setLicense] = useState('Commercial License');
  const [shortDesc, setShortDesc] = useState('');
  const [featuresText, setFeaturesText] = useState('');
  const [techTagsText, setTechTagsText] = useState('');
  const [buyUrl, setBuyUrl] = useState('');
  const [demoUrl, setDemoUrl] = useState('');

  const resetForm = () => {
    setEditing(null);
    setTitle('');
    setCategory('script');
    setPrice('₹999');
    setOriginalPrice('');
    setVersion('v1.0');
    setLicense('Commercial License');
    setShortDesc('');
    setFeaturesText('');
    setTechTagsText('');
    setBuyUrl('');
    setDemoUrl('');
    setShowForm(false);
  };

  const openEdit = (item: MarketplaceItem) => {
    setEditing(item);
    setTitle(item.title);
    setCategory(item.category);
    setPrice(item.price);
    setOriginalPrice(item.originalPrice || '');
    setVersion(item.version);
    setLicense(item.license);
    setShortDesc(item.shortDesc);
    setFeaturesText(item.features.join('\n'));
    setTechTagsText(item.techTags.join(', '));
    setBuyUrl(item.buyUrl || '');
    setDemoUrl(item.demoUrl || '');
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: Omit<MarketplaceItem, 'id'> = {
      title: title.trim(),
      category,
      categoryLabel: CAT_LABELS[category],
      price: price.trim(),
      originalPrice: originalPrice.trim() || undefined,
      version: version.trim() || 'v1.0',
      license: license.trim() || 'Commercial License',
      shortDesc: shortDesc.trim(),
      features: featuresText.split('\n').map((s) => s.trim()).filter(Boolean),
      techTags: techTagsText.split(',').map((s) => s.trim()).filter(Boolean),
      buyUrl: buyUrl.trim() || undefined,
      demoUrl: demoUrl.trim() || undefined,
      featured: true,
    };

    if (editing) {
      updateMarketplaceItem({ ...payload, id: editing.id });
    } else {
      addMarketplaceItem(payload);
    }
    resetForm();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold text-white font-heading">
            Marketplace Scripts &amp; Software ({marketplace.length})
          </h3>
          <p className="text-xs text-slate-400">
            Add, edit, or remove scripts, bots, and software products sold on your portfolio.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Script / Software</span>
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="p-6 rounded-2xl bg-[#0B1F33] border border-blue-500/30 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-white">
              {editing ? `Edit: ${editing.title}` : 'Add New Marketplace Product'}
            </h4>
            <button type="button" onClick={resetForm} className="text-slate-400 hover:text-white cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Product Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Telegram Auto-Delivery Bot"
                className="w-full px-3.5 py-2 rounded-xl bg-[#060F1A] border border-white/10 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as MarketplaceItem['category'])}
                className="w-full px-3.5 py-2 rounded-xl bg-[#060F1A] border border-white/10 text-xs text-white"
              >
                <option value="script">Automation Script</option>
                <option value="software">Software &amp; SaaS</option>
                <option value="bot">Bot &amp; AI</option>
                <option value="template">Starter Template</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Price (e.g. ₹1,499 or $29)</label>
              <input
                type="text"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-[#060F1A] border border-white/10 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Original Price (optional strikethrough)</label>
              <input
                type="text"
                value={originalPrice}
                onChange={(e) => setOriginalPrice(e.target.value)}
                placeholder="e.g. ₹2,499"
                className="w-full px-3.5 py-2 rounded-xl bg-[#060F1A] border border-white/10 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Version</label>
              <input
                type="text"
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                placeholder="v1.0"
                className="w-full px-3.5 py-2 rounded-xl bg-[#060F1A] border border-white/10 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">License</label>
              <input
                type="text"
                value={license}
                onChange={(e) => setLicense(e.target.value)}
                placeholder="Commercial License"
                className="w-full px-3.5 py-2 rounded-xl bg-[#060F1A] border border-white/10 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Buy / Checkout Link (optional)</label>
              <input
                type="text"
                value={buyUrl}
                onChange={(e) => setBuyUrl(e.target.value)}
                placeholder="https://rzp.io/... or Gumroad link (blank = inquiry form)"
                className="w-full px-3.5 py-2 rounded-xl bg-[#060F1A] border border-white/10 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Live Demo Link (optional)</label>
              <input
                type="text"
                value={demoUrl}
                onChange={(e) => setDemoUrl(e.target.value)}
                placeholder="https://demo.pawan.dev"
                className="w-full px-3.5 py-2 rounded-xl bg-[#060F1A] border border-white/10 text-xs text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Short Description</label>
            <textarea
              rows={2}
              required
              value={shortDesc}
              onChange={(e) => setShortDesc(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-[#060F1A] border border-white/10 text-xs text-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Key Features (one per line)</label>
              <textarea
                rows={3}
                value={featuresText}
                onChange={(e) => setFeaturesText(e.target.value)}
                placeholder="Instant delivery&#10;Admin panel included"
                className="w-full px-3.5 py-2 rounded-xl bg-[#060F1A] border border-white/10 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Tech Tags (comma separated)</label>
              <textarea
                rows={3}
                value={techTagsText}
                onChange={(e) => setTechTagsText(e.target.value)}
                placeholder="Python, Node.js, React"
                className="w-full px-3.5 py-2 rounded-xl bg-[#060F1A] border border-white/10 text-xs text-white"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={resetForm} className="px-4 py-2 rounded-xl bg-white/5 text-xs text-slate-300 cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-bold text-white cursor-pointer">
              {editing ? 'Save Changes' : 'Add Product'}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {marketplace.map((item) => (
          <div key={item.id} className="p-5 rounded-2xl bg-[#0B1F33]/80 border border-white/10 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-blue-400">
                  <ShoppingBag className="w-3.5 h-3.5" />
                  {item.categoryLabel} • {item.version}
                </span>
                <span className="text-sm font-extrabold text-white">
                  {item.price}
                  {item.originalPrice && (
                    <span className="ml-1.5 text-xs font-normal text-slate-400 line-through">
                      {item.originalPrice}
                    </span>
                  )}
                </span>
              </div>
              <h4 className="text-sm font-bold text-white mb-1">{item.title}</h4>
              <p className="text-xs text-slate-400 line-clamp-2">{item.shortDesc}</p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => openEdit(item)}
                className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-200 flex items-center gap-1 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => deleteMarketplaceItem(item.id)}
                className="px-3 py-1.5 rounded-lg bg-red-950/50 hover:bg-red-900/60 text-xs font-semibold text-red-400 flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
