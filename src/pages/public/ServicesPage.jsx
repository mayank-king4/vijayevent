import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, MessageCircle } from 'lucide-react';
import { useSite } from '../../context/SiteContext';

export default function ServicesPage() {
  const { getWhatsAppUrl } = useSite();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = 'Our Services | VIJAY EVENT';
    fetch('/api/public/services')
      .then((r) => r.json())
      .then((res) => setServices(res.services || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <section className="bg-[#141416] text-[#FAF7F2] py-16 sm:py-20 border-b border-[#2C2925]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="text-[11px] uppercase tracking-[0.25em] text-[var(--ve-accent)] mb-3">
            PRODUCTION CAPABILITIES
          </div>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold max-w-3xl">
            Wedding Entries, Atmospheric Effects & Pyrotechnics
          </h1>
          <p className="text-[#B5AEA2] mt-4 max-w-2xl text-base leading-relaxed">
            Every production is planned around your venue’s architecture, safety clearances, and music cues across Rajasthan.
          </p>
        </div>
      </section>

      <section className="py-16 sm:py-20 bg-[var(--ve-bg)]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-16">
          {loading ? (
            <div className="py-12 text-center text-sm uppercase tracking-[0.2em] text-[#6E675C]">Loading services...</div>
          ) : (
            services.map((svc, idx) => (
              <article
                key={svc.id}
                id={svc.slug}
                className="bg-white border border-[#E5DFD3] grid grid-cols-1 lg:grid-cols-12 overflow-hidden"
              >
                <div className={`lg:col-span-5 bg-[#18181B] relative min-h-[280px] ${idx % 2 === 1 ? 'lg:order-2' : ''}`}>
                  <img
                    src={svc.cover_image || '/uploads/placeholders/service-grand-entry.svg'}
                    alt={svc.name}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-4 left-4 bg-[#141416]/90 text-[var(--ve-accent)] text-xs font-semibold px-3 py-1 tracking-widest">
                    0{idx + 1}
                  </span>
                </div>

                <div className="lg:col-span-7 p-5 sm:p-8 lg:p-10 flex flex-col justify-between space-y-6">
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-4">
                      <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#18181B]">
                        {svc.name}
                      </h2>
                      <span className="text-[11px] uppercase tracking-[0.18em] px-2.5 py-1 bg-[#F2ECE1] text-[#6E5520] font-semibold shrink-0">
                        Available
                      </span>
                    </div>
                    <p className="text-base font-medium text-[#3B362F]">{svc.short_description}</p>
                    <p className="text-sm text-[#5E574D] leading-relaxed whitespace-pre-line">{svc.description}</p>

                    {svc.video_url && (
                      <div className="pt-2">
                        <video src={svc.video_url} controls className="w-full max-h-64 bg-black border border-[#E5DFD3]" />
                      </div>
                    )}

                    {Array.isArray(svc.gallery_images) && svc.gallery_images.length > 0 && (
                      <div className="grid grid-cols-3 gap-2 pt-2">
                        {svc.gallery_images.map((img, i) => (
                          <img key={i} src={img} alt={`${svc.name} ${i + 1}`} className="aspect-[4/3] object-cover border border-[#E5DFD3]" />
                        ))}
                      </div>
                    )}

                    {svc.safety_notes && (
                      <div className="bg-[#FAF7F2] border-l-2 border-[var(--ve-accent)] p-4 flex items-start gap-3">
                        <AlertTriangle className="w-4 h-4 text-[#9A7422] shrink-0 mt-0.5" />
                        <div className="text-xs text-[#554E45] leading-relaxed">
                          <strong className="uppercase tracking-wider text-[#18181B]">Legal & Safety Note: </strong>
                          {svc.safety_notes}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-2 flex flex-wrap gap-3 border-t border-[#EFEAE0]">
                    <Link
                      to={`/booking?service=${encodeURIComponent(svc.name)}`}
                      className="inline-flex items-center gap-2 px-6 py-3 bg-[#18181B] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.15em] hover:bg-[var(--ve-accent)] hover:text-[#18181B] transition-colors"
                    >
                      <span>Enquire for This Service</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <a
                      href={getWhatsAppUrl(`Hello Vijay Event, I would like details about ${svc.name}.`)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-3 border border-[#D4CCC0] text-[#18181B] text-xs font-semibold uppercase tracking-[0.15em] hover:border-[var(--ve-accent)] transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
