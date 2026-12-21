import { useEffect, useState } from 'react';
import { useSite } from '../../context/SiteContext';
import SectionRenderer from '../../components/public/SectionRenderer';

export default function AboutPage() {
  const { isPreview } = useSite();
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = isPreview ? '?preview=1' : '';
    fetch(`/api/public/pages/about${q}`)
      .then((r) => r.json())
      .then((res) => {
        if (res.page?.seo_title) document.title = res.page.seo_title;
        setSections(res.sections || []);
      })
      .finally(() => setLoading(false));
  }, [isPreview]);

  return (
    <div>
      <section className="bg-[#141416] text-[#FAF7F2] py-16 sm:py-20 border-b border-[#2C2925]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="text-[11px] uppercase tracking-[0.25em] text-[var(--ve-accent)] mb-3">
            ABOUT VIJAY EVENT
          </div>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold max-w-3xl">
            Production Discipline for Rajasthan’s Grandest Celebrations
          </h1>
        </div>
      </section>

      {loading ? (
        <div className="py-20 text-center text-sm uppercase tracking-[0.2em] text-[#6E675C]">Loading...</div>
      ) : (
        sections.map((section) => <SectionRenderer key={section.id} section={section} />)
      )}
    </div>
  );
}
