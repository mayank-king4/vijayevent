import { Link } from 'react-router-dom';
import { ArrowRight, MessageCircle, Play, Sparkles, ShieldCheck, MapPin } from 'lucide-react';
import { useSite } from '../../context/SiteContext';

export default function SectionRenderer({ section, services = [], gallery = [], testimonials = [] }) {
  const { getWhatsAppUrl } = useSite();
  const c = section.content || {};

  switch (section.layout_type) {
    case 'hero': {
      return (
        <section className="relative bg-[#141416] text-[#FAF7F2] overflow-hidden border-b border-[#2C2925]">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 sm:py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-5 sm:space-y-6 z-10">
              {c.eyebrow && (
                <div className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] uppercase tracking-[0.22em] sm:tracking-[0.26em] text-[var(--ve-accent)] border-b border-[var(--ve-accent)]/40 pb-1.5">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>{c.eyebrow}</span>
                </div>
              )}
              <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-semibold leading-[1.1] tracking-tight text-[#FAF7F2]">
                {section.title}
              </h1>
              <p className="text-base sm:text-xl text-[#D6CFC3] font-normal leading-relaxed">
                {section.subtitle}
              </p>
              {c.intro && (
                <p className="text-sm sm:text-base text-[#A59D90] leading-relaxed max-w-xl">
                  {c.intro}
                </p>
              )}
              <div className="pt-2 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 sm:gap-4">
                <Link
                  to={c.primaryBtnLink || '/services'}
                  className="inline-flex items-center justify-center gap-2.5 px-6 sm:px-7 py-3.5 bg-[var(--ve-accent)] text-[#141416] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#DEC073] transition-colors"
                >
                  <span>{c.primaryBtnLabel || 'Explore Services'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href={getWhatsAppUrl()}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 border border-[#47423B] text-[#FAF7F2] hover:border-[var(--ve-accent)] hover:text-[var(--ve-accent)] text-xs font-semibold uppercase tracking-[0.16em] transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{c.whatsappBtnLabel || 'WhatsApp Enquiry'}</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative aspect-[4/3] bg-[#1F1D1B] border border-[#322E29] overflow-hidden">
                {c.mediaType === 'video' && c.mediaUrl ? (
                  <video
                    src={c.mediaUrl}
                    autoPlay
                    muted
                    loop
                    playsInline
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <img
                    src={c.mediaUrl || '/uploads/placeholders/hero-grand-entry.svg'}
                    alt={section.title}
                    className="w-full h-full object-cover"
                  />
                )}
                <div className="absolute inset-0 pointer-events-none border border-white/10" />
              </div>
            </div>
          </div>
        </section>
      );
    }

    case 'featured_services': {
      const featured = services.filter((s) => s.is_featured).slice(0, 4);
      const list = featured.length ? featured : services.slice(0, 4);
      return (
        <section className="py-20 lg:py-24 bg-[var(--ve-bg)] border-b border-[#E5DFD3]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="max-w-2xl">
                {c.eyebrow && (
                  <div className="text-[11px] uppercase tracking-[0.24em] text-[var(--ve-accent)] font-semibold mb-2">
                    {c.eyebrow}
                  </div>
                )}
                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#18181B]">
                  {section.title}
                </h2>
                {section.subtitle && (
                  <p className="text-[#5C554B] mt-3 text-base leading-relaxed">{section.subtitle}</p>
                )}
              </div>
              <Link
                to={c.ctaLink || '/services'}
                className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#18181B] border-b border-[#18181B] pb-1 hover:text-[var(--ve-accent)] hover:border-[var(--ve-accent)] transition-colors shrink-0"
              >
                <span>{c.ctaLabel || 'View All Services'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
              {list.map((svc, idx) => (
                <article key={svc.id} className="bg-[var(--ve-surface)] border border-[#E5DFD3] flex flex-col group">
                  <div className="aspect-[4/3] overflow-hidden bg-[#1B1A18] relative">
                    <img
                      src={svc.cover_image || '/uploads/placeholders/service-grand-entry.svg'}
                      alt={svc.name}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-3 left-3 bg-[#141416]/85 text-[var(--ve-accent)] text-[11px] font-semibold px-2.5 py-1 tracking-widest">
                      0{idx + 1}
                    </span>
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <h3 className="font-display text-2xl font-semibold text-[#18181B]">{svc.name}</h3>
                      <p className="text-sm text-[#5E574D] mt-2 leading-relaxed line-clamp-3">
                        {svc.short_description}
                      </p>
                    </div>
                    <Link
                      to={`/services#${svc.slug}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#18181B] hover:text-[var(--ve-accent)]"
                    >
                      <span>Explore Details</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      );
    }

    case 'gallery_preview': {
      const previewItems = gallery.slice(0, 6);
      return (
        <section className="py-20 lg:py-24 bg-[#EFEAE0] border-b border-[#E2DACB]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="max-w-2xl">
                {c.eyebrow && (
                  <div className="text-[11px] uppercase tracking-[0.24em] text-[#8E6F2B] font-semibold mb-2">
                    {c.eyebrow}
                  </div>
                )}
                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#18181B]">
                  {section.title}
                </h2>
                {section.subtitle && <p className="text-[#5C554B] mt-3">{section.subtitle}</p>}
              </div>
              <Link
                to={c.ctaLink || '/gallery'}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#18181B] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.15em] hover:bg-[var(--ve-accent)] hover:text-[#18181B] transition-colors shrink-0"
              >
                <span>{c.ctaLabel || 'Open Full Gallery'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {previewItems.map((item) => (
                <Link
                  to="/gallery"
                  key={item.id}
                  className="group relative aspect-[4/3] bg-[#18181B] overflow-hidden border border-[#D8D0C1]"
                >
                  {item.media_type === 'video' ? (
                    <div className="w-full h-full flex items-center justify-center bg-[#18181B] text-white">
                      <video src={item.url} className="w-full h-full object-cover opacity-80" muted />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="w-12 h-12 bg-[var(--ve-accent)] text-[#18181B] flex items-center justify-center">
                          <Play className="w-5 h-5 fill-current" />
                        </span>
                      </div>
                    </div>
                  ) : (
                    <img
                      src={item.url}
                      alt={item.alt_text || item.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  )}
                  <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/85 via-black/40 to-transparent text-white">
                    <div className="text-[10px] uppercase tracking-[0.2em] text-[var(--ve-accent)]">{item.category}</div>
                    <div className="font-display text-lg leading-snug">{item.title}</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      );
    }

    case 'why_choose_us': {
      const points = Array.isArray(c.points) ? c.points : [];
      return (
        <section className="py-20 lg:py-24 bg-[#18181B] text-[#FAF7F2] border-b border-[#2B2926]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5 space-y-4">
              {c.eyebrow && (
                <div className="text-[11px] uppercase tracking-[0.24em] text-[var(--ve-accent)] font-semibold">
                  {c.eyebrow}
                </div>
              )}
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold leading-tight">
                {section.title}
              </h2>
              {section.subtitle && (
                <p className="text-[#B5AEA2] leading-relaxed">{section.subtitle}</p>
              )}
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {points.map((pt, i) => (
                <div key={i} className="p-6 border border-[#2F2D29] bg-[#1F1E1C] space-y-2.5">
                  <ShieldCheck className="w-5 h-5 text-[var(--ve-accent)]" />
                  <h3 className="font-display text-2xl text-[#FAF7F2]">{pt.title}</h3>
                  <p className="text-sm text-[#ADA69A] leading-relaxed">{pt.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    }

    case 'how_we_work': {
      const steps = Array.isArray(c.steps) ? c.steps : [];
      return (
        <section className="py-20 lg:py-24 bg-[var(--ve-bg)] border-b border-[#E5DFD3]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="max-w-2xl mb-14">
              {c.eyebrow && (
                <div className="text-[11px] uppercase tracking-[0.24em] text-[#8E6F2B] font-semibold mb-2">
                  {c.eyebrow}
                </div>
              )}
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#18181B]">
                {section.title}
              </h2>
              {section.subtitle && <p className="text-[#5C554B] mt-3">{section.subtitle}</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-px bg-[#DFD8CA] border border-[#DFD8CA]">
              {steps.map((st, i) => (
                <div key={i} className="bg-[var(--ve-surface)] p-7 space-y-3">
                  <div className="font-display text-4xl font-semibold text-[var(--ve-accent)]">
                    {st.step || `0${i + 1}`}
                  </div>
                  <h3 className="font-display text-2xl text-[#18181B]">{st.title}</h3>
                  <p className="text-sm text-[#5E574D] leading-relaxed">{st.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    }

    case 'testimonials': {
      if (!testimonials.length) return null;
      return (
        <section className="py-20 bg-[#F4EFE6] border-b border-[#E5DFD3]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="max-w-2xl mb-12">
              {c.eyebrow && (
                <div className="text-[11px] uppercase tracking-[0.24em] text-[#8E6F2B] font-semibold mb-2">
                  {c.eyebrow}
                </div>
              )}
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#18181B]">
                {section.title}
              </h2>
              {section.subtitle && <p className="text-sm text-[#6E675C] mt-2">{section.subtitle}</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {testimonials.map((t) => (
                <blockquote key={t.id} className="bg-white border border-[#E5DFD3] p-7 flex flex-col justify-between space-y-5">
                  <div>
                    {Boolean(t.is_placeholder) && (
                      <span className="inline-block text-[10px] uppercase tracking-widest bg-amber-100 text-amber-900 px-2 py-0.5 mb-3">
                        Editable Placeholder
                      </span>
                    )}
                    <p className="font-display text-xl italic text-[#1E1D1B] leading-relaxed">
                      “{t.quote}”
                    </p>
                  </div>
                  <footer className="border-t border-[#EFEAE0] pt-4">
                    <div className="font-semibold text-sm text-[#18181B]">{t.client_name}</div>
                    <div className="text-xs text-[#6E675C] mt-0.5">
                      {t.event_type} • {t.event_city}
                    </div>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      );
    }

    case 'cta_banner': {
      return (
        <section className="py-20 bg-[#141416] text-[#FAF7F2]">
          <div className="max-w-4xl mx-auto px-5 sm:px-8 text-center space-y-6">
            {c.eyebrow && (
              <div className="text-[11px] uppercase tracking-[0.26em] text-[var(--ve-accent)]">
                {c.eyebrow}
              </div>
            )}
            <h2 className="font-display text-3xl sm:text-5xl font-semibold leading-tight">
              {section.title}
            </h2>
            {section.subtitle && (
              <p className="text-[#B8B0A4] text-base sm:text-lg max-w-2xl mx-auto">
                {section.subtitle}
              </p>
            )}
            <div className="pt-3 flex flex-wrap justify-center gap-4">
              <Link
                to={c.primaryBtnLink || '/booking'}
                className="px-7 py-3.5 bg-[var(--ve-accent)] text-[#141416] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#DEC073] transition-colors"
              >
                {c.primaryBtnLabel || 'Request Booking Consultation'}
              </Link>
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-7 py-3.5 border border-[#444039] text-[#FAF7F2] hover:border-[var(--ve-accent)] text-xs font-semibold uppercase tracking-[0.16em] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{c.secondaryBtnLabel || 'Chat on WhatsApp'}</span>
              </a>
            </div>
          </div>
        </section>
      );
    }

    case 'two_column': {
      return (
        <section className="py-16 bg-[#EFEAE0] border-b border-[#E2DACB]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="max-w-2xl mb-10">
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#18181B]">{section.title}</h2>
              {section.subtitle && <p className="text-[#5C554B] mt-2">{section.subtitle}</p>}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-white border border-[#DFD8CA] p-8 space-y-3">
                <div className="text-xs uppercase tracking-[0.2em] text-[var(--ve-accent)] font-semibold">01</div>
                <h3 className="font-display text-2xl font-semibold text-[#18181B]">{c.visionTitle || 'Our Vision'}</h3>
                <p className="text-[#554E45] leading-relaxed">{c.visionText}</p>
              </div>
              <div className="bg-white border border-[#DFD8CA] p-8 space-y-3">
                <div className="text-xs uppercase tracking-[0.2em] text-[var(--ve-accent)] font-semibold">02</div>
                <h3 className="font-display text-2xl font-semibold text-[#18181B]">{c.missionTitle || 'Our Mission'}</h3>
                <p className="text-[#554E45] leading-relaxed">{c.missionText}</p>
              </div>
            </div>
          </div>
        </section>
      );
    }

    case 'coverage_grid': {
      const cities = Array.isArray(c.cities) ? c.cities : [];
      return (
        <section className="py-16 bg-[#18181B] text-[#FAF7F2]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-8">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl sm:text-4xl font-semibold">{section.title}</h2>
              {section.subtitle && <p className="text-[#B5AEA2] mt-2">{section.subtitle}</p>}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {cities.map((city, i) => (
                <div key={i} className="border border-[#312F2B] bg-[#201E1C] px-4 py-4 flex items-center gap-2.5">
                  <MapPin className="w-4 h-4 text-[var(--ve-accent)] shrink-0" />
                  <span className="text-sm font-medium">{city}</span>
                </div>
              ))}
            </div>
            {c.note && <p className="text-sm text-[#A59D90]">{c.note}</p>}
          </div>
        </section>
      );
    }

    default: {
      // rich_text & custom sections
      return (
        <section className="py-16 bg-[var(--ve-bg)] border-b border-[#E5DFD3]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className={c.imageUrl ? 'lg:col-span-7 space-y-4' : 'lg:col-span-12 space-y-4'}>
              {c.eyebrow && (
                <div className="text-[11px] uppercase tracking-[0.24em] text-[#8E6F2B] font-semibold">
                  {c.eyebrow}
                </div>
              )}
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#18181B]">
                {section.title}
              </h2>
              {section.subtitle && <p className="text-lg text-[#4B443B]">{section.subtitle}</p>}
              {c.body && <p className="text-[#5C554B] leading-relaxed whitespace-pre-line">{c.body}</p>}
            </div>
            {c.imageUrl && (
              <div className="lg:col-span-5">
                <img
                  src={c.imageUrl}
                  alt={section.title}
                  className="w-full aspect-[4/3] object-cover border border-[#DFD8CA]"
                />
              </div>
            )}
          </div>
        </section>
      );
    }
  }
}
