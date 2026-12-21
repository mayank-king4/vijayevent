import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X, MessageCircle, Phone, Mail, MapPin, ArrowUpRight } from 'lucide-react';
import { useSite } from '../../context/SiteContext';

export default function PublicLayout({ children }) {
  const { siteData, getWhatsAppUrl } = useSite();
  const [mobileOpen, setMobileOpen] = useState(false);

  const header = siteData?.settings?.header || {};
  const footer = siteData?.settings?.footer || {};
  const contact = siteData?.settings?.contact || {};
  const whatsapp = siteData?.settings?.whatsapp || {};
  const navHeader = siteData?.navigation?.header || [];
  const navFooter = siteData?.navigation?.footer || [];
  const socialLinks = siteData?.socialLinks || [];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--ve-bg)] text-[var(--ve-text)]">
      {siteData?.previewMode && (
        <div className="bg-amber-900 text-amber-50 text-xs py-2 px-4 text-center tracking-wide">
          CMS PREVIEW MODE — You are viewing unpublished draft changes.
        </div>
      )}

      <header className="sticky top-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E5DFD3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 sm:h-20 flex items-center justify-between gap-3 sm:gap-6">
          <Link to="/" className="flex items-center gap-2.5 sm:gap-3 min-w-0 group">
            {header.logoUrl ? (
              <img src={header.logoUrl} alt={header.brandName || 'VIJAY EVENT'} className="h-9 sm:h-11 w-auto object-contain shrink-0" />
            ) : (
              <div className="w-9 h-9 sm:w-10 sm:h-10 border border-[var(--ve-accent)] flex items-center justify-center bg-[#18181B] text-[var(--ve-accent)] font-display text-base sm:text-lg font-semibold tracking-wider shrink-0">
                VE
              </div>
            )}
            <div className="min-w-0">
              <div className="font-display text-lg sm:text-2xl font-semibold tracking-[0.12em] sm:tracking-[0.14em] text-[#18181B] leading-none truncate">
                {header.brandName || 'VIJAY EVENT'}
              </div>
              {header.tagline && (
                <div className="text-[9px] sm:text-[11px] uppercase tracking-[0.16em] sm:tracking-[0.2em] text-[#6E675C] mt-1 truncate">
                  {header.tagline}
                </div>
              )}
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-7" aria-label="Main Navigation">
            {navHeader.map((item) =>
              item.is_external ? (
                <a
                  key={item.id}
                  href={item.path}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-medium tracking-wide text-[#3D3933] hover:text-[var(--ve-accent)] transition-colors"
                >
                  {item.label}
                </a>
              ) : (
                <NavLink
                  key={item.id}
                  to={item.path}
                  end={item.path === '/'}
                  className={({ isActive }) =>
                    `text-sm font-medium tracking-wide transition-colors pb-1 border-b ${
                      isActive
                        ? 'text-[#18181B] border-[var(--ve-accent)]'
                        : 'text-[#4A443C] border-transparent hover:text-[#18181B]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              )
            )}
          </nav>

          <div className="hidden lg:flex items-center gap-3 shrink-0">
            {header.showCta !== false && (
              <Link
                to={header.ctaPath || '/booking'}
                className="px-5 py-2.5 bg-[#18181B] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[var(--ve-accent)] hover:text-[#18181B] transition-colors"
              >
                {header.ctaLabel || 'Book Consultation'}
              </Link>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 border border-[#DCD4C6] text-[#18181B]"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="lg:hidden border-t border-[#E5DFD3] bg-[#FAF7F2] px-5 py-5 space-y-3">
            {navHeader.map((item) => (
              <NavLink
                key={item.id}
                to={item.path}
                end={item.path === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block py-2 text-base font-medium border-b border-[#EFEAE0] ${
                    isActive ? 'text-[var(--ve-accent)]' : 'text-[#1E1D1B]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            {header.showCta !== false && (
              <Link
                to={header.ctaPath || '/booking'}
                onClick={() => setMobileOpen(false)}
                className="block w-full text-center mt-4 px-5 py-3 bg-[#18181B] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.15em]"
              >
                {header.ctaLabel || 'Book Consultation'}
              </Link>
            )}
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-[#141416] text-[#E6DFD3] border-t border-[#2A2825]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="lg:col-span-2 space-y-4">
            <div className="font-display text-2xl tracking-[0.16em] text-[#FAF7F2]">
              {header.brandName || 'VIJAY EVENT'}
            </div>
            <p className="text-sm text-[#AEA699] leading-relaxed max-w-md">
              {footer.brandDescription}
            </p>
            {contact.serviceRegion && (
              <p className="text-xs uppercase tracking-[0.14em] text-[var(--ve-accent)] pt-1">
                {contact.serviceRegion}
              </p>
            )}
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--ve-accent)] mb-4">
              Navigation
            </h3>
            <ul className="space-y-2.5 text-sm">
              {navFooter.map((item) => (
                <li key={item.id}>
                  <Link to={item.path} className="text-[#C6BEB1] hover:text-[#FAF7F2] transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3 text-sm">
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--ve-accent)] mb-4">
              Contact Details
            </h3>
            {contact.phone && (
              <div className="flex items-start gap-2.5 text-[#C6BEB1]">
                <Phone className="w-4 h-4 text-[var(--ve-accent)] shrink-0 mt-0.5" />
                <span>{contact.phone}</span>
              </div>
            )}
            {contact.email && (
              <div className="flex items-start gap-2.5 text-[#C6BEB1]">
                <Mail className="w-4 h-4 text-[var(--ve-accent)] shrink-0 mt-0.5" />
                <span>{contact.email}</span>
              </div>
            )}
            {contact.address && (
              <div className="flex items-start gap-2.5 text-[#C6BEB1]">
                <MapPin className="w-4 h-4 text-[var(--ve-accent)] shrink-0 mt-0.5" />
                <span>{contact.address}</span>
              </div>
            )}
            {footer.showSocialLinks !== false && socialLinks.length > 0 && (
              <div className="pt-3 flex flex-wrap gap-3">
                {socialLinks.map((s) => (
                  <a
                    key={s.id}
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs uppercase tracking-wider text-[#FAF7F2] border border-[#32302C] px-3 py-1.5 hover:border-[var(--ve-accent)] transition-colors"
                  >
                    {s.label}
                    <ArrowUpRight className="w-3 h-3" />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-[#262421]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-[#8E877B]">
            <p>© {new Date().getFullYear()} {footer.copyrightText || 'VIJAY EVENT. All rights reserved.'}</p>
            {footer.legalNotice && <p className="max-w-2xl">{footer.legalNotice}</p>}
          </div>
        </div>
      </footer>

      {whatsapp.enabled !== false && (
        <a
          href={getWhatsAppUrl()}
          target="_blank"
          rel="noreferrer"
          aria-label="Chat with VIJAY EVENT on WhatsApp"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 bg-[#1B5E3A] hover:bg-[#154A2E] text-white px-4 py-3 shadow-xl border border-white/15 transition-transform hover:-translate-y-0.5"
        >
          <MessageCircle className="w-5 h-5 shrink-0" />
          <span className="text-xs font-semibold uppercase tracking-[0.12em] hidden sm:inline">
            {whatsapp.buttonLabel || 'WhatsApp Enquiry'}
          </span>
        </a>
      )}
    </div>
  );
}
