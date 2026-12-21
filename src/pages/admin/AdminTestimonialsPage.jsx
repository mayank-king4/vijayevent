import { useEffect, useState } from 'react';
import { Plus, Trash2, Save } from 'lucide-react';

const EMPTY = { client_name: '', event_type: 'Wedding Grand Entry', event_city: 'Jaipur', quote: '', rating: 5, is_placeholder: false, is_visible: true };

export default function AdminTestimonialsPage() {
  const [items, setItems] = useState([]);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(EMPTY);

  const load = () => fetch('/api/admin/testimonials').then((r) => r.json()).then((res) => setItems(res.testimonials || []));
  useEffect(() => { load(); }, []);

  const save = async (e) => {
    e.preventDefault();
    const isNew = selected === 'new';
    await fetch(isNew ? '/api/admin/testimonials' : `/api/admin/testimonials/${selected}`, {
      method: isNew ? 'POST' : 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });
    setSelected(null);
    load();
  };

  const remove = async (id) => {
    if (!confirm('Delete testimonial?')) return;
    await fetch(`/api/admin/testimonials/${id}`, { method: 'DELETE' });
    if (selected === id) setSelected(null);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Testimonials Management</h1>
          <p className="text-sm text-slate-500">Add and manage verified client testimonials.</p>
        </div>
        <button type="button" onClick={() => { setSelected('new'); setForm(EMPTY); }} className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#111215] text-white text-xs font-semibold uppercase">
          <Plus className="w-4 h-4" /><span>Add Testimonial</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-slate-200 divide-y divide-slate-100">
          {items.map((t) => (
            <div key={t.id} className="p-4 flex items-center justify-between gap-3">
              <button type="button" onClick={() => { setSelected(t.id); setForm({ ...t }); }} className="text-left flex-1 min-w-0">
                <div className="font-semibold text-sm text-slate-900 truncate">{t.client_name}</div>
                <div className="text-xs text-slate-500">{t.event_type} • {t.event_city}</div>
              </button>
              <button type="button" onClick={() => remove(t.id)} className="p-1.5 text-slate-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
        </div>

        <div className="lg:col-span-7">
          {!selected ? (
            <div className="bg-white border border-slate-200 p-10 text-center text-sm text-slate-500">Select a testimonial to edit.</div>
          ) : (
            <form onSubmit={save} className="bg-white border border-slate-200 p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Client Name *</label>
                  <input type="text" required value={form.client_name} onChange={(e) => setForm({ ...form, client_name: e.target.value })} className="w-full px-3 py-2 border border-slate-300 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Event City</label>
                  <input type="text" value={form.event_city} onChange={(e) => setForm({ ...form, event_city: e.target.value })} className="w-full px-3 py-2 border border-slate-300 text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Event Type</label>
                <input type="text" value={form.event_type} onChange={(e) => setForm({ ...form, event_type: e.target.value })} className="w-full px-3 py-2 border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Quote *</label>
                <textarea rows={4} required value={form.quote} onChange={(e) => setForm({ ...form, quote: e.target.value })} className="w-full px-3 py-2 border border-slate-300 text-sm" />
              </div>
              <div className="flex gap-6">
                <label className="flex items-center gap-2 text-xs">
                  <input type="checkbox" checked={Boolean(form.is_visible)} onChange={(e) => setForm({ ...form, is_visible: e.target.checked })} />
                  <span>Visible</span>
                </label>
                <label className="flex items-center gap-2 text-xs">
                  <input type="checkbox" checked={Boolean(form.is_placeholder)} onChange={(e) => setForm({ ...form, is_placeholder: e.target.checked })} />
                  <span>Mark as Placeholder</span>
                </label>
              </div>
              <button type="submit" className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#111215] text-white text-xs font-semibold uppercase">
                <Save className="w-4 h-4" /><span>Save Testimonial</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
