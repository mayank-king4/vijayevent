import { useEffect, useState } from 'react';
import { Upload, Search, Trash2, RefreshCw, Film } from 'lucide-react';

export default function AdminMediaLibraryPage() {
  const [media, setMedia] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = () => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (category !== 'All') params.set('category', category);
    fetch(`/api/admin/media?${params.toString()}`)
      .then((r) => r.json())
      .then((res) => setMedia(res.media || []));
  };

  useEffect(() => { load(); }, [search, category]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('category', category === 'All' ? 'General' : category);
      const res = await fetch('/api/admin/media/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      setNotice(`Uploaded ${data.item.original_name}`);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleReplace = async (id, file) => {
    if (!file) return;
    setError('');
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch(`/api/admin/media/${id}/replace`, { method: 'POST', body: fd });
    const data = await res.json();
    if (!res.ok) return setError(data.error || 'Replace failed');
    setNotice('Media file replaced.');
    load();
  };

  const updateAlt = async (id, alt_text) => {
    await fetch(`/api/admin/media/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ alt_text })
    });
    setNotice('Alt text saved.');
  };

  const handleDelete = async (id) => {
    if (!confirm('Permanently delete this file from server storage?')) return;
    await fetch(`/api/admin/media/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Media Library</h1>
          <p className="text-sm text-slate-500">Upload, replace, organize, and manage images & videos stored on server disk.</p>
        </div>
        <label className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#111215] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer">
          <Upload className="w-4 h-4" />
          <span>{uploading ? 'Uploading...' : 'Upload Image / Video'}</span>
          <input type="file" className="hidden" accept="image/*,video/mp4,video/webm,video/quicktime" onChange={handleUpload} />
        </label>
      </div>

      {error && <div className="p-3 bg-red-50 border border-red-200 text-red-800 text-sm">{error}</div>}
      {notice && <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm">{notice}</div>}

      <div className="bg-white border border-slate-200 p-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by filename or alt text..."
            className="w-full pl-9 pr-3 py-2 border border-slate-300 text-sm"
          />
        </div>
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="px-3 py-2 border border-slate-300 text-sm">
          {['All', 'General', 'Grand Entry', 'Fog Effects', 'Fireworks', 'Stage Effects', 'Team'].map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {media.length === 0 ? (
          <div className="col-span-full bg-white border border-slate-200 p-12 text-center text-sm text-slate-500">
            No uploaded files yet. Click "Upload Image / Video" to add media.
          </div>
        ) : (
          media.map((m) => (
            <div key={m.id} className="bg-white border border-slate-200 overflow-hidden flex flex-col">
              <div className="aspect-video bg-slate-900 relative">
                {m.media_type === 'video' ? (
                  <div className="w-full h-full flex items-center justify-center text-white">
                    <Film className="w-8 h-8 text-amber-400" />
                  </div>
                ) : (
                  <img src={m.url} alt={m.alt_text} className="w-full h-full object-cover" />
                )}
              </div>
              <div className="p-4 space-y-3">
                <div className="text-xs font-semibold text-slate-900 truncate">{m.original_name}</div>
                <input
                  type="text"
                  defaultValue={m.alt_text}
                  onBlur={(e) => updateAlt(m.id, e.target.value)}
                  placeholder="Alt text for SEO..."
                  className="w-full px-2.5 py-1.5 border border-slate-200 text-xs"
                />
                <div className="flex items-center justify-between gap-2 pt-1">
                  <label className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 hover:text-slate-900 cursor-pointer">
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Replace</span>
                    <input type="file" className="hidden" accept="image/*,video/mp4,video/webm,video/quicktime" onChange={(e) => handleReplace(m.id, e.target.files?.[0])} />
                  </label>
                  <button type="button" onClick={() => handleDelete(m.id)} className="inline-flex items-center gap-1 text-xs text-red-600 hover:text-red-800">
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
