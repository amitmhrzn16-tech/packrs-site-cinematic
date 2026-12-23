import { Link } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import { site } from '../lib/site.js';
import PageHeader from '../components/site/PageHeader.jsx';
import CityRates from '../components/site/CityRates.jsx';
import DynamicSeo from '../components/site/DynamicSeo.jsx';
import { useSiteContent } from '../lib/useSiteContent.js';
import { defaultsFor } from '../lib/contentSchema.js';

const neighborhoods = {
  Kathmandu: ['Hadigaun', 'Thamel', 'New Road', 'Baneshwor', 'Koteshwor', 'Maharajgunj', 'Basundhara', 'Chabahil', 'Boudha', 'Kalanki', 'Kalimati', 'Sinamangal', 'Gongabu'],
  Lalitpur:  ['Patan', 'Jawalakhel', 'Pulchowk', 'Kupondole', 'Satdobato', 'Lagankhel', 'Ekantakuna', 'Sanepa', 'Imadol'],
  Bhaktapur: ['Bhaktapur Durbar Square', 'Suryabinayak', 'Kaushaltar', 'Sallaghari', 'Jagati', 'Balkot'],
  Kirtipur:  ['Kirtipur Old Town', 'Naya Bazar', 'Panga'],
  'Madhyapur Thimi': ['Thimi', 'Bode', 'Nagadesh'],
};

export default function CoveragePage() {
  const t = useSiteContent('coverage', defaultsFor('coverage'));
  return (
    <>
      <DynamicSeo page="coverage" />
      <PageHeader eyebrow={t.eyebrow} title={t.title} description={t.description} />
      <section className="pb-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <h2 className="mb-6 font-display text-2xl font-bold">Inside Kathmandu Valley</h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Object.entries(neighborhoods).map(([city, hoods]) => (
              <div key={city} className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
                <div className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-packrs-orange" />
                  <h3 className="font-display text-lg font-bold">{city}</h3>
                </div>
                <ul className="mt-4 flex flex-wrap gap-1.5">
                  {hoods.map((h) => (
                    <li key={h} className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-white/60">{h}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-16"><CityRates /></div>
          <p className="mt-4 text-white/70">
            <a href="/delivery" className="text-packrs-teal underline underline-offset-4">More about delivery outside the valley</a>
          </p>

          <div className="mt-12 rounded-3xl border border-white/10 bg-white/[0.04] p-8 text-center sm:p-12">
            <h3 className="font-display text-2xl font-bold">{t.no_area_heading}</h3>
            <p className="mx-auto mt-3 max-w-xl text-sm text-white/60">{t.no_area_body}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <a href={`tel:${site.phone}`} className="btn-glow">Call {site.phoneDisplay}</a>
              <Link to="/contact" className="btn-ghost">Send a message</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
