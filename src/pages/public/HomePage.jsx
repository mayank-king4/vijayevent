import { useEffect, useState } from 'react';
import { useSite } from '../../context/SiteContext';
import SectionRenderer from '../../components/public/SectionRenderer';

export default function HomePage() {
  const { isPreview } = useSite();
  const [sections, setSections] = useState([]);
  const [services, setServices] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const q = isPreview ? '?preview=1' : '';
    Promise.all([
      fetch(`/api/public/pages/home${q}`).then((r) => r.json()),
      fetch('/api/public/services').then((r) => r.json()),
      fetch('/api/public/gallery').then((r) => r.json()),
      fetch('/api/public/testimonials').then((r) => r.json())
    ])
      .then(([pageRes, svcRes, galRes, testRes]) => {
        if (!active) return;
        if (pageRes.page?.seo_title) document.title = pageRes.page.seo_title;
        setSections(pageRes.sections || []);
        setServices(svcRes.services || []);
        setGallery(galRes.items || []);
        setTestimonials(testRes.testimonials || []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isPreview]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-sm uppercase tracking-[0.2em] text-[#6E675C]">
        Loading Production Showcase...
      </div>
    );
  }

  return (
    <div>
      {sections.map((section) => (
        <SectionRenderer
          key={section.id}
          section={section}
          services={services}
          gallery={gallery}
          testimonials={testimonials}
        />
      ))}
    </div>
  );
}
