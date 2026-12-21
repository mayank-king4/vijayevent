import { useEffect, useState } from 'react';
import { Save, ShieldCheck, KeyRound } from 'lucide-react';

export default function AdminProfileSecurityPage({ mode = 'profile', onProfileUpdate }) {
  const [profile, setProfile] = useState({ full_name: '', username: '', email: '', mobile_number: '' });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [logs, setLogs] = useState([]);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/admin/profile')
      .then((r) => r.json())
      .then((res) => {
        if (res.profile) setProfile(res.profile);
      });
    fetch('/api/admin/activity-logs')
      .then((r) => r.json())
      .then((res) => setLogs(res.logs || []));
  }, [mode]);

  const saveProfile = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    const res = await fetch('/api/admin/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profile)
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error || 'Update failed');
    setNotice('Admin profile updated.');
    if (onProfileUpdate) onProfileUpdate(data.profile);
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    const res = await fetch('/api/auth/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(passwords)
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error || 'Password change failed');
    setNotice('Password changed successfully.');
    setPasswords({ currentPassword: '', newPassword: '' });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {notice && <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm">{notice}</div>}
      {error && <div className="p-3 bg-red-50 border border-red-200 text-red-800 text-sm">{error}</div>}

      {mode === 'profile' ? (
        <form onSubmit={saveProfile} className="bg-white border border-slate-200 p-6 space-y-4">
          <h1 className="text-xl font-bold text-slate-900">Admin Profile</h1>
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Full Name</label>
            <input type="text" required value={profile.full_name} onChange={(e) => setProfile({ ...profile, full_name: e.target.value })} className="w-full px-3 py-2 border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Username</label>
            <input type="text" required value={profile.username} onChange={(e) => setProfile({ ...profile, username: e.target.value })} className="w-full px-3 py-2 border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Email (for Forgot Password)</label>
            <input type="email" required value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} className="w-full px-3 py-2 border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Recovery Mobile Number (for Forgot Password)</label>
            <input type="tel" value={profile.mobile_number || ''} onChange={(e) => setProfile({ ...profile, mobile_number: e.target.value })} placeholder="+91 98XXXXXXXX" className="w-full px-3 py-2 border border-slate-300 text-sm" />
          </div>
          <button type="submit" className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#111215] text-white text-xs font-semibold uppercase">
            <Save className="w-4 h-4" /><span>Save Profile</span>
          </button>
        </form>
      ) : (
        <div className="space-y-6">
          <form onSubmit={changePassword} className="bg-white border border-slate-200 p-6 space-y-4">
            <div className="flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-[#9A7422]" />
              <h1 className="text-xl font-bold text-slate-900">Change Password & Security</h1>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Current Password</label>
              <input type="password" required value={passwords.currentPassword} onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} className="w-full px-3 py-2 border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">New Password (min 8 chars)</label>
              <input type="password" required minLength={8} value={passwords.newPassword} onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} className="w-full px-3 py-2 border border-slate-300 text-sm" />
            </div>
            <button type="submit" className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#111215] text-white text-xs font-semibold uppercase">
              <ShieldCheck className="w-4 h-4" /><span>Update Password</span>
            </button>
          </form>

          <div className="bg-white border border-slate-200">
            <div className="px-5 py-4 border-b border-slate-200 font-semibold text-slate-900">Security & Activity Audit Log</div>
            <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
              {logs.map((l) => (
                <div key={l.id} className="px-5 py-3 text-xs flex justify-between gap-4">
                  <div>
                    <span className="font-semibold text-slate-900">{l.action}</span>{' '}
                    <span className="text-slate-600">— {l.details}</span>{' '}
                    <span className="text-slate-400">({l.admin_username})</span>
                  </div>
                  <span className="text-slate-400 shrink-0">{l.created_at}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
