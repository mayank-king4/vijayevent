import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Inbox, CalendarCheck, Clock, CheckCircle2, Sparkles } from 'lucide-react';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/dashboard')
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-sm text-slate-500">Loading dashboard metrics...</div>;

  const s = data?.stats || {};
  const cards = [
    { label: 'Total Enquiries', value: s.totalEnquiries ?? 0, icon: Inbox, to: '/admin/enquiries' },
    { label: 'New Enquiries', value: s.newEnquiries ?? 0, icon: Sparkles, to: '/admin/enquiries' },
    { label: 'Total Booking Requests', value: s.totalBookings ?? 0, icon: CalendarCheck, to: '/admin/bookings' },
    { label: 'Pending Bookings', value: s.pendingBookings ?? 0, icon: Clock, to: '/admin/bookings' },
    { label: 'Confirmed Bookings', value: s.confirmedBookings ?? 0, icon: CheckCircle2, to: '/admin/bookings' }
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard Overview</h1>
        <p className="text-sm text-slate-500 mt-1">Real-time enquiries, booking requests, and CMS activity.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.label}
              to={c.to}
              className="bg-white border border-slate-200 p-5 hover:border-slate-400 transition-colors"
            >
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-semibold uppercase tracking-wider">{c.label}</span>
                <Icon className="w-4 h-4 text-[#9A7422]" />
              </div>
              <div className="text-3xl font-bold text-slate-900 mt-3">{c.value}</div>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">Recent Enquiries</h2>
            <Link to="/admin/enquiries" className="text-xs font-semibold text-[#9A7422] hover:underline">
              View All
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {(data?.recentEnquiries || []).length === 0 ? (
              <div className="p-6 text-sm text-slate-500">No enquiries submitted yet.</div>
            ) : (
              data.recentEnquiries.map((e) => (
                <div key={e.id} className="px-5 py-3.5 flex items-center justify-between gap-4 text-sm">
                  <div>
                    <div className="font-semibold text-slate-900">{e.customer_name}</div>
                    <div className="text-xs text-slate-500">
                      {e.event_type || 'General Enquiry'} • {e.event_city || 'Rajasthan'} • {e.event_date || 'No date'}
                    </div>
                  </div>
                  <span className="px-2.5 py-1 text-[11px] font-semibold uppercase bg-slate-100 text-slate-700">
                    {e.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white border border-slate-200">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">Recent Activity</h2>
            <Link to="/admin/security" className="text-xs font-semibold text-[#9A7422] hover:underline">
              Security Logs
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {(data?.recentActivity || []).length === 0 ? (
              <div className="p-6 text-sm text-slate-500">No activity recorded yet.</div>
            ) : (
              data.recentActivity.map((a) => (
                <div key={a.id} className="px-5 py-3 text-xs flex items-start justify-between gap-3">
                  <div>
                    <span className="font-semibold text-slate-800">{a.action}</span>{' '}
                    <span className="text-slate-600">— {a.details}</span>
                    <div className="text-slate-400 mt-0.5">by {a.admin_username}</div>
                  </div>
                  <span className="text-slate-400 shrink-0">{a.created_at}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
