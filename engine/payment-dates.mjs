// NZ working-day counter for payment claims (Construction Contracts Act 2002, s 5).
// Dates are plain calendar dates, written YYYY-MM-DD. All arithmetic is in UTC,
// so the time zone of the computer never moves a date.

export const CONFIRMED_FROM = '2026-01-01';
export const CONFIRMED_THROUGH = '2027-12-31';
export const MAX_DAYS = 200;

export const REGIONS = [
  { id: '', name: 'No region (no anniversary day)', short: 'No region' },
  { id: 'auckland', name: 'Auckland, Northland, Waikato, Bay of Plenty, Gisborne', menu: 'Auckland, Northland, Waikato, BoP, Gisborne', short: 'Auckland' },
  { id: 'taranaki', name: 'Taranaki', short: 'Taranaki' },
  { id: 'hawkes-bay', name: "Hawke's Bay", short: "Hawke's Bay" },
  { id: 'wellington', name: 'Wellington, Manawatu, Whanganui', short: 'Wellington' },
  { id: 'marlborough', name: 'Marlborough', short: 'Marlborough' },
  { id: 'nelson', name: 'Nelson, Tasman, Buller', short: 'Nelson' },
  { id: 'canterbury', name: 'Canterbury', short: 'Canterbury' },
  { id: 'south-canterbury', name: 'South Canterbury', short: 'South Canterbury' },
  { id: 'westland', name: 'Westland', short: 'Westland' },
  { id: 'otago', name: 'Otago', short: 'Otago' },
  { id: 'southland', name: 'Southland', short: 'Southland' },
  { id: 'chatham', name: 'Chatham Islands', short: 'Chatham Islands' },
];

// Observed dates of the national holidays.
export const NATIONAL_HOLIDAYS = {
  '2026-02-06': 'Waitangi Day',
  '2026-04-03': 'Good Friday',
  '2026-04-06': 'Easter Monday',
  '2026-04-25': 'Anzac Day',
  '2026-04-27': 'Anzac Day (Monday observed)',
  '2026-06-01': "King's Birthday",
  '2026-07-10': 'Matariki',
  '2026-10-26': 'Labour Day',
  '2027-02-06': 'Waitangi Day',
  '2027-02-08': 'Waitangi Day (Monday observed)',
  '2027-03-26': 'Good Friday',
  '2027-03-29': 'Easter Monday',
  '2027-04-25': 'Anzac Day',
  '2027-04-26': 'Anzac Day (Monday observed)',
  '2027-06-07': "King's Birthday",
  '2027-06-25': 'Matariki',
  '2027-10-25': 'Labour Day',
};

export const ANNIVERSARY_DAYS = {
  auckland: ['2026-01-26', '2027-02-01'],
  taranaki: ['2026-03-09', '2027-03-08'],
  'hawkes-bay': ['2026-10-23', '2027-10-22'],
  wellington: ['2026-01-19', '2027-01-25'],
  marlborough: ['2026-11-02', '2027-11-01'],
  nelson: ['2026-02-02', '2027-02-01'],
  canterbury: ['2026-11-13', '2027-11-12'],
  'south-canterbury': ['2026-09-28', '2027-09-27'],
  westland: ['2026-11-30', '2027-11-29'],
  otago: ['2026-03-23', '2027-03-22'],
  southland: ['2026-04-07', '2027-03-30'],
  chatham: ['2026-11-30', '2027-11-29'],
};

const DAY_MS = 86400000;

function toTime(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso));
  if (m) {
    const t = Date.UTC(+m[1], +m[2] - 1, +m[3]);
    if (toISO(t) === iso) return t;
  }
  throw new RangeError('Enter a real date.');
}

function toISO(time) {
  return new Date(time).toISOString().slice(0, 10);
}

function regionOf(id) {
  const region = REGIONS.find((r) => r.id === id);
  if (!region) throw new RangeError('Unknown region.');
  return region;
}

// Why a date is not a working day, or null if it is one.
export function nonWorkingReason(iso, regionId = '') {
  const time = toTime(iso);
  const region = regionOf(regionId);
  const monthDay = iso.slice(5);
  if (monthDay >= '12-24' || monthDay <= '01-05') {
    return { kind: 'summer', label: '24 December to 5 January' };
  }
  const weekday = new Date(time).getUTCDay();
  if (weekday === 6) return { kind: 'weekend', label: 'Saturday' };
  if (weekday === 0) return { kind: 'weekend', label: 'Sunday' };
  if (Object.hasOwn(NATIONAL_HOLIDAYS, iso)) {
    return { kind: 'holiday', label: NATIONAL_HOLIDAYS[iso] };
  }
  if (region.id && ANNIVERSARY_DAYS[region.id].includes(iso)) {
    return { kind: 'holiday', label: `${region.short} anniversary day` };
  }
  return null;
}

/**
 * The date of the Nth working day after the day the claim is served.
 * The day of service is day zero. Throws a RangeError with a plain message
 * for bad input, or when the count would leave the confirmed dates.
 */
export function addWorkingDays(served, days = 20, regionId = '') {
  let time = toTime(served);
  regionOf(regionId);
  if (!Number.isInteger(days) || days < 1 || days > MAX_DAYS) {
    throw new RangeError(`Enter a whole number of working days from 1 to ${MAX_DAYS}.`);
  }
  if (served < CONFIRMED_FROM) {
    throw new RangeError('Dates before 1 January 2026 are not supported.');
  }
  const tooLate =
    'This count runs past 31 December 2027. 2028 anniversary day dates are not officially published yet, so no date is given.';
  if (served > CONFIRMED_THROUGH) throw new RangeError(tooLate);

  const skipped = [];
  let counted = 0;
  let iso = served;
  while (counted < days) {
    time += DAY_MS;
    iso = toISO(time);
    if (iso > CONFIRMED_THROUGH) throw new RangeError(tooLate);
    const reason = nonWorkingReason(iso, regionId);
    if (reason) skipped.push({ date: iso, ...reason });
    else counted += 1;
  }
  return { date: iso, served, days, region: regionId, skipped };
}
