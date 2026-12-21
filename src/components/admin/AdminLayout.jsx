import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard, FileText, Info, Sparkles, Image, Video, Users, MessageSquareQuote,
  Inbox, CalendarCheck, MessageCircle, Phone, Share2, PanelTop, PanelBottom, Navigation,
  Search, Palette, FolderOpen, UserCog, ShieldCheck, LogOut, ExternalLink, Menu, X
} from 'lucide-react';

const NAV_GROUPS = [
  {
    title: 'Overview',
    items: [{ to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true }]
  },
  {
    title: 'CMS Content',
    items: [
      { to: '/admin/pages/home', label: 'Home Page', icon: FileText },
      { to: '/admin/pages/about', label: 'About Us', icon: Info },
      { to: '/admin/services', label: 'Services', icon: Sparkles },
      { to: '/admin/gallery', label: 'Gallery (Photos)', icon: Image },
      { to: '/admin/videos', label: 'Video Management', icon: Video },
      { to: '/admin/team', label: 'Team Management', icon: Users },
      { to: '/admin/testimonials', label: 'Testimonials', icon: MessageSquareQuote }
    ]
  },
  {
    title: 'Operations',
    items: [
      { to: '/admin/enquiries', label: 'Enquiries', icon: Inbox },
      { to: '/admin/bookings', label: 'Bookings', icon: CalendarCheck }
    ]
  },
  {
    title: 'Site & Appearance',
    items: [
      { to: '/admin/settings/whatsapp', label: 'WhatsApp Settings', icon: MessageCircle },
      { to: '/admin/settings/contact', label: 'Contact Info', icon: Phone },
      { to: '/admin/settings/social', label: 'Social Media', icon: Share2 },
      { to: '/admin/settings/header', label: 'Header', icon: PanelTop },
      { to: '/admin/settings/footer', label: 'Footer', icon: PanelBottom },
      { to: '/admin/settings/navigation', label: 'Navigation', icon: Navigation },
      { to: '/admin/settings/seo', label: 'SEO Management', icon: Search },
      { to: '/admin/settings/appearance', label: 'Appearance', icon: Palette },
      { to: '/admin/media', label: 'Media Library', icon: FolderOpen }
    ]
  },
  {
    title: 'Account & Security',
    items: [
      { to: '/admin/profile', label: 'Admin Profile', icon: UserCog },
      { to: '/admin/security', label: 'Security Settings', icon: ShieldCheck }
    ]
  }
];

export default function AdminLayout({ admin, onLogout, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#111215] text-slate-300">
      <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between">
        <div>
          <div className="text-sm font-bold tracking-[0.18em] text-[#C9A24D]">VIJAY EVENT</div>
          <div className="text-[11px] text-slate-400 mt-0.5">CMS Admin Panel</div>
        </div>
        <button type="button" onClick={() => setSidebarOpen(false)} className="lg:hidden text-slate-400">
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.title}>
            <div className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
              {group.title}
            </div>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded transition-colors ${
                        isActive
                          ? 'bg-[#C9A24D] text-[#111215] font-semibold'
                          : 'text-slate-300 hover:bg-white/5 hover:text-white'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-white/10 space-y-2">
        <div className="text-xs text-slate-400 truncate">Signed in as {admin?.username}</div>
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-white/5 hover:bg-red-950/60 hover:text-red-200 text-xs font-medium rounded transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F3F4F6] text-slate-900 font-sans-ui">
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">{sidebarContent}</aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 h-full">{sidebarContent}</div>
          <div className="flex-1 bg-black/50" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 bg-white border-b border-slate-200 px-3 sm:px-6 flex items-center justify-between gap-2 sticky top-0 z-30">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-1.5 border border-slate-200 rounded shrink-0"
              aria-label="Open admin menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-slate-500 truncate">
              Production CMS
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              to="/?preview=1"
              target="_blank"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium border border-slate-300 hover:border-slate-900 rounded"
            >
              <span className="hidden sm:inline">Preview Drafts</span>
              <span className="sm:hidden">Preview</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <Link
              to="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium bg-slate-900 text-white rounded hover:bg-slate-800"
            >
              <span className="hidden sm:inline">Public Site</span>
              <span className="sm:hidden">Site</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
