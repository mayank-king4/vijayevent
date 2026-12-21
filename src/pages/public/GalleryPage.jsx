import { useEffect, useState } from 'react';
import { Play, Image as ImageIcon } from 'lucide-react';
import Lightbox from '../../components/public/Lightbox';

export default function GalleryPage() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedType, setSelectedType] = useState('all');
  const [lightboxIdx, setLightboxIdx] = useState(-1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = 'Gallery | VIJAY EVENT';
    fetch('/api/public/gallery')
      .then((r) => r.json())
      .then((res) => {
        setItems(res.items || []);
        setCategories(res.categories || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = items.filter((item) => {
    const catMatch = selectedCategory === 'All' || item.category === selectedCategory;
    const typeMatch = selectedType === 'all' || item.media_type === selectedType;
    return catMatch && typeMatch;
  });

  return (
    <div>
      <section className="bg-[#141416] text-[#FAF7F2] py-16 sm:py-20 border-b border-[#2C2925]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="text-[11px] uppercase tracking-[0.25em] text-[var(--ve-accent)] mb-3">
            PORTFOLIO ARCHIVE
          </div>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold">
            Photo & Video Gallery
          </h1>
          <p className="text-[#B5AEA2] mt-4 max-w-2xl">
            Browse grand entries, atmospheric fog, pyrotechnic displays, and stage productions.
          </p>
        </div>
      </section>

      <section className="py-12 sm:py-16 bg-[var(--ve-bg)]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E5DFD3] pb-6">
            <div className="flex flex-wrap gap-2">
              {['All', ...categories].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] border transition-colors ${
                    selectedCategory === cat
                      ? 'bg-[#18181B] text-[#FAF7F2] border-[#18181B]'
                      : 'bg-white text-[#4B443B] border-[#DCD4C6] hover:border-[#18181B]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              {[
                { id: 'all', label: 'All Media' },
                { id: 'image', label: 'Photos', icon: ImageIcon },
                { id: 'video', label: 'Videos', icon: Play }
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedType(t.id)}
                  className={`px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.12em] border ${
                    selectedType === t.id
                      ? 'bg-[var(--ve-accent)] text-[#18181B] border-[var(--ve-accent)]'
                      : 'bg-white text-[#4B443B] border-[#DCD4C6]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="py-16 text-center text-sm uppercase tracking-[0.2em] text-[#6E675C]">Loading gallery...</div>
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center text-[#6E675C] border border-dashed border-[#D5CCBE] bg-white">
              No media items match the selected filter.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightboxIdx(index)}
                  className="text-left group bg-white border border-[#E5DFD3] overflow-hidden focus:outline-none focus:ring-2 focus:ring-[var(--ve-accent)]"
                >
                  <div className="aspect-[4/3] bg-[#18181B] relative overflow-hidden">
                    {item.media_type === 'video' ? (
                      <>
                        <video src={item.url} muted className="w-full h-full object-cover opacity-85" />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="w-12 h-12 bg-[var(--ve-accent)] text-[#18181B] flex items-center justify-center">
                            <Play className="w-5 h-5 fill-current" />
                          </span>
                        </div>
                      </>
                    ) : (
                      <img
                        src={item.url}
                        alt={item.alt_text || item.title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    )}
                  </div>
                  <div className="p-4">
                    <div className="text-[10px] uppercase tracking-[0.2em] text-[#8E6F2B] font-semibold">
                      {item.category}
                    </div>
                    <div className="font-display text-xl text-[#18181B] mt-0.5">{item.title}</div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      <Lightbox
        items={filtered}
        currentIndex={lightboxIdx}
        onClose={() => setLightboxIdx(-1)}
        onNavigate={(idx) => setLightboxIdx(idx)}
      />
    </div>
  );
}
