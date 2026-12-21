import { useEffect, useState } from 'react';
import { Plus, Trash2, ArrowUp, ArrowDown, Film, Image as ImageIcon } from 'lucide-react';
import MediaPicker from '../../components/admin/MediaPicker';

const CATEGORIES = ['Grand Entry', 'Fog Effects', 'Fireworks & Pyro', 'Stage Effects', 'Special Entry', 'Lighting'];

export default function AdminGalleryPage({ mediaTypeFilter = 'image' }) {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({
    title: '',
    media_type: mediaTypeFilter,
    url: '',
    alt_text: '',
    category: 'Grand Entry',
    description: ''
  });
  const [pickerOpen, setPickerOpen] = useState(false);

  const load = () => {
    fetch('/api/admin/gallery')
      .then((r) => r.json())
      .then((res) => setItems((res.items || []).filter((i) => i.media_type === mediaTypeFilter)));
  };

  useEffect(() => {
    setForm((f) => ({ ...f, media_type: mediaTypeFilter }));
    load();
  }, [mediaTypeFilter]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.title || !form.url) return;
    await fetch('/api/admin/gallery', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, media_type: mediaTypeFilter })
    });
    setForm({ title: '', media_type: mediaTypeFilter, url: '', alt_text: '', category: 'Grand Entry', description: '' });
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm('Remove from gallery?')) return;
    await fetch(`/api/admin/gallery/${id}`, { method: 'DELETE' });
    load();
  };

  const moveItem = async (idx, dir) => {
    const next = [...items];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    setItems(next);
    await fetch('/api/admin/gallery/reorder', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderedIds: next.map((x) => x.id) })
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          {mediaTypeFilter === 'video' ? 'Video Management' : 'Gallery Management (Photos)'}
        </h1>
        <p className="text-sm text-slate-500">
          Upload, categorize, reorder, and manage public {mediaTypeFilter === 'video' ? 'videos' : 'photographs'}.
        </p>
      </div>

      <form onSubmit={handleAdd} className="bg-white border border-slate-200 p-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
        <div className="md:col-span-3">
          <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Title *</label>
          <input
            type="text"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Event moment title"
            className="w-full px-3 py-2 border border-slate-300 text-sm"
          />
        </div>
        <div className="md:col-span-3">
          <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Category</label>
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 text-sm"
          >
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="md:col-span-4">
          <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Media URL *</label>
          <div className="flex gap-2">
            <input
              type="text"
              required
              value={form.url}
              onChange={(e) => setForm({ ...form, url: e.target.value })}
              placeholder="Pick or upload file..."
              className="flex-1 px-3 py-2 border border-slate-300 text-sm"
            />
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="px-3 py-2 border border-slate-300 text-xs font-semibold inline-flex items-center gap-1"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Library</span>
            </button>
          </div>
        </div>
        <div className="md:col-span-2">
          <button type="submit" className="w-full py-2.5 bg-[#111215] text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-1.5">
            <Plus className="w-4 h-4" />
            <span>Add</span>
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.length === 0 ? (
          <div className="col-span-full bg-white border border-slate-200 p-10 text-center text-sm text-slate-500">
            No {mediaTypeFilter} items yet. Use the form above to add from Media Library or upload a new file.
          </div>
        ) : (
          items.map((item, idx) => (
            <div key={item.id} className="bg-white border border-slate-200 overflow-hidden flex flex-col">
              <div className="aspect-video bg-slate-900 relative">
                {item.media_type === 'video' ? (
                  <div className="w-full h-full flex items-center justify-center text-white">
                    <Film className="w-8 h-8 text-amber-400" />
                  </div>
                ) : (
                  <img src={item.url} alt={item.alt_text} className="w-full h-full object-cover" />
                )}
              </div>
              <div className="p-4 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[10px] uppercase tracking-wider text-[#9A7422] font-semibold">{item.category}</div>
                  <div className="font-semibold text-sm text-slate-900 truncate">{item.title}</div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button type="button" onClick={() => moveItem(idx, -1)} className="p-1 text-slate-500 hover:text-slate-900"><ArrowUp className="w-4 h-4" /></button>
                  <button type="button" onClick={() => moveItem(idx, 1)} className="p-1 text-slate-500 hover:text-slate-900"><ArrowDown className="w-4 h-4" /></button>
                  <button type="button" onClick={() => handleDelete(item.id)} className="p-1 text-slate-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <MediaPicker
        open={pickerOpen}
        acceptType={mediaTypeFilter}
        onClose={() => setPickerOpen(false)}
        onSelect={(item) => setForm({ ...form, url: item.url, alt_text: item.alt_text || form.title })}
      />
    </div>
  );
}
