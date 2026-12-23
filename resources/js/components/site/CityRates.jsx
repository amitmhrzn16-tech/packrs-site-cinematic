import { useEffect, useState } from 'react';
import { api } from '../../lib/api.js';

const rs = (n) => `Rs ${Number(n).toLocaleString('en-IN')}`;

/** Prices from Kathmandu to the main cities. Shows nothing if they can't be read. */
export default function CityRates() {
  const [cities, setCities] = useState([]);
  useEffect(() => { api.cityRates().then(setCities).catch(() => {}); }, []);
  if (!cities.length) return null;

  return (
    <section>
      <h2 className="font-display text-2xl font-bold">Kathmandu to main cities, up to 2 kg</h2>
      <div className="mt-6 overflow-x-auto rounded-2xl border border-white/10">
        <table className="w-full text-left text-sm">
          <thead className="bg-white/[0.04] text-white/60">
            <tr>
              <th scope="col" className="px-4 py-3 font-semibold">City</th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">Branch pickup</th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">Home delivery</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {cities.map((c) => (
              <tr key={c.path}>
                <th scope="row" className="px-4 py-3 font-medium">
                  <a href={c.path} className="text-packrs-teal underline underline-offset-4">{c.name}</a>
                </th>
                <td className="px-4 py-3 text-right tabular-nums">{rs(c.branch_rate)}</td>
                <td className="px-4 py-3 text-right tabular-nums">{rs(c.home_rate)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
