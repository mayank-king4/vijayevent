import { useEffect, useState } from 'react';
import { Plus, Trash2, Save, Image as ImageIcon } from 'lucide-react';
import MediaPicker from '../../components/admin/MediaPicker';

const EMPTY_SERVICE = {
  name: '',
  short_description: '',
  description: '',
  cover_image: '/uploads/placeholders/service-grand-entry.svg',
  video_url: '',
  safety_notes: '',
  is_available: true,
  is_featured: false
};

export default function AdminServicesPage() {
  const [services, setServices] = useState([]);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(EMPTY_SERVICE);
  const [pickerField, setPickerField] = useState(null);
  const [notice, setNotice] = useState('');

  const load = () => {
    fetch('/api/admin/services')
      .then((r) => r.json())
      .then((res) => setServices(res.services || []));
  };

  useEffect(() => {
    load();
  }, []);

  const editItem = (svc) => {
    setSelected(svc.id);
    setForm({ ...svc });
  };

  const startNew = () => {
    setSelected('new');
    setForm(EMPTY_SERVICE);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const isNew = selected === 'new';
    const url = isNew ? '/api/admin/services' : `/api/admin/services/${selected}`;
    const res = await fetch(url, {
      method: isNew ? 'POST' : 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });
    if (res.ok) {
      setNotice(isNew ? 'Service created.' : 'Service updated.');
      setSelected(null);
      load();
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this service?')) return;
    await fetch(`/api/admin/services/${id}`, { method: 'DELETE' });
    if (selected === id) setSelected(null);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Services Management</h1>
          <p className="text-sm text-slate-500">Manage all wedding entry & special effects offerings.</p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#111215] text-white text-xs font-semibold uppercase tracking-wider"
        >
          <Plus className="w-4 h-4" />
          <span>Add Service</span>
        </button>
      </div>

      {notice && <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm">{notice}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-slate-200 divide-y divide-slate-100">
          {services.map((s) => (
            <div key={s.id} className={`p-4 flex items-center justify-between gap-3 ${selected === s.id ? 'bg-amber-50/60' : ''}`}>
              <button type="button" onClick={() => editItem(s)} className="text-left flex-1 min-w-0">
                <div className="font-semibold text-sm text-slate-900 truncate">{s.name}</div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {s.is_available ? 'Available' : 'Hidden'} {s.is_featured ? '• Featured' : ''}
                </div>
              </button>
              <button type="button" onClick={() => handleDelete(s.id)} className="p-1.5 text-slate-400 hover:text-red-600">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <div className="lg:col-span-7">
          {!selected ? (
            <div className="bg-white border border-slate-200 p-10 text-center text-sm text-slate-500">
              Select a service to edit or click "Add Service".
            </div>
          ) : (
            <form onSubmit={handleSave} className="bg-white border border-slate-200 p-6 space-y-4">
              <h2 className="font-semibold text-slate-900">{selected === 'new' ? 'New Service' : 'Edit Service'}</h2>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Service Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Short Description</label>
                <textarea
                  rows={2}
                  value={form.short_description}
                  onChange={(e) => setForm({ ...form, short_description: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Full Description</label>
                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Cover Image</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={form.cover_image}
                    onChange={(e) => setForm({ ...form, cover_image: e.target.value })}
                    className="flex-1 px-3 py-2 border border-slate-300 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setPickerField('cover_image')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 border border-slate-300 text-xs font-semibold"
                  >
                    <ImageIcon className="w-4 h-4" />
                    <span>Browse</span>
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Video URL (Optional)</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={form.video_url || ''}
                    onChange={(e) => setForm({ ...form, video_url: e.target.value })}
                    className="flex-1 px-3 py-2 border border-slate-300 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setPickerField('video_url')}
                    className="px-3 py-2 border border-slate-300 text-xs font-semibold"
                  >
                    Pick Video
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Legal & Safety Requirements Note</label>
                <textarea
                  rows={2}
                  value={form.safety_notes || ''}
                  onChange={(e) => setForm({ ...form, safety_notes: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 text-sm"
                />
              </div>
              <div className="flex gap-6 pt-1">
                <label className="flex items-center gap-2 text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={Boolean(form.is_available)}
                    onChange={(e) => setForm({ ...form, is_available: e.target.checked })}
                  />
                  <span>Available on Website</span>
                </label>
                <label className="flex items-center gap-2 text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={Boolean(form.is_featured)}
                    onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                  />
                  <span>Featured on Homepage</span>
                </label>
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#111215] text-white text-xs font-semibold uppercase tracking-wider"
              >
                <Save className="w-4 h-4" />
                <span>Save Service</span>
              </button>
            </form>
          )}
        </div>
      </div>

      <MediaPicker
        open={Boolean(pickerField)}
        acceptType={pickerField === 'video_url' ? 'video' : 'image'}
        onClose={() => setPickerField(null)}
        onSelect={(item) => {
          if (pickerField) setForm({ ...form, [pickerField]: item.url });
        }}
      />
    </div>
  );
}
