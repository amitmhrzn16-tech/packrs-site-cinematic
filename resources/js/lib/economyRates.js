// Economy international price list for Packrs Courier, in NPR.
//
// Companion to `internationalRates.js` (DHL Express): the same page, two service
// levels. Every figure is the price a customer pays, exactly as the list of
// 1 January 2027 prints it.
//
// How the list prices a parcel:
//  - 1 to 5 kg: one price for the whole parcel.
//  - Above 5 kg: a price per kg times the weight. The bands start at 5, 10 and
//    20 kg, or at the weight the terms name (16 kg for New Zealand and for the
//    duty-paid service to the USA and Canada).
//  - Part of a kg counts as a full kg.

export const ECON_META = {
  service: 'Packrs Economy · Export from Nepal',
  currency: 'NPR',
  effectiveFrom: '1 January 2027',
};

export const ECON_SLAB_MAX_KG = 5;
export const ECON_MAX_KG = 500;

// `rates` holds the 1, 2, 3, 4 and 5 kg prices, or null when the service starts
// heavier. `perKg` holds [from kg, price per kg]. `halfKg` is the only price of a
// service that takes nothing heavier than 0.5 kg.
export const ECON_ROUTES = {
  ANDORRA: {
    name: 'Andorra',
    covers: 'UPS Saver',
    rates: [9288, 10066, 10844, 11623, 12400],
    perKg: [[5, 2481], [10, 1629], [20, 1322]],
  },
  AUS: {
    name: 'Australia',
    covers: 'Standard service',
    rates: [2475, 3225, 3975, 4725, 5475],
    perKg: [[5, 1095], [10, 922], [20, 836]],
  },
  AUSTRIA: {
    name: 'Austria',
    covers: 'DPD',
    rates: [2867, 3644, 4422, 5331, 6108],
    perKg: [[5, 1222], [10, 1022], [20, 903]],
  },
  BELGIUM: {
    name: 'Belgium',
    covers: 'UPS Standard',
    rates: [2353, 3180, 4006, 4824, 5651],
    perKg: [[5, 1130], [10, 970], [20, 882]],
  },
  BULGARIA: {
    name: 'Bulgaria',
    covers: 'UPS Standard',
    rates: [2884, 3770, 4666, 5562, 6457],
    perKg: [[5, 1291], [10, 1081], [20, 964]],
  },
  CAFOOD: {
    name: 'Canada, food accepted',
    covers: 'No meat or dairy, duty and tax extra, from 5 kg',
    rates: null,
    perKg: [[5, 2365], [10, 1540], [20, 1403]],
  },
  CADDP: {
    name: 'Canada, non-food',
    covers: 'Duty and tax included, from 5 kg',
    rates: null,
    perKg: [[5, 2228], [10, 1595], [16, 1289]],
  },
  CANARYISLANDS: {
    name: 'Canary Islands',
    covers: 'UPS Saver',
    rates: [9288, 10066, 10844, 11623, 12400],
    perKg: [[5, 2481], [10, 1629], [20, 1322]],
  },
  CEUTA: {
    name: 'Ceuta',
    covers: 'UPS Saver',
    rates: [9288, 10066, 10844, 11623, 12400],
    perKg: [[5, 2481], [10, 1629], [20, 1322]],
  },
  CHANNELISLANDS: {
    name: 'Channel Islands',
    covers: 'UPS Saver',
    rates: [9288, 10066, 10844, 11623, 12400],
    perKg: [[5, 2481], [10, 1629], [20, 1322]],
  },
  CROATIA: {
    name: 'Croatia',
    covers: 'UPS Standard',
    rates: [2884, 3770, 4666, 5562, 6457],
    perKg: [[5, 1291], [10, 1081], [20, 964]],
  },
  CYPRUS: {
    name: 'Cyprus',
    covers: 'FedEx Economy',
    rates: [8234, 8974, 9714, 10454, 11195],
    perKg: [[5, 2239], [10, 1489], [20, 1293]],
  },
  CZECHREPUBLIC: {
    name: 'Czech Republic',
    covers: 'UPS Standard',
    rates: [2727, 3583, 4430, 5287, 6142],
    perKg: [[5, 1229], [10, 1041], [20, 932]],
  },
  DENMARK: {
    name: 'Denmark',
    covers: 'UPS Standard',
    rates: [2757, 3612, 4459, 5315, 6172],
    perKg: [[5, 1234], [10, 1044], [20, 931]],
  },
  ESTONIA: {
    name: 'Estonia',
    covers: 'UPS Standard',
    rates: [2884, 3770, 4666, 5562, 6457],
    perKg: [[5, 1291], [10, 1081], [20, 964]],
  },
  FINLAND: {
    name: 'Finland',
    covers: 'UPS Standard',
    rates: [3012, 3869, 4725, 5581, 6437],
    perKg: [[5, 1287], [10, 1075], [20, 958]],
  },
  FRANCE: {
    name: 'France',
    covers: 'UPS Standard',
    rates: [2757, 3612, 4479, 5355, 6222],
    perKg: [[5, 1244], [10, 1044], [20, 931]],
  },
  GERMANY: {
    name: 'Germany',
    covers: 'DPD',
    rates: [2352, 3130, 3907, 4685, 5463],
    perKg: [[5, 1093], [10, 945], [20, 862]],
  },
  GREECE: {
    name: 'Greece',
    covers: 'UPS Standard',
    rates: [2884, 3770, 4666, 5562, 6457],
    perKg: [[5, 1291], [10, 1081], [20, 964]],
  },
  HUNGARY: {
    name: 'Hungary',
    covers: 'UPS Standard',
    rates: [2884, 3770, 4666, 5562, 6457],
    perKg: [[5, 1291], [10, 1081], [20, 964]],
  },
  IRELAND: {
    name: 'Ireland',
    covers: 'UPS Standard',
    rates: [3012, 3869, 4725, 5581, 6437],
    perKg: [[5, 1287], [10, 1075], [20, 958]],
  },
  ITALY: {
    name: 'Italy',
    covers: 'UPS Standard',
    rates: [2757, 3612, 4459, 5315, 6172],
    perKg: [[5, 1234], [10, 1044], [20, 931]],
  },
  JPNEXP: {
    name: 'Japan, Express Service',
    covers: 'Extra box NPR 160',
    rates: [2930, 3619, 4308, 4996, 5685],
    perKg: [[5, 1159], [10, 798], [20, 677]],
  },
  JPNJP: {
    name: 'Japan, JP Delivery',
    covers: 'Medicine NPR 400 extra',
    rates: [2310, 3190, 3850, 4510, 5390],
    perKg: [[5, 1078], [10, 880], [20, 715]],
    customsPerBox: 1600,
  },
  LATVIA: {
    name: 'Latvia',
    covers: 'UPS Standard',
    rates: [2884, 3770, 4666, 5562, 6457],
    perKg: [[5, 1291], [10, 1081], [20, 964]],
  },
  LIECHTENSTEIN: {
    name: 'Liechtenstein',
    covers: 'DPD',
    rates: [2567, 3345, 4123, 5050, 5828],
    perKg: [[5, 1166], [10, 989], [20, 897]],
  },
  LITHUANIA: {
    name: 'Lithuania',
    covers: 'UPS Standard',
    rates: [2884, 3770, 4666, 5562, 6457],
    perKg: [[5, 1291], [10, 1081], [20, 964]],
  },
  LUXEMBOURG: {
    name: 'Luxembourg',
    covers: 'UPS Standard',
    rates: [2353, 3180, 4006, 4824, 5651],
    perKg: [[5, 1130], [10, 970], [20, 882]],
  },
  MYS: {
    name: 'Malaysia',
    covers: 'Standard service',
    rates: [1648, 2119, 2589, 3060, 3531],
    perKg: [[5, 706], [10, 530], [20, 441]],
  },
  MALTA: {
    name: 'Malta',
    covers: 'FedEx Economy',
    rates: [8234, 8974, 9714, 10454, 11195],
    perKg: [[5, 2239], [10, 1489], [20, 1293]],
  },
  MELILLA: {
    name: 'Melilla',
    covers: 'UPS Saver',
    rates: [9288, 10066, 10844, 11623, 12400],
    perKg: [[5, 2481], [10, 1629], [20, 1322]],
  },
  MONACO: {
    name: 'Monaco',
    covers: 'UPS Standard',
    rates: [2757, 3612, 4459, 5315, 6172],
    perKg: [[5, 1234], [10, 1044], [20, 931]],
  },
  NETHERLANDS: {
    name: 'Netherlands',
    covers: 'UPS Standard',
    rates: [2284, 3121, 3997, 4833, 5710],
    perKg: [[5, 1142], [10, 997], [20, 904]],
  },
  NZL: {
    name: 'New Zealand',
    covers: 'From 5 kg',
    rates: null,
    perKg: [[5, 1980], [10, 1375], [16, 1155]],
  },
  NORWAY: {
    name: 'Norway',
    covers: 'UPS Saver',
    rates: [8712, 9490, 10267, 11045, 11823],
    perKg: [[5, 2365], [10, 1571], [20, 1330]],
  },
  POLAND: {
    name: 'Poland',
    covers: 'UPS Standard',
    rates: [2727, 3583, 4430, 5287, 6142],
    perKg: [[5, 1229], [10, 1041], [20, 932]],
  },
  PORTUGAL: {
    name: 'Portugal',
    covers: 'UPS Standard',
    rates: [3012, 3869, 4725, 5581, 6437],
    perKg: [[5, 1287], [10, 1075], [20, 958]],
  },
  QAT: {
    name: 'Qatar',
    covers: 'Standard service',
    rates: [3115, 4738, 6025, 6399, 7069],
    perKg: [[5, 1414], [10, 990], [20, 715]],
  },
  ROMANIA: {
    name: 'Romania',
    covers: 'UPS Standard',
    rates: [2884, 3770, 4666, 5562, 6457],
    perKg: [[5, 1291], [10, 1081], [20, 964]],
  },
  SLOVAKIA: {
    name: 'Slovakia',
    covers: 'UPS Standard',
    rates: [2884, 3770, 4666, 5562, 6457],
    perKg: [[5, 1291], [10, 1081], [20, 964]],
  },
  SLOVENIA: {
    name: 'Slovenia',
    covers: 'UPS Standard',
    rates: [2884, 3770, 4666, 5562, 6457],
    perKg: [[5, 1291], [10, 1081], [20, 964]],
  },
  KOR: {
    name: 'South Korea',
    covers: 'Standard service',
    rates: [2119, 2825, 3531, 4237, 4943],
    perKg: [[5, 989], [10, 633], [20, 495]],
  },
  SPAIN: {
    name: 'Spain',
    covers: 'UPS Standard',
    rates: [3012, 3869, 4725, 5581, 6437],
    perKg: [[5, 1287], [10, 1075], [20, 958]],
  },
  SWEDEN: {
    name: 'Sweden',
    covers: 'UPS Standard',
    rates: [3012, 3869, 4725, 5581, 6437],
    perKg: [[5, 1287], [10, 1075], [20, 958]],
  },
  SWITZERLAND: {
    name: 'Switzerland',
    covers: 'UPS Saver',
    rates: [8712, 9490, 10267, 11045, 11823],
    perKg: [[5, 2365], [10, 1571], [20, 1330]],
  },
  TURKEY: {
    name: 'Turkey',
    covers: 'UPS Saver',
    rates: [9288, 10066, 10844, 11623, 12400],
    perKg: [[5, 2481], [10, 1629], [20, 1322]],
  },
  UAE: {
    name: 'United Arab Emirates',
    covers: 'Standard service',
    rates: [2200, 2640, 3080, 3520, 3850],
    perKg: [[5, 770], [10, 495], [20, 413]],
  },
  USFOOD: {
    name: 'USA, food accepted',
    covers: 'No meat or dairy, duty and tax extra',
    rates: [4983, 6206, 7437, 8705, 9977],
    perKg: [[5, 1995], [10, 1595], [20, 1430]],
  },
  UK: {
    name: 'United Kingdom',
    covers: 'Standard service',
    rates: [2575, 3333, 3983, 4560, 5136],
    perKg: [[5, 1027], [10, 754], [20, 649]],
  },
  USDDP: {
    name: 'USA, non-food',
    covers: 'Duty and tax included, from 16 kg',
    rates: null,
    perKg: [[16, 1289]],
  },
  HKG: {
    name: 'Hong Kong',
    covers: 'One parcel of up to 0.5 kg',
    rates: null,
    perKg: [],
    halfKg: 495,
  },
};

