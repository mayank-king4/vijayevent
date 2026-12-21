import { useEffect } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';

export default function Lightbox({ items, currentIndex, onClose, onNavigate }) {
  const item = items?.[currentIndex];

  useEffect(() => {
    if (!item) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && currentIndex < items.length - 1) onNavigate(currentIndex + 1);
      if (e.key === 'ArrowLeft' && currentIndex > 0) onNavigate(currentIndex - 1);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [item, currentIndex, items, onClose, onNavigate]);

  if (!item) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/92 flex items-center justify-center p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute top-5 right-5 text-white/80 hover:text-white p-2 border border-white/20"
        aria-label="Close lightbox"
      >
        <X className="w-6 h-6" />
      </button>

      {currentIndex > 0 && (
        <button
          type="button"
          onClick={() => onNavigate(currentIndex - 1)}
          className="absolute left-4 sm:left-8 text-white/80 hover:text-white p-2 border border-white/20 bg-black/40"
          aria-label="Previous item"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
      )}

      {currentIndex < items.length - 1 && (
        <button
          type="button"
          onClick={() => onNavigate(currentIndex + 1)}
          className="absolute right-4 sm:right-8 text-white/80 hover:text-white p-2 border border-white/20 bg-black/40"
          aria-label="Next item"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      )}

      <div className="max-w-5xl w-full flex flex-col items-center">
        {item.media_type === 'video' ? (
          <video
            src={item.url}
            controls
            autoPlay
            className="max-h-[75vh] w-auto max-w-full border border-white/15"
          />
        ) : (
          <img
            src={item.url}
            alt={item.alt_text || item.title}
            className="max-h-[75vh] w-auto max-w-full object-contain border border-white/15"
          />
        )}
        <div className="mt-4 text-center max-w-2xl">
          <div className="text-xs uppercase tracking-[0.2em] text-[var(--ve-accent)]">{item.category}</div>
          <h3 className="font-display text-2xl text-white mt-1">{item.title}</h3>
          {item.description && <p className="text-sm text-neutral-300 mt-1">{item.description}</p>}
        </div>
      </div>
    </div>
  );
}
