import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  addWorkingDays,
  nonWorkingReason,
  REGIONS,
  NATIONAL_HOLIDAYS,
  ANNIVERSARY_DAYS,
} from './payment-dates.mjs';

const due = (served, region = '', days = 20) => addWorkingDays(served, days, region).date;

test('served 3 Dec 2026: 20th working day is 13 Jan 2027', () => {
  assert.equal(due('2026-12-03'), '2027-01-13');
});
test('served 4 Dec 2026: 14 Jan 2027', () => {
  assert.equal(due('2026-12-04'), '2027-01-14');
});
test('served 10 Dec 2026: 20 Jan 2027', () => {
  assert.equal(due('2026-12-10'), '2027-01-20');
});
test('served 3 Mar 2027 with no region: 2 Apr 2027', () => {
  assert.equal(due('2027-03-03'), '2027-04-02');
});
test('Otago anniversary (22 Mar) pushes it to 5 Apr', () => {
  assert.equal(due('2027-03-03', 'otago'), '2027-04-05');
});
test('Southland anniversary (30 Mar) pushes it to 5 Apr', () => {
  assert.equal(due('2027-03-03', 'southland'), '2027-04-05');
});
test('Auckland anniversary (1 Feb 2027) in a January claim', () => {
  assert.equal(due('2027-01-11'), '2027-02-09');
  assert.equal(due('2027-01-11', 'auckland'), '2027-02-10');
});
test('Canterbury Show Day (12 Nov 2027)', () => {
  assert.equal(due('2027-11-01'), '2027-11-29');
  assert.equal(due('2027-11-01', 'canterbury'), '2027-11-30');
});
test('skipped days carry a reason', () => {
  const { skipped } = addWorkingDays('2027-03-03', 20, 'otago');
  assert.equal(skipped.find((s) => s.date === '2027-03-22').label, 'Otago anniversary day');
  assert.equal(skipped.find((s) => s.date === '2027-03-26').label, 'Good Friday');
  assert.equal(skipped.find((s) => s.date === '2027-03-06').label, 'Saturday');
});
test('the day of service is day zero', () => {
  assert.equal(due('2027-03-01', '', 1), '2027-03-02');
});
test('5 working days', () => {
  assert.equal(due('2027-03-24', '', 5), '2027-04-02');
});
test('claims that run into 2028 are refused', () => {
  assert.throws(() => due('2027-12-10'), /2028/);
  assert.throws(() => due('2028-11-20'), /2028/);
});
test('bad input is refused', () => {
  assert.throws(() => due('2027-02-30'), /real date/);
  assert.throws(() => due(''), /real date/);
  assert.throws(() => due('2025-12-01'), /before 1 January 2026/);
  assert.throws(() => due('2027-03-01', 'nowhere'), /region/);
  assert.throws(() => due('2027-03-01', '', 0), /whole number/);
  assert.throws(() => due('2027-03-01', '', 2.5), /whole number/);
});

// Independent cross-check. Holidays are worked out here from their rules,
// not read from the engine's tables, and every day is counted again.
const ymd = (d) => d.toISOString().slice(0, 10);
const utc = (y, m, d) => new Date(Date.UTC(y, m - 1, d));
const plus = (d, n) => new Date(d.getTime() + n * 86400000);
const nthMonday = (y, m, n) => {
  const first = utc(y, m, 1);
  return plus(first, ((8 - first.getUTCDay()) % 7) + 7 * (n - 1));
};
const nearestMonday = (d) => {
  for (let off = -3; off <= 3; off += 1) if (plus(d, off).getUTCDay() === 1) return plus(d, off);
  throw new Error('no Monday');
};
const easterSunday = (y) => {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100;
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  return utc(y, month, ((h + l - 7 * m + 114) % 31) + 1);
};
const MATARIKI = { 2027: utc(2027, 6, 25) }; // Schedule, Matariki Act 2022

function nationalByRule(y) {
  const easter = easterSunday(y);
  const days = [
    plus(easter, -2), plus(easter, 1),
    nthMonday(y, 6, 1), MATARIKI[y], nthMonday(y, 10, 4),
  ];
  for (const fixed of [utc(y, 2, 6), utc(y, 4, 25)]) {
    days.push(fixed);
    const wd = fixed.getUTCDay();
    if (wd === 6) days.push(plus(fixed, 2));
    if (wd === 0) days.push(plus(fixed, 1));
  }
  return new Set(days.map(ymd));
}

function anniversaryByRule(y, region) {
  const labour = nthMonday(y, 10, 4);
  const nov = utc(y, 11, 1);
  const firstTuesday = plus(nov, (2 - nov.getUTCDay() + 7) % 7);
  const rules = {
    auckland: () => nearestMonday(utc(y, 1, 29)),
    taranaki: () => nthMonday(y, 3, 2),
    'hawkes-bay': () => plus(labour, -3),
    wellington: () => nearestMonday(utc(y, 1, 22)),
    marlborough: () => plus(labour, 7),
    nelson: () => nearestMonday(utc(y, 2, 1)),
    // second Friday after the first Tuesday in November
    canterbury: () => plus(firstTuesday, 10),
    'south-canterbury': () => nthMonday(y, 9, 4),
    westland: () => nearestMonday(utc(y, 12, 1)),
    otago: () => nearestMonday(utc(y, 3, 23)),
    southland: () => plus(easterSunday(y), 2),
    chatham: () => nearestMonday(utc(y, 11, 30)),
  };
  return region ? ymd(rules[region]()) : null;
}

const national2027 = nationalByRule(2027);

function bruteForce(served, days, region) {
  const anniversary = anniversaryByRule(2027, region);
  let d = new Date(`${served}T00:00:00Z`);
  let count = 0;
  while (count < days) {
    d = plus(d, 1);
    const iso = ymd(d);
    if (iso > '2027-12-31') return 'refused';
    const month = d.getUTCMonth() + 1, day = d.getUTCDate();
    const summer = (month === 12 && day >= 24) || (month === 1 && day <= 5);
    const weekend = d.getUTCDay() === 0 || d.getUTCDay() === 6;
    if (summer || weekend || national2027.has(iso) || iso === anniversary) continue;
    count += 1;
  }
  return ymd(d);
}

test('2027 holiday tables match the rules', () => {
  const table = Object.keys(NATIONAL_HOLIDAYS).filter((k) => k.startsWith('2027'));
  assert.deepEqual(table.sort(), [...national2027].sort());
  for (const { id } of REGIONS.filter((r) => r.id)) {
    const listed = ANNIVERSARY_DAYS[id].filter((k) => k.startsWith('2027'));
    assert.deepEqual(listed, [anniversaryByRule(2027, id)], id);
  }
});

for (const { id, short } of REGIONS) {
  test(`brute-force cross-check, every day of 2027: ${short}`, () => {
    for (let d = utc(2027, 1, 1); d.getUTCFullYear() === 2027; d = plus(d, 1)) {
      const served = ymd(d);
      for (const days of [5, 20]) {
        let got;
        try {
          got = addWorkingDays(served, days, id).date;
          assert.equal(nonWorkingReason(got, id), null);
        } catch (error) {
          if (!(error instanceof RangeError)) throw error;
          got = 'refused';
        }
        assert.equal(got, bruteForce(served, days, id), `${served} +${days}`);
      }
    }
  });
}