// Destination country -> services, the usual one first. A country that isn't on
// the list is quoted by hand.
export const ECON_COUNTRY_GROUPS = [
  {
    group: 'Europe & UK',
    countries: {
      Andorra: ['ANDORRA'],
      Austria: ['AUSTRIA'],
      Belgium: ['BELGIUM'],
      Bulgaria: ['BULGARIA'],
      'Canary Islands': ['CANARYISLANDS'],
      Ceuta: ['CEUTA'],
      'Channel Islands': ['CHANNELISLANDS'],
      Croatia: ['CROATIA'],
      Cyprus: ['CYPRUS'],
      'Czech Republic': ['CZECHREPUBLIC'],
      Denmark: ['DENMARK'],
      Estonia: ['ESTONIA'],
      Finland: ['FINLAND'],
      France: ['FRANCE'],
      Germany: ['GERMANY'],
      Greece: ['GREECE'],
      Hungary: ['HUNGARY'],
      Ireland: ['IRELAND'],
      Italy: ['ITALY'],
      Latvia: ['LATVIA'],
      Liechtenstein: ['LIECHTENSTEIN'],
      Lithuania: ['LITHUANIA'],
      Luxembourg: ['LUXEMBOURG'],
      Malta: ['MALTA'],
      Melilla: ['MELILLA'],
      Monaco: ['MONACO'],
      Netherlands: ['NETHERLANDS'],
      Norway: ['NORWAY'],
      Poland: ['POLAND'],
      Portugal: ['PORTUGAL'],
      Romania: ['ROMANIA'],
      Slovakia: ['SLOVAKIA'],
      Slovenia: ['SLOVENIA'],
      Spain: ['SPAIN'],
      Sweden: ['SWEDEN'],
      Switzerland: ['SWITZERLAND'],
      Turkey: ['TURKEY'],
      'United Kingdom': ['UK'],
    },
  },
  {
    group: 'Asia & Middle East',
    countries: {
      'Hong Kong': ['HKG'],
      Japan: ['JPNEXP', 'JPNJP'],
      Malaysia: ['MYS'],
      Qatar: ['QAT'],
      'South Korea': ['KOR'],
      'United Arab Emirates': ['UAE'],
    },
  },
  {
    group: 'Americas',
    countries: {
      Canada: ['CADDP', 'CAFOOD'],
      USA: ['USFOOD', 'USDDP'],
    },
  },
  {
    group: 'Oceania',
    countries: {
      Australia: ['AUS'],
      'New Zealand': ['NZL'],
    },
  },
];

