import { useEffect, useState } from 'react';
import { Save, Plus, Trash2, Image as ImageIcon } from 'lucide-react';
import MediaPicker from '../../components/admin/MediaPicker';

export default function AdminSettingsPage({ section }) {
  const [settings, setSettings] = useState({});
  const [socialLinks, setSocialLinks] = useState([]);
  const [navItems, setNavItems] = useState([]);
  const [pages, setPages] = useState([]);
  const [newSocial, setNewSocial] = useState({ platform: 'Instagram', label: 'Instagram', url: '' });
  const [newNav, setNewNav] = useState({ label: '', path: '', location: 'header', is_external: false });
  const [pickerTarget, setPickerTarget] = useState(null);
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(true);

  const loadAll = async () => {
    setLoading(true);
    const [sRes, socRes, navRes, pRes] = await Promise.all([
      fetch('/api/admin/settings').then((r) => r.json()),
      fetch('/api/admin/social').then((r) => r.json()),
      fetch('/api/admin/navigation').then((r) => r.json()),
      fetch('/api/admin/pages').then((r) => r.json())
    ]);
    const mapped = {};
    for (const [k, v] of Object.entries(sRes.settings || {})) {
      mapped[k] = v.draft || v.value || {};
    }
    setSettings(mapped);
    setSocialLinks(socRes.links || []);
    setNavItems(navRes.items || []);
    setPages(pRes.pages || []);
    setLoading(false);
  };

  useEffect(() => {
    setNotice('');
    loadAll();
  }, [section]);

  const updateKey = (key, field, value) => {
    setSettings((prev) => ({
      ...prev,
      [key]: { ...(prev[key] || {}), [field]: value }
    }));
  };

  const saveKey = async (key, publish = true) => {
    await fetch(`/api/admin/settings/${key}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ data: settings[key], publish, category: key })
    });
    setNotice(publish ? 'Settings saved and published.' : 'Draft saved.');
  };

  if (loading) return <div className="text-sm text-slate-500">Loading settings...</div>;

  const wa = settings.whatsapp || {};
  const contact = settings.contact || {};
  const header = settings.header || {};
  const footer = settings.footer || {};
  const appearance = settings.appearance || {};
  const seoGlobal = settings.seo_global || {};

  return (
    <div className="space-y-6 max-w-4xl">
      {notice && <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm">{notice}</div>}

      {section === 'whatsapp' && (
        <div className="bg-white border border-slate-200 p-6 space-y-5">
          <h1 className="text-xl font-bold text-slate-900">WhatsApp Settings</h1>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={wa.enabled !== false} onChange={(e) => updateKey('whatsapp', 'enabled', e.target.checked)} />
            <span>Enable Floating WhatsApp Button on Public Website</span>
          </label>
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">WhatsApp Number (digits with country code, e.g. 919829012345)</label>
            <input type="text" value={wa.number || ''} onChange={(e) => updateKey('whatsapp', 'number', e.target.value)} className="w-full px-3 py-2 border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Button Label</label>
            <input type="text" value={wa.buttonLabel || ''} onChange={(e) => updateKey('whatsapp', 'buttonLabel', e.target.value)} className="w-full px-3 py-2 border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Pre-filled Enquiry Message</label>
            <textarea rows={3} value={wa.defaultMessage || ''} onChange={(e) => updateKey('whatsapp', 'defaultMessage', e.target.value)} className="w-full px-3 py-2 border border-slate-300 text-sm" />
          </div>
          <button type="button" onClick={() => saveKey('whatsapp', true)} className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#111215] text-white text-xs font-semibold uppercase">
            <Save className="w-4 h-4" /><span>Save & Publish</span>
          </button>
        </div>
      )}

      {section === 'contact' && (
        <div className="bg-white border border-slate-200 p-6 space-y-4">
          <h1 className="text-xl font-bold text-slate-900">Contact Information</h1>
          {[
            ['phone', 'Business Phone'],
            ['whatsapp', 'Display WhatsApp Number'],
            ['email', 'Business Email'],
            ['address', 'Business Address'],
            ['serviceRegion', 'Rajasthan Service Coverage Text'],
            ['workingHours', 'Working Hours']
          ].map(([k, label]) => (
            <div key={k}>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">{label}</label>
              <input type="text" value={contact[k] || ''} onChange={(e) => updateKey('contact', k, e.target.value)} className="w-full px-3 py-2 border border-slate-300 text-sm" />
            </div>
          ))}
          <button type="button" onClick={() => saveKey('contact', true)} className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#111215] text-white text-xs font-semibold uppercase">
            <Save className="w-4 h-4" /><span>Save & Publish</span>
          </button>
        </div>
      )}

      {section === 'social' && (
        <div className="bg-white border border-slate-200 p-6 space-y-6">
          <h1 className="text-xl font-bold text-slate-900">Social Media Settings</h1>
          <div className="divide-y divide-slate-100 border border-slate-200">
            {socialLinks.map((s) => (
              <div key={s.id} className="p-3.5 flex items-center justify-between gap-3 text-sm">
                <div>
                  <span className="font-semibold">{s.label}</span>{' '}
                  <span className="text-slate-500 text-xs">({s.url})</span>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch(`/api/admin/social/${s.id}`, { method: 'DELETE' });
                    loadAll();
                  }}
                  className="text-red-600 p-1"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await fetch('/api/admin/social', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newSocial)
              });
              setNewSocial({ platform: 'Instagram', label: 'Instagram', url: '' });
              loadAll();
            }}
            className="grid grid-cols-1 sm:grid-cols-3 gap-3"
          >
            <input type="text" required value={newSocial.label} onChange={(e) => setNewSocial({ ...newSocial, platform: e.target.value, label: e.target.value })} placeholder="Platform (e.g. Instagram)" className="px-3 py-2 border border-slate-300 text-sm" />
            <input type="url" required value={newSocial.url} onChange={(e) => setNewSocial({ ...newSocial, url: e.target.value })} placeholder="https://..." className="px-3 py-2 border border-slate-300 text-sm" />
            <button type="submit" className="inline-flex items-center justify-center gap-1.5 bg-[#111215] text-white text-xs font-semibold uppercase py-2">
              <Plus className="w-4 h-4" /><span>Add Link</span>
            </button>
          </form>
        </div>
      )}

      {section === 'header' && (
        <div className="bg-white border border-slate-200 p-6 space-y-4">
          <h1 className="text-xl font-bold text-slate-900">Header Management</h1>
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Brand Name</label>
            <input type="text" value={header.brandName || ''} onChange={(e) => updateKey('header', 'brandName', e.target.value)} className="w-full px-3 py-2 border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Tagline</label>
            <input type="text" value={header.tagline || ''} onChange={(e) => updateKey('header', 'tagline', e.target.value)} className="w-full px-3 py-2 border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Logo Image URL (optional)</label>
            <div className="flex gap-2">
              <input type="text" value={header.logoUrl || ''} onChange={(e) => updateKey('header', 'logoUrl', e.target.value)} className="flex-1 px-3 py-2 border border-slate-300 text-sm" />
              <button type="button" onClick={() => setPickerTarget('headerLogo')} className="px-3 py-2 border border-slate-300 text-xs font-semibold inline-flex items-center gap-1">
                <ImageIcon className="w-4 h-4" /><span>Pick</span>
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">CTA Button Label</label>
              <input type="text" value={header.ctaLabel || ''} onChange={(e) => updateKey('header', 'ctaLabel', e.target.value)} className="w-full px-3 py-2 border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">CTA Button Path</label>
              <input type="text" value={header.ctaPath || ''} onChange={(e) => updateKey('header', 'ctaPath', e.target.value)} className="w-full px-3 py-2 border border-slate-300 text-sm" />
            </div>
          </div>
          <button type="button" onClick={() => saveKey('header', true)} className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#111215] text-white text-xs font-semibold uppercase">
            <Save className="w-4 h-4" /><span>Save & Publish</span>
          </button>
        </div>
      )}

      {section === 'footer' && (
        <div className="bg-white border border-slate-200 p-6 space-y-4">
          <h1 className="text-xl font-bold text-slate-900">Footer Management</h1>
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Footer Brand Description</label>
            <textarea rows={3} value={footer.brandDescription || ''} onChange={(e) => updateKey('footer', 'brandDescription', e.target.value)} className="w-full px-3 py-2 border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Copyright Text</label>
            <input type="text" value={footer.copyrightText || ''} onChange={(e) => updateKey('footer', 'copyrightText', e.target.value)} className="w-full px-3 py-2 border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Legal & Safety Notice</label>
            <textarea rows={2} value={footer.legalNotice || ''} onChange={(e) => updateKey('footer', 'legalNotice', e.target.value)} className="w-full px-3 py-2 border border-slate-300 text-sm" />
          </div>
          <button type="button" onClick={() => saveKey('footer', true)} className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#111215] text-white text-xs font-semibold uppercase">
            <Save className="w-4 h-4" /><span>Save & Publish</span>
          </button>
        </div>
      )}

      {section === 'navigation' && (
        <div className="bg-white border border-slate-200 p-6 space-y-6">
          <h1 className="text-xl font-bold text-slate-900">Navigation Management</h1>
          <div className="divide-y divide-slate-100 border border-slate-200">
            {navItems.map((n) => (
              <div key={n.id} className="p-3.5 flex items-center justify-between gap-3 text-sm">
                <div>
                  <span className="text-[10px] uppercase font-semibold px-2 py-0.5 bg-slate-100 mr-2">{n.location}</span>
                  <span className="font-semibold">{n.label}</span> <span className="text-slate-500 text-xs">({n.path})</span>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch(`/api/admin/navigation/${n.id}`, { method: 'DELETE' });
                    loadAll();
                  }}
                  className="text-red-600 p-1"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await fetch('/api/admin/navigation', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newNav)
              });
              setNewNav({ label: '', path: '', location: 'header', is_external: false });
              loadAll();
            }}
            className="grid grid-cols-1 sm:grid-cols-4 gap-3"
          >
            <input type="text" required value={newNav.label} onChange={(e) => setNewNav({ ...newNav, label: e.target.value })} placeholder="Label" className="px-3 py-2 border border-slate-300 text-sm" />
            <input type="text" required value={newNav.path} onChange={(e) => setNewNav({ ...newNav, path: e.target.value })} placeholder="/path" className="px-3 py-2 border border-slate-300 text-sm" />
            <select value={newNav.location} onChange={(e) => setNewNav({ ...newNav, location: e.target.value })} className="px-3 py-2 border border-slate-300 text-sm">
              <option value="header">Header</option>
              <option value="footer">Footer</option>
            </select>
            <button type="submit" className="bg-[#111215] text-white text-xs font-semibold uppercase py-2">Add Menu Item</button>
          </form>
        </div>
      )}

      {section === 'seo' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 p-6 space-y-4">
            <h1 className="text-xl font-bold text-slate-900">Global SEO Management</h1>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Default Site Title</label>
              <input type="text" value={seoGlobal.siteTitle || ''} onChange={(e) => updateKey('seo_global', 'siteTitle', e.target.value)} className="w-full px-3 py-2 border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Default Meta Description</label>
              <textarea rows={2} value={seoGlobal.metaDescription || ''} onChange={(e) => updateKey('seo_global', 'metaDescription', e.target.value)} className="w-full px-3 py-2 border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Target Keywords (Rajasthan)</label>
              <input type="text" value={seoGlobal.keywords || ''} onChange={(e) => updateKey('seo_global', 'keywords', e.target.value)} className="w-full px-3 py-2 border border-slate-300 text-sm" />
            </div>
            <button type="button" onClick={() => saveKey('seo_global', true)} className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#111215] text-white text-xs font-semibold uppercase">
              <Save className="w-4 h-4" /><span>Save Global SEO</span>
            </button>
          </div>

          <div className="bg-white border border-slate-200 p-6 space-y-4">
            <h2 className="font-bold text-slate-900">Per-Page SEO Titles & Descriptions</h2>
            {pages.map((p) => (
              <div key={p.id} className="p-4 border border-slate-200 space-y-2">
                <div className="text-xs font-bold uppercase text-[#9A7422]">/{p.slug === 'home' ? '' : p.slug}</div>
                <input
                  type="text"
                  defaultValue={p.seo_title}
                  onBlur={(e) => fetch(`/api/admin/pages/${p.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ seo_title: e.target.value }) })}
                  className="w-full px-3 py-1.5 border border-slate-300 text-sm"
                  placeholder="SEO Title"
                />
                <textarea
                  rows={2}
                  defaultValue={p.seo_description}
                  onBlur={(e) => fetch(`/api/admin/pages/${p.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ seo_description: e.target.value }) })}
                  className="w-full px-3 py-1.5 border border-slate-300 text-sm"
                  placeholder="Meta Description"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {section === 'appearance' && (
        <div className="bg-white border border-slate-200 p-6 space-y-4">
          <h1 className="text-xl font-bold text-slate-900">Website Appearance</h1>
          <p className="text-sm text-slate-500">Customize the public brand palette. Changes apply immediately on save.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              ['primaryColor', 'Primary Dark Color'],
              ['accentColor', 'Warm Gold Accent'],
              ['backgroundColor', 'Ivory Background'],
              ['surfaceColor', 'Card Surface'],
              ['textColor', 'Body Text Color']
            ].map(([k, label]) => (
              <div key={k} className="flex items-center justify-between border border-slate-200 p-3">
                <span className="text-sm font-medium">{label}</span>
                <input type="color" value={appearance[k] || '#18181B'} onChange={(e) => updateKey('appearance', k, e.target.value)} className="w-10 h-8 cursor-pointer" />
              </div>
            ))}
          </div>
          <button type="button" onClick={() => saveKey('appearance', true)} className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#111215] text-white text-xs font-semibold uppercase">
            <Save className="w-4 h-4" /><span>Save & Publish Appearance</span>
          </button>
        </div>
      )}

      <MediaPicker
        open={Boolean(pickerTarget)}
        acceptType="image"
        onClose={() => setPickerTarget(null)}
        onSelect={(item) => {
          if (pickerTarget === 'headerLogo') updateKey('header', 'logoUrl', item.url);
        }}
      />
    </div>
  );
}
