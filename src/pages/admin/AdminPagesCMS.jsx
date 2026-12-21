import { useEffect, useState } from 'react';
import { Eye, EyeOff, ArrowUp, ArrowDown, Plus, Save, Send, Trash2, Image as ImageIcon, ExternalLink, Upload } from 'lucide-react';
import MediaPicker from '../../components/admin/MediaPicker';

export default function AdminPagesCMS({ pageSlug }) {
  const [page, setPage] = useState(null);
  const [sections, setSections] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(null);
  const [newSectionTitle, setNewSectionTitle] = useState('');
  const [newSectionLayout, setNewSectionLayout] = useState('rich_text');
  const [pickerTarget, setPickerTarget] = useState(null);
  const [directUploading, setDirectUploading] = useState(false);
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(true);

  const loadData = async (autoSelectFirst = false) => {
    setLoading(true);
    const pagesRes = await fetch('/api/admin/pages').then((r) => r.json());
    const found = (pagesRes.pages || []).find((p) => p.slug === pageSlug);
    if (found) {
      setPage(found);
      const secRes = await fetch(`/api/admin/pages/${found.id}/sections`).then((r) => r.json());
      const list = secRes.sections || [];
      setSections(list);
      if (autoSelectFirst && list.length > 0) {
        const first = list[0];
        setEditingId(first.id);
        setForm({
          title: first.title,
          subtitle: first.subtitle || '',
          is_visible: first.is_visible,
          content: { ...(first.draft || first.content || {}) }
        });
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    setEditingId(null);
    setForm(null);
    loadData(true);
  }, [pageSlug]);

  const handleDirectUpload = async (field, file) => {
    if (!file || !form) return;
    setDirectUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('category', 'General');
      const res = await fetch('/api/admin/media/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      setForm({
        ...form,
        content: {
          ...form.content,
          [field]: data.item.url,
          ...(field === 'mediaUrl' ? { mediaType: data.item.media_type } : {})
        }
      });
      setNotice('File uploaded! Click "Publish Changes" below to update the live website.');
    } catch (err) {
      setNotice(err.message);
    } finally {
      setDirectUploading(false);
    }
  };

  const startEdit = (sec) => {
    setEditingId(sec.id);
    setForm({
      title: sec.title,
      subtitle: sec.subtitle || '',
      is_visible: sec.is_visible,
      content: { ...(sec.draft || sec.content || {}) }
    });
  };

  const saveSection = async (publish) => {
    if (!editingId || !form) return;
    await fetch(`/api/admin/sections/${editingId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, publish })
    });
    setNotice(publish ? 'Changes published to live site.' : 'Draft saved. Use "Preview Drafts" to inspect.');
    await loadData();
  };

  const toggleVisibility = async (sec) => {
    await fetch(`/api/admin/sections/${sec.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_visible: !sec.is_visible, publish: true })
    });
    loadData();
  };

  const moveSection = async (index, dir) => {
    const next = [...sections];
    const targetIdx = index + dir;
    if (targetIdx < 0 || targetIdx >= next.length) return;
    [next[index], next[targetIdx]] = [next[targetIdx], next[index]];
    setSections(next);
    await fetch(`/api/admin/pages/${page.id}/sections/reorder`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderedIds: next.map((s) => s.id) })
    });
  };

  const addSection = async (e) => {
    e.preventDefault();
    if (!newSectionTitle.trim()) return;
    await fetch(`/api/admin/pages/${page.id}/sections`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: newSectionTitle.trim(),
        layout_type: newSectionLayout,
        content: { eyebrow: 'NEW SECTION', body: 'Edit this section content in the CMS.' }
      })
    });
    setNewSectionTitle('');
    setNotice('New section added.');
    loadData();
  };

  const deleteSection = async (id) => {
    if (!confirm('Delete this section?')) return;
    await fetch(`/api/admin/sections/${id}`, { method: 'DELETE' });
    if (editingId === id) {
      setEditingId(null);
      setForm(null);
    }
    loadData();
  };

  if (loading) return <div className="text-sm text-slate-500">Loading CMS sections...</div>;
  if (!page) return <div className="text-sm text-red-600">Page not found.</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {pageSlug === 'home' ? 'Home Page Management' : 'About Us Management'}
          </h1>
          <p className="text-sm text-slate-500">
            Edit headings, paragraphs, buttons, media, visibility, and section order. Save drafts or publish live.
          </p>
        </div>
        <a
          href={`${pageSlug === 'home' ? '/' : `/${pageSlug}`}?preview=1`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 border border-slate-300 bg-white text-xs font-semibold uppercase tracking-wider hover:border-slate-900"
        >
          <span>Preview Page</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {notice && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm flex justify-between">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice('')} className="text-xs underline">Dismiss</button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-slate-200 divide-y divide-slate-100">
            {sections.map((sec, idx) => (
              <div
                key={sec.id}
                className={`p-4 flex items-center justify-between gap-3 ${
                  editingId === sec.id ? 'bg-amber-50/60 border-l-4 border-l-[#C9A24D]' : ''
                }`}
              >
                <button type="button" onClick={() => startEdit(sec)} className="text-left flex-1 min-w-0">
                  <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                    {sec.layout_type} • {sec.status === 'draft' ? 'Has Draft' : 'Published'}
                  </div>
                  <div className="font-semibold text-sm text-slate-900 truncate">{sec.title}</div>
                </button>
                <div className="flex items-center gap-1 shrink-0">
                  <button type="button" onClick={() => moveSection(idx, -1)} className="p-1.5 text-slate-500 hover:text-slate-900" title="Move Up">
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button type="button" onClick={() => moveSection(idx, 1)} className="p-1.5 text-slate-500 hover:text-slate-900" title="Move Down">
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button type="button" onClick={() => toggleVisibility(sec)} className="p-1.5 text-slate-500 hover:text-slate-900" title="Toggle Visibility">
                    {sec.is_visible ? <Eye className="w-3.5 h-3.5 text-emerald-700" /> : <EyeOff className="w-3.5 h-3.5 text-slate-400" />}
                  </button>
                  <button type="button" onClick={() => deleteSection(sec.id)} className="p-1.5 text-slate-400 hover:text-red-600" title="Delete Section">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={addSection} className="bg-white border border-slate-200 p-4 space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-600">Add New Section</div>
            <input
              type="text"
              value={newSectionTitle}
              onChange={(e) => setNewSectionTitle(e.target.value)}
              placeholder="Section Heading"
              className="w-full px-3 py-2 border border-slate-300 text-sm"
            />
            <div className="flex gap-2">
              <select
                value={newSectionLayout}
                onChange={(e) => setNewSectionLayout(e.target.value)}
                className="flex-1 px-3 py-2 border border-slate-300 text-sm"
              >
                <option value="rich_text">Rich Text + Image</option>
                <option value="cta_banner">Call-to-Action Banner</option>
                <option value="two_column">Two Column</option>
                <option value="coverage_grid">Rajasthan Coverage Grid</option>
              </select>
              <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white text-xs font-semibold uppercase">
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>
          </form>
        </div>

        <div className="lg:col-span-7">
          {!form ? (
            <div className="bg-white border border-slate-200 p-10 text-center text-sm text-slate-500">
              Select a section on the left to edit its headings, text, buttons, or media.
            </div>
          ) : (
            <div className="bg-white border border-slate-200 p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <h2 className="font-semibold text-slate-900">Edit Section</h2>
                <label className="flex items-center gap-2 text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={form.is_visible}
                    onChange={(e) => setForm({ ...form, is_visible: e.target.checked })}
                  />
                  <span>Visible on Public Site</span>
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Heading</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Subtitle</label>
                <textarea
                  rows={2}
                  value={form.subtitle}
                  onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 text-sm"
                />
              </div>

              {'eyebrow' in form.content && (
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Eyebrow Label</label>
                  <input
                    type="text"
                    value={form.content.eyebrow || ''}
                    onChange={(e) => setForm({ ...form, content: { ...form.content, eyebrow: e.target.value } })}
                    className="w-full px-3 py-2 border border-slate-300 text-sm"
                  />
                </div>
              )}

              {'intro' in form.content && (
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Introduction Paragraph</label>
                  <textarea
                    rows={3}
                    value={form.content.intro || ''}
                    onChange={(e) => setForm({ ...form, content: { ...form.content, intro: e.target.value } })}
                    className="w-full px-3 py-2 border border-slate-300 text-sm"
                  />
                </div>
              )}

              {'body' in form.content && (
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Body Copy</label>
                  <textarea
                    rows={5}
                    value={form.content.body || ''}
                    onChange={(e) => setForm({ ...form, content: { ...form.content, body: e.target.value } })}
                    className="w-full px-3 py-2 border border-slate-300 text-sm"
                  />
                </div>
              )}

              {('mediaUrl' in form.content || 'imageUrl' in form.content) && (() => {
                const fieldKey = 'mediaUrl' in form.content ? 'mediaUrl' : 'imageUrl';
                const currentMedia = form.content[fieldKey] || '';
                const isVideo = form.content.mediaType === 'video' || /\.(mp4|webm|mov)$/i.test(currentMedia);
                return (
                  <div className="space-y-2.5">
                    <label className="block text-xs font-semibold uppercase text-slate-600">Media Image / Video</label>
                    {currentMedia && (
                      <div className="w-full max-w-sm aspect-video bg-slate-900 border border-slate-300 overflow-hidden">
                        {isVideo ? (
                          <video src={currentMedia} controls className="w-full h-full object-cover" />
                        ) : (
                          <img src={currentMedia} alt="Selected preview" className="w-full h-full object-cover" />
                        )}
                      </div>
                    )}
                    <div className="flex flex-wrap gap-2">
                      <input
                        type="text"
                        value={currentMedia}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            content: { ...form.content, [fieldKey]: e.target.value }
                          })
                        }
                        className="flex-1 min-w-[200px] px-3 py-2 border border-slate-300 text-sm"
                      />
                      <label className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#111215] text-white text-xs font-semibold cursor-pointer hover:bg-slate-800">
                        <Upload className="w-4 h-4" />
                        <span>{directUploading ? 'Uploading...' : 'Upload Photo/Video'}</span>
                        <input
                          type="file"
                          className="hidden"
                          accept="image/*,video/mp4,video/webm,video/quicktime"
                          onChange={(e) => handleDirectUpload(fieldKey, e.target.files?.[0])}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => setPickerTarget(fieldKey)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 border border-slate-300 text-xs font-semibold hover:bg-slate-50"
                      >
                        <ImageIcon className="w-4 h-4" />
                        <span>Media Library</span>
                      </button>
                    </div>
                  </div>
                );
              })()}

              {'primaryBtnLabel' in form.content && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Primary Button Label</label>
                    <input
                      type="text"
                      value={form.content.primaryBtnLabel || ''}
                      onChange={(e) => setForm({ ...form, content: { ...form.content, primaryBtnLabel: e.target.value } })}
                      className="w-full px-3 py-2 border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Primary Button Link</label>
                    <input
                      type="text"
                      value={form.content.primaryBtnLink || ''}
                      onChange={(e) => setForm({ ...form, content: { ...form.content, primaryBtnLink: e.target.value } })}
                      className="w-full px-3 py-2 border border-slate-300 text-sm"
                    />
                  </div>
                </div>
              )}

              {'visionText' in form.content && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Vision Text</label>
                    <textarea
                      rows={3}
                      value={form.content.visionText || ''}
                      onChange={(e) => setForm({ ...form, content: { ...form.content, visionText: e.target.value } })}
                      className="w-full px-3 py-2 border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Mission Text</label>
                    <textarea
                      rows={3}
                      value={form.content.missionText || ''}
                      onChange={(e) => setForm({ ...form, content: { ...form.content, missionText: e.target.value } })}
                      className="w-full px-3 py-2 border border-slate-300 text-sm"
                    />
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-slate-200 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => saveSection(false)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 border border-slate-300 bg-white text-xs font-semibold uppercase tracking-wider hover:border-slate-900"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Draft</span>
                </button>
                <button
                  type="button"
                  onClick={() => saveSection(true)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#111215] text-white text-xs font-semibold uppercase tracking-wider hover:bg-slate-800"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Publish Changes</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <MediaPicker
        open={Boolean(pickerTarget)}
        onClose={() => setPickerTarget(null)}
        onSelect={(item) => {
          if (!form || !pickerTarget) return;
          setForm({
            ...form,
            content: {
              ...form.content,
              [pickerTarget]: item.url,
              ...(pickerTarget === 'mediaUrl' ? { mediaType: item.media_type } : {})
            }
          });
        }}
      />
    </div>
  );
}