export const ECON_COUNTRIES = Object.assign({}, ...ECON_COUNTRY_GROUPS.map((g) => g.countries));

// Extras and limits. The page says the same in resources/content/international-terms.json.
export const ECON_TERMS = {
  volumetricDivisor: 5000,
  nepalCustomsPerBoxNpr: 1500,
  jpDeliveryCustomsPerBoxNpr: 1600,
  tiaPerKgNpr: 10,
  meatPerKgNpr: 550,
  gheePerBottleNpr: 550,
  remoteAreaEur: 600,
  badAddressEur: 50,
  woodenBoxEur: 12,
  fraSurchargeUsd: 10,
  weightLimitEuropeKg: 28,
  weightLimitUsCanadaKg: 24,
  weightLimitAustraliaKg: 22,
  weightLimitKoreaKg: 25,
  weightLimitUaeMalaysiaKg: 30,
};

/**
 * The price of one shipment. Chargeable weight is the higher of actual and
 * volumetric weight; the caller passes whichever applies. `better` is set when
 * booking the next band's weight costs less than this weight does.
 */
export function calcEconomyRate(country, weightKg, routeCode) {
  const routes = ECON_COUNTRIES[country];
  if (!routes) return { error: 'Country not supported on the Economy network.' };

  const code = routes.includes(routeCode) ? routeCode : routes[0];
  const route = ECON_ROUTES[code];

  const weight = Number(weightKg);
  if (!weight || weight <= 0) return { error: 'Enter a valid weight.' };

  if (route.halfKg) {
    return weight <= 0.5
      ? { rate: route.halfKg, slab: 0.5, route: code, mode: 'slab' }
      : { error: `${route.name} is priced up to 0.5 kg. Call us for a heavier parcel.` };
  }
  if (weight > ECON_MAX_KG) {
    return { error: `Maximum supported weight is ${ECON_MAX_KG} kg. Please contact us for a custom quote.` };
  }

  const billedKg = Math.ceil(weight - 1e-9);
  const cheaper = (rate) => {
    const next = route.perKg
      .filter(([from, perKg]) => from > billedKg && from * perKg < rate)
      .sort((a, b) => a[0] * a[1] - b[0] * b[1])[0];
    return next ? { kg: next[0], rate: next[0] * next[1] } : null;
  };

  if (route.rates && billedKg <= ECON_SLAB_MAX_KG) {
    const rate = route.rates[billedKg - 1];
    return { rate, slab: billedKg, route: code, mode: 'slab', better: cheaper(rate) };
  }

  const start = route.perKg[0][0];
  if (billedKg < start) {
    const other = routes.some((c) => c !== code && ECON_ROUTES[c].rates) ? 'Pick the other service or call us' : 'Call us';
    return { error: `${route.name} is priced from ${start} kg. ${other} for a lighter parcel.` };
  }
  const perKg = route.perKg.findLast(([from]) => from <= billedKg)[1];
  return { rate: billedKg * perKg, perKg, billedKg, route: code, mode: 'perkg', better: cheaper(billedKg * perKg) };
}
