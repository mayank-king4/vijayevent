import { useEffect, useState } from 'react';
import { Search, MessageCircle, Save, Trash2 } from 'lucide-react';

const STATUSES = ['New', 'Pending', 'Contacted', 'Confirmed', 'Completed', 'Cancelled'];

export default function AdminEnquiriesPage({ mode = 'enquiries' }) {
  const [rows, setRows] = useState([]);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState('');
  const [city, setCity] = useState('');
  const [date, setDate] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [editStatus, setEditStatus] = useState('New');
  const [editNotes, setEditNotes] = useState('');
  const [notice, setNotice] = useState('');

  const endpoint = mode === 'bookings' ? '/api/admin/bookings' : '/api/admin/enquiries';

  const load = () => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (city) params.set('city', city);
    if (date) params.set('date', date);
    if (statusFilter) params.set('status', statusFilter);
    fetch(`${endpoint}?${params.toString()}`)
      .then((r) => r.json())
      .then((res) => setRows(mode === 'bookings' ? res.bookings || [] : res.enquiries || []));
  };

  useEffect(() => {
    setSelected(null);
    load();
  }, [mode, search, city, date, statusFilter]);

  const selectRow = (r) => {
    setSelected(r);
    setEditStatus(r.status);
    setEditNotes(r.internal_notes || '');
  };

  const handleUpdate = async () => {
    if (!selected) return;
    await fetch(`${endpoint}/${selected.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: editStatus, internal_notes: editNotes })
    });
    setNotice('Status and internal notes updated.');
    load();
    setSelected((prev) => (prev ? { ...prev, status: editStatus, internal_notes: editNotes } : null));
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this enquiry record?')) return;
    await fetch(`/api/admin/enquiries/${id}`, { method: 'DELETE' });
    if (selected?.id === id) setSelected(null);
    load();
  };

  const waLink = (r) => {
    const num = String(r.whatsapp_number || r.mobile_number || '').replace(/[^\d]/g, '');
    const msg = encodeURIComponent(
      `Hello ${r.customer_name}, thank you for contacting VIJAY EVENT regarding your ${r.event_type || 'event'} in ${r.event_city || 'Rajasthan'}.`
    );
    return `https://wa.me/${num}?text=${msg}`;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          {mode === 'bookings' ? 'Booking Requests Management' : 'Enquiry Management'}
        </h1>
        <p className="text-sm text-slate-500">
          Review customer details, filter by city or date, update status, and contact clients via WhatsApp.
        </p>
      </div>

      {notice && <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm">{notice}</div>}

      <div className="bg-white border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, phone, venue..."
            className="w-full pl-9 pr-3 py-2 border border-slate-300 text-sm"
          />
        </div>
        <input
          type="text"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="Filter by city (e.g. Jaipur)"
          className="px-3 py-2 border border-slate-300 text-sm"
        />
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="px-3 py-2 border border-slate-300 text-sm"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 border border-slate-300 text-sm"
        >
          <option value="">All Statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 divide-y divide-slate-100">
          {rows.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">No records match your filters.</div>
          ) : (
            rows.map((r) => (
              <div
                key={r.id}
                onClick={() => selectRow(r)}
                className={`p-4 cursor-pointer flex items-center justify-between gap-4 hover:bg-slate-50 ${
                  selected?.id === r.id ? 'bg-amber-50/60 border-l-4 border-l-[#C9A24D]' : ''
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-slate-900">{r.customer_name}</span>
                    {r.booking_ref && <span className="text-[11px] font-mono text-[#9A7422]">{r.booking_ref}</span>}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {r.mobile_number} • {r.event_type || r.source} • {r.event_city || '—'} • {r.event_date || '—'}
                  </div>
                </div>
                <span className="px-2.5 py-1 text-[11px] font-semibold uppercase bg-slate-100 text-slate-800 shrink-0">
                  {r.status}
                </span>
              </div>
            ))
          )}
        </div>

        <div className="lg:col-span-5">
          {!selected ? (
            <div className="bg-white border border-slate-200 p-10 text-center text-sm text-slate-500">
              Select an item on the left to view full details and update status.
            </div>
          ) : (
            <div className="bg-white border border-slate-200 p-6 space-y-5">
              <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-3">
                <div>
                  <h2 className="font-bold text-lg text-slate-900">{selected.customer_name}</h2>
                  <div className="text-xs text-slate-500">Submitted: {selected.created_at}</div>
                </div>
                {mode === 'enquiries' && (
                  <button type="button" onClick={() => handleDelete(selected.id)} className="p-1.5 text-slate-400 hover:text-red-600">
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="space-y-2 text-sm">
                <div><strong>Mobile:</strong> {selected.mobile_number}</div>
                <div><strong>WhatsApp:</strong> {selected.whatsapp_number || selected.mobile_number}</div>
                {selected.email && <div><strong>Email:</strong> {selected.email}</div>}
                <div><strong>Event Type:</strong> {selected.event_type || '—'}</div>
                <div><strong>Event Date:</strong> {selected.event_date || '—'}</div>
                <div><strong>City:</strong> {selected.event_city || '—'}</div>
                <div><strong>Venue:</strong> {selected.venue_name || '—'}</div>
                <div>
                  <strong>Requested Services:</strong>{' '}
                  {(selected.required_services || selected.services || []).join(', ') || 'None specified'}
                </div>
                {selected.message && (
                  <div className="p-3 bg-slate-50 border border-slate-200 text-xs text-slate-700 mt-2">
                    {selected.message}
                  </div>
                )}
              </div>

              <div className="space-y-3 pt-3 border-t border-slate-200">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Status</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 text-sm"
                  >
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Internal Notes</label>
                  <textarea
                    rows={3}
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    placeholder="Add venue notes, quote discussed, or follow-up reminders..."
                    className="w-full px-3 py-2 border border-slate-300 text-sm"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleUpdate}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#111215] text-white text-xs font-semibold uppercase"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Update</span>
                  </button>
                  <a
                    href={waLink(selected)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#1B5E3A] text-white text-xs font-semibold uppercase"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp Customer</span>
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
