import { useEffect, useState } from 'react';
import { Plus, Trash2, Save, Image as ImageIcon } from 'lucide-react';
import MediaPicker from '../../components/admin/MediaPicker';

const EMPTY = { name: '', role: '', bio: '', responsibilities: '', photo_url: '/uploads/placeholders/team-placeholder.svg', is_visible: true };

export default function AdminTeamPage() {
  const [members, setMembers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [pickerOpen, setPickerOpen] = useState(false);

  const load = () => fetch('/api/admin/team').then((r) => r.json()).then((res) => setMembers(res.members || []));
  useEffect(() => { load(); }, []);

  const save = async (e) => {
    e.preventDefault();
    const isNew = selected === 'new';
    await fetch(isNew ? '/api/admin/team' : `/api/admin/team/${selected}`, {
      method: isNew ? 'POST' : 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });
    setSelected(null);
    load();
  };

  const remove = async (id) => {
    if (!confirm('Remove team member?')) return;
    await fetch(`/api/admin/team/${id}`, { method: 'DELETE' });
    if (selected === id) setSelected(null);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Team Management</h1>
          <p className="text-sm text-slate-500">Edit team member profiles, photos, and roles.</p>
        </div>
        <button type="button" onClick={() => { setSelected('new'); setForm(EMPTY); }} className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#111215] text-white text-xs font-semibold uppercase">
          <Plus className="w-4 h-4" /><span>Add Member</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-slate-200 divide-y divide-slate-100">
          {members.map((m) => (
            <div key={m.id} className="p-4 flex items-center justify-between gap-3">
              <button type="button" onClick={() => { setSelected(m.id); setForm({ ...m }); }} className="text-left flex-1 min-w-0">
                <div className="font-semibold text-sm text-slate-900 truncate">{m.name}</div>
                <div className="text-xs text-slate-500">{m.role}</div>
              </button>
              <button type="button" onClick={() => remove(m.id)} className="p-1.5 text-slate-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
        </div>

        <div className="lg:col-span-7">
          {!selected ? (
            <div className="bg-white border border-slate-200 p-10 text-center text-sm text-slate-500">Select a team member to edit.</div>
          ) : (
            <form onSubmit={save} className="bg-white border border-slate-200 p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Name *</label>
                <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Role *</label>
                <input type="text" required value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="w-full px-3 py-2 border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Photo URL</label>
                <div className="flex gap-2">
                  <input type="text" value={form.photo_url} onChange={(e) => setForm({ ...form, photo_url: e.target.value })} className="flex-1 px-3 py-2 border border-slate-300 text-sm" />
                  <button type="button" onClick={() => setPickerOpen(true)} className="px-3 py-2 border border-slate-300 text-xs font-semibold inline-flex items-center gap-1"><ImageIcon className="w-4 h-4" /><span>Browse</span></button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Bio</label>
                <textarea rows={3} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} className="w-full px-3 py-2 border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Responsibilities</label>
                <textarea rows={2} value={form.responsibilities} onChange={(e) => setForm({ ...form, responsibilities: e.target.value })} className="w-full px-3 py-2 border border-slate-300 text-sm" />
              </div>
              <button type="submit" className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#111215] text-white text-xs font-semibold uppercase">
                <Save className="w-4 h-4" /><span>Save Member</span>
              </button>
            </form>
          )}
        </div>
      </div>

      <MediaPicker open={pickerOpen} acceptType="image" onClose={() => setPickerOpen(false)} onSelect={(item) => setForm({ ...form, photo_url: item.url })} />
    </div>
  );
}
