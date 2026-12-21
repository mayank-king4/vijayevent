import { useEffect, useState } from 'react';

export default function TeamPage() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = 'Our Team | VIJAY EVENT';
    fetch('/api/public/team')
      .then((r) => r.json())
      .then((res) => setMembers(res.members || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <section className="bg-[#141416] text-[#FAF7F2] py-16 sm:py-20 border-b border-[#2C2925]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="text-[11px] uppercase tracking-[0.25em] text-[var(--ve-accent)] mb-3">
            PRODUCTION CREW
          </div>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold">
            The People Behind Every Cue
          </h1>
          <p className="text-[#B5AEA2] mt-4 max-w-2xl">
            Meet our production leads and technical specialists. All profiles are editable directly from the Admin Panel.
          </p>
        </div>
      </section>

      <section className="py-16 sm:py-20 bg-[var(--ve-bg)]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          {loading ? (
            <div className="py-12 text-center text-sm uppercase tracking-[0.2em] text-[#6E675C]">Loading team...</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {members.map((m) => (
                <article key={m.id} className="bg-white border border-[#E5DFD3] overflow-hidden flex flex-col">
                  <div className="aspect-[4/3] bg-[#1C1B1A] overflow-hidden">
                    <img
                      src={m.photo_url || '/uploads/placeholders/team-placeholder.svg'}
                      alt={m.name}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-7 space-y-3 flex-1">
                    <div className="text-[11px] uppercase tracking-[0.18em] text-[#8E6F2B] font-semibold">
                      {m.role}
                    </div>
                    <h2 className="font-display text-2xl font-semibold text-[#18181B]">{m.name}</h2>
                    {m.bio && <p className="text-sm text-[#5E574D] leading-relaxed">{m.bio}</p>}
                    {m.responsibilities && (
                      <div className="pt-3 border-t border-[#EFEAE0] text-xs text-[#4B443B]">
                        <span className="font-semibold uppercase tracking-wider text-[#18181B]">Responsibilities: </span>
                        {m.responsibilities}
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
