import { useEffect, useState } from 'react';
import { Phone, Mail, MapPin, MessageCircle, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import { useSite } from '../../context/SiteContext';

export default function ContactPage() {
  const { siteData, getWhatsAppUrl } = useSite();
  const contact = siteData?.settings?.contact || {};
  const socialLinks = siteData?.socialLinks || [];

  const [form, setForm] = useState({
    customer_name: '',
    mobile_number: '',
    email: '',
    event_city: '',
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  useEffect(() => {
    document.title = 'Contact Us | VIJAY EVENT';
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/public/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, source: 'contact' })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to send message.');
      setSent(true);
      setForm({ customer_name: '', mobile_number: '', email: '', event_city: '', message: '' });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <section className="bg-[#141416] text-[#FAF7F2] py-16 sm:py-20 border-b border-[#2C2925]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="text-[11px] uppercase tracking-[0.25em] text-[var(--ve-accent)] mb-3">
            GET IN TOUCH
          </div>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold">
            Contact VIJAY EVENT
          </h1>
          <p className="text-[#B5AEA2] mt-4 max-w-2xl">
            Reach our production desk for consultations, venue walkthroughs, and special effects planning across Rajasthan.
          </p>
        </div>
      </section>

      <section className="py-16 bg-[var(--ve-bg)]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-[#E5DFD3] p-8 space-y-6">
              <h2 className="font-display text-3xl font-semibold text-[#18181B]">Business Details</h2>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[var(--ve-accent)] shrink-0 mt-1" />
                  <div>
                    <div className="text-xs uppercase tracking-wider text-[#6E675C]">Phone</div>
                    <div className="font-medium text-[#18181B] mt-0.5">{contact.phone}</div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MessageCircle className="w-4 h-4 text-[var(--ve-accent)] shrink-0 mt-1" />
                  <div>
                    <div className="text-xs uppercase tracking-wider text-[#6E675C]">WhatsApp</div>
                    <div className="font-medium text-[#18181B] mt-0.5">{contact.whatsapp}</div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[var(--ve-accent)] shrink-0 mt-1" />
                  <div>
                    <div className="text-xs uppercase tracking-wider text-[#6E675C]">Email</div>
                    <div className="font-medium text-[#18181B] mt-0.5">{contact.email}</div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[var(--ve-accent)] shrink-0 mt-1" />
                  <div>
                    <div className="text-xs uppercase tracking-wider text-[#6E675C]">Address</div>
                    <div className="font-medium text-[#18181B] mt-0.5">{contact.address}</div>
                  </div>
                </div>

                {contact.workingHours && (
                  <div className="flex items-start gap-3">
                    <Clock className="w-4 h-4 text-[var(--ve-accent)] shrink-0 mt-1" />
                    <div>
                      <div className="text-xs uppercase tracking-wider text-[#6E675C]">Hours</div>
                      <div className="font-medium text-[#18181B] mt-0.5">{contact.workingHours}</div>
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-[#EFEAE0] space-y-3">
                <a
                  href={getWhatsAppUrl()}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#1B5E3A] text-white text-xs font-semibold uppercase tracking-[0.15em]"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Open WhatsApp Chat</span>
                </a>

                {socialLinks.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-2">
                    {socialLinks.map((s) => (
                      <a
                        key={s.id}
                        href={s.url}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 border border-[#DCD4C6] text-xs uppercase tracking-wider text-[#3D3933] hover:border-[#18181B]"
                      >
                        {s.label}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form onSubmit={handleSubmit} className="bg-white border border-[#E5DFD3] p-8 space-y-6">
              <h2 className="font-display text-3xl font-semibold text-[#18181B]">Send a Message</h2>

              {sent && (
                <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span>Thank you! Your message has been received and logged for our team.</span>
                </div>
              )}

              {error && (
                <div className="p-4 bg-red-50 border border-red-200 text-red-800 text-sm flex items-center gap-2.5">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#3D3933] mb-2">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.customer_name}
                    onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                    className="w-full px-4 py-3 border border-[#D8D0C1] bg-[#FAF7F2]/50 focus:outline-none focus:border-[#18181B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#3D3933] mb-2">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={form.mobile_number}
                    onChange={(e) => setForm({ ...form, mobile_number: e.target.value })}
                    className="w-full px-4 py-3 border border-[#D8D0C1] bg-[#FAF7F2]/50 focus:outline-none focus:border-[#18181B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#3D3933] mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-4 py-3 border border-[#D8D0C1] bg-[#FAF7F2]/50 focus:outline-none focus:border-[#18181B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#3D3933] mb-2">
                    City
                  </label>
                  <input
                    type="text"
                    value={form.event_city}
                    onChange={(e) => setForm({ ...form, event_city: e.target.value })}
                    placeholder="e.g., Jaipur"
                    className="w-full px-4 py-3 border border-[#D8D0C1] bg-[#FAF7F2]/50 focus:outline-none focus:border-[#18181B]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#3D3933] mb-2">
                  Message *
                </label>
                <textarea
                  rows={5}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full px-4 py-3 border border-[#D8D0C1] bg-[#FAF7F2]/50 focus:outline-none focus:border-[#18181B]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="px-8 py-3.5 bg-[#18181B] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[var(--ve-accent)] hover:text-[#18181B] transition-colors disabled:opacity-50"
              >
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
