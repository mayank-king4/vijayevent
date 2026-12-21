import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useLocation } from 'react-router-dom';

const SiteContext = createContext(null);

export function SiteProvider({ children }) {
  const [siteData, setSiteData] = useState(null);
  const [loading, setLoading] = useState(true);
  const location = useLocation();
  const isPreview = new URLSearchParams(location.search).get('preview') === '1';

  const fetchSite = useCallback(async () => {
    try {
      const res = await fetch(`/api/public/site${isPreview ? '?preview=1' : ''}`);
      if (!res.ok) throw new Error('Failed to load site data');
      const data = await res.json();
      setSiteData(data);

      const app = data.settings?.appearance;
      if (app) {
        const root = document.documentElement;
        if (app.primaryColor) root.style.setProperty('--ve-primary', app.primaryColor);
        if (app.accentColor) root.style.setProperty('--ve-accent', app.accentColor);
        if (app.backgroundColor) root.style.setProperty('--ve-bg', app.backgroundColor);
        if (app.surfaceColor) root.style.setProperty('--ve-surface', app.surfaceColor);
        if (app.textColor) root.style.setProperty('--ve-text', app.textColor);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [isPreview]);

  useEffect(() => {
    fetchSite();
  }, [fetchSite]);

  const getWhatsAppUrl = (customMessage) => {
    const wa = siteData?.settings?.whatsapp || {};
    const num = String(wa.number || '919000000000').replace(/[^\d]/g, '');
    const msg = encodeURIComponent(
      customMessage || wa.defaultMessage || 'Hello Vijay Event, I am interested in your wedding entry and event services. Please share the details.'
    );
    return `https://wa.me/${num}?text=${msg}`;
  };

  return (
    <SiteContext.Provider value={{ siteData, loading, refreshSite: fetchSite, isPreview, getWhatsAppUrl }}>
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  return useContext(SiteContext);
}
