import { useEffect, useState } from 'react';
import { X, Upload, Search, Film } from 'lucide-react';

export default function MediaPicker({ open, onClose, onSelect, acceptType = 'all' }) {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const loadMedia = () => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (acceptType !== 'all') params.set('type', acceptType);
    fetch(`/api/admin/media?${params.toString()}`)
      .then((r) => r.json())
      .then((res) => setItems(res.media || []));
  };

  useEffect(() => {
    if (open) loadMedia();
  }, [open, search, acceptType]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('category', 'General');
      const res = await fetch('/api/admin/media/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      loadMedia();
      onSelect(data.item);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-4xl max-h-[85vh] flex flex-col border border-slate-200 shadow-2xl">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-semibold text-slate-900">Select or Upload Media</h3>
          <button type="button" onClick={onClose} className="p-1.5 text-slate-500 hover:text-slate-900">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search uploaded media..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 bg-white"
            />
          </div>
          <label className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 text-white text-xs font-semibold uppercase tracking-wider cursor-pointer hover:bg-slate-800">
            <Upload className="w-4 h-4" />
            <span>{uploading ? 'Uploading...' : 'Upload New File'}</span>
            <input type="file" className="hidden" accept="image/*,video/mp4,video/webm,video/quicktime" onChange={handleUpload} />
          </label>
        </div>

        {error && <div className="px-6 py-2 bg-red-50 text-red-700 text-xs">{error}</div>}

        <div className="p-6 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {items.length === 0 ? (
            <div className="col-span-full py-12 text-center text-sm text-slate-500">
              No uploaded media yet. Use "Upload New File" above.
            </div>
          ) : (
            items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelect(item);
                  onClose();
                }}
                className="text-left border border-slate-200 hover:border-amber-600 bg-slate-50 overflow-hidden group"
              >
                <div className="aspect-video bg-slate-900 relative overflow-hidden">
                  {item.media_type === 'video' ? (
                    <div className="w-full h-full flex items-center justify-center text-white">
                      <Film className="w-8 h-8 text-amber-400" />
                    </div>
                  ) : (
                    <img src={item.url} alt={item.alt_text} className="w-full h-full object-cover" />
                  )}
                </div>
                <div className="p-2 text-xs truncate font-medium text-slate-700">{item.original_name}</div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
