import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, AlertCircle, MessageCircle, CalendarCheck } from 'lucide-react';
import { useSite } from '../../context/SiteContext';

const EVENT_TYPES = [
  'Wedding Grand Entry',
  'Varmala & Reception',
  'Sangeet Night',
  'Haldi / Mehendi Celebration',
  'Baraat Welcome',
  'Corporate / Cultural Event',
  'Other Celebration'
];

export default function BookingPage() {
  const [searchParams] = useSearchParams();
  const { getWhatsAppUrl } = useSite();
  const [services, setServices] = useState([]);

  const initialService = searchParams.get('service');
  const [form, setForm] = useState({
    customer_name: '',
    mobile_number: '',
    whatsapp_number: '',
    event_type: 'Wedding Grand Entry',
    event_date: '',
    event_city: '',
    venue_name: '',
    required_services: initialService ? [initialService] : [],
    message: ''
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    document.title = 'Enquiry & Booking | VIJAY EVENT';
    fetch('/api/public/services')
      .then((r) => r.json())
      .then((res) => setServices(res.services || []));
  }, []);

  const toggleService = (name) => {
    setForm((prev) => {
      const exists = prev.required_services.includes(name);
      return {
        ...prev,
        required_services: exists
          ? prev.required_services.filter((s) => s !== name)
          : [...prev.required_services, name]
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/public/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, source: 'booking' })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to submit booking request.');
      setResult(data);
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
            ENQUIRY & BOOKING REQUEST
          </div>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold max-w-3xl">
            Check Availability for Your Celebration
          </h1>
          <p className="text-[#B5AEA2] mt-4 max-w-2xl">
            Submit your event details below. Please note that submitting this form creates a booking request and is not an automatic confirmation until our production team reviews date availability and venue requirements.
          </p>
        </div>
      </section>

      <section className="py-16 bg-[var(--ve-bg)]">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          {result ? (
            <div className="bg-white border border-[#D4CCC0] p-8 sm:p-12 space-y-6">
              <div className="flex items-center gap-3 text-emerald-800">
                <CheckCircle2 className="w-7 h-7 shrink-0" />
                <h2 className="font-display text-3xl font-semibold">Booking Request Received</h2>
              </div>
              <div className="bg-[#FAF7F2] border border-[#E5DFD3] p-5 space-y-2 text-sm">
                <div>
                  <span className="font-semibold text-[#18181B]">Reference ID:</span>{' '}
                  <span className="font-mono text-[#8E6F2B] font-semibold">{result.bookingRef}</span>
                </div>
                <div>
                  <span className="font-semibold text-[#18181B]">Current Status:</span>{' '}
                  <span className="inline-block px-2 py-0.5 bg-amber-100 text-amber-900 text-xs font-semibold uppercase tracking-wider">
                    {result.status} (Pending Review)
                  </span>
                </div>
              </div>
              <p className="text-[#4B443B] leading-relaxed">{result.message}</p>
              <div className="flex flex-wrap gap-4 pt-2">
                <a
                  href={getWhatsAppUrl(
                    `Hello Vijay Event, I just submitted a booking request (Ref: ${result.bookingRef}) for ${form.event_date} in ${form.event_city}.`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#1B5E3A] text-white text-xs font-semibold uppercase tracking-[0.15em]"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Share Reference on WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setResult(null);
                    setForm({
                      customer_name: '',
                      mobile_number: '',
                      whatsapp_number: '',
                      event_type: 'Wedding Grand Entry',
                      event_date: '',
                      event_city: '',
                      venue_name: '',
                      required_services: [],
                      message: ''
                    });
                  }}
                  className="px-6 py-3 border border-[#D4CCC0] text-xs font-semibold uppercase tracking-[0.15em]"
                >
                  Submit Another Request
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="bg-white border border-[#E5DFD3] p-6 sm:p-10 space-y-8">
              <div className="border-b border-[#EFEAE0] pb-4 flex items-center gap-2.5 text-xs uppercase tracking-[0.18em] text-[#8E6F2B] font-semibold">
                <CalendarCheck className="w-4 h-4" />
                <span>Event & Contact Information</span>
              </div>

              {error && (
                <div className="p-4 bg-red-50 border border-red-200 text-red-800 text-sm flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#3D3933] mb-2">
                    Customer Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.customer_name}
                    onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                    placeholder="Your full name"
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
                    placeholder="+91 98XXX XXXXX"
                    className="w-full px-4 py-3 border border-[#D8D0C1] bg-[#FAF7F2]/50 focus:outline-none focus:border-[#18181B]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#3D3933] mb-2">
                    WhatsApp Number
                  </label>
                  <input
                    type="tel"
                    value={form.whatsapp_number}
                    onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })}
                    placeholder="Same as mobile if left blank"
                    className="w-full px-4 py-3 border border-[#D8D0C1] bg-[#FAF7F2]/50 focus:outline-none focus:border-[#18181B]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#3D3933] mb-2">
                    Event Type *
                  </label>
                  <select
                    required
                    value={form.event_type}
                    onChange={(e) => setForm({ ...form, event_type: e.target.value })}
                    className="w-full px-4 py-3 border border-[#D8D0C1] bg-[#FAF7F2]/50 focus:outline-none focus:border-[#18181B]"
                  >
                    {EVENT_TYPES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#3D3933] mb-2">
                    Event Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={form.event_date}
                    onChange={(e) => setForm({ ...form, event_date: e.target.value })}
                    className="w-full px-4 py-3 border border-[#D8D0C1] bg-[#FAF7F2]/50 focus:outline-none focus:border-[#18181B]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#3D3933] mb-2">
                    Event City (Rajasthan) *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.event_city}
                    onChange={(e) => setForm({ ...form, event_city: e.target.value })}
                    placeholder="e.g., Jaipur, Udaipur, Jodhpur, Kota"
                    className="w-full px-4 py-3 border border-[#D8D0C1] bg-[#FAF7F2]/50 focus:outline-none focus:border-[#18181B]"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#3D3933] mb-2">
                    Venue Name
                  </label>
                  <input
                    type="text"
                    value={form.venue_name}
                    onChange={(e) => setForm({ ...form, venue_name: e.target.value })}
                    placeholder="Hotel, Palace, Resort, or Garden Name"
                    className="w-full px-4 py-3 border border-[#D8D0C1] bg-[#FAF7F2]/50 focus:outline-none focus:border-[#18181B]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#3D3933] mb-3">
                  Required Services
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {services.map((svc) => {
                    const checked = form.required_services.includes(svc.name);
                    return (
                      <label
                        key={svc.id}
                        className={`flex items-center gap-3 p-3.5 border cursor-pointer transition-colors ${
                          checked
                            ? 'border-[#18181B] bg-[#FAF7F2]'
                            : 'border-[#E5DFD3] bg-white hover:border-[#C9A24D]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleService(svc.name)}
                          className="accent-[#18181B] w-4 h-4"
                        />
                        <span className="text-sm font-medium text-[#18181B]">{svc.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#3D3933] mb-2">
                  Additional Message / Entry Vision
                </label>
                <textarea
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Share indoor/outdoor details, guest count, preferred song cue, or any special requests..."
                  className="w-full px-4 py-3 border border-[#D8D0C1] bg-[#FAF7F2]/50 focus:outline-none focus:border-[#18181B]"
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-[#EFEAE0]">
                <p className="text-xs text-[#6E675C]">
                  * Submitting this request does not confirm a booking until reviewed and approved by our team.
                </p>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-8 py-4 bg-[#18181B] text-[#FAF7F2] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[var(--ve-accent)] hover:text-[#18181B] transition-colors disabled:opacity-50 shrink-0"
                >
                  {submitting ? 'Submitting Request...' : 'Submit Booking Request'}
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
