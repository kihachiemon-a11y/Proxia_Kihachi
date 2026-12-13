import type { FuzzyDate } from './types';

/** Parse the mixed date formats in the ADB ("2023-04", "2024-2025", "2021-", "2026-11-12(?)"). */
export function parseFuzzyDate(input: string | undefined | null): FuzzyDate {
  const raw = (input ?? '').trim();
  const uncertain = /\?|頃/.test(raw);
  const clean = raw.replace(/\(\?\)|\?/g, '').trim();
  let m = clean.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) return { raw, sortKey: `${m[1]}-${m[2]}-${m[3]}`, precision: 'day', uncertain };
  m = clean.match(/^(\d{4})-(\d{2})$/);
  if (m) return { raw, sortKey: `${m[1]}-${m[2]}-${lastDayOfMonth(Number(m[1]), Number(m[2]))}`, precision: 'month', uncertain };
  m = clean.match(/^(\d{4})-(\d{4})$/);
  if (m) return { raw, sortKey: `${m[1]}-12-31`, precision: 'range', uncertain };
  m = clean.match(/^(\d{4})-継続$/);
  if (m) return { raw, sortKey: `${m[1]}-12-31`, precision: 'range', uncertain };
  m = clean.match(/^(\d{4})$/);
  if (m) return { raw, sortKey: `${m[1]}-12-31`, precision: 'year', uncertain };
  m = clean.match(/(\d{4})/);
  if (m) return { raw, sortKey: `${m[1]}-12-31`, precision: 'unknown', uncertain };
  return { raw, sortKey: '', precision: 'unknown', uncertain: true };
}

function lastDayOfMonth(year: number, month: number): string {
  const d = new Date(year, month, 0).getDate();
  return String(d).padStart(2, '0');
}

/** End-of-period key – used when a range like "2024-2025" should sort by its latest point. */
export function endKey(d: FuzzyDate): string {
  const m = d.raw.match(/^(\d{4})-(\d{4})/);
  if (m) return `${m[2]}-12-31`;
  if (d.precision === 'year') return `${d.sortKey.slice(0, 4)}-12-31`;
  if (d.precision === 'month') return d.sortKey;
  return d.sortKey;
}

export function formatFuzzyDate(d: FuzzyDate | undefined): string {
  if (!d || !d.raw) return '—';
  switch (d.precision) {
    case 'day': {
      const [y, mo, da] = d.sortKey.split('-');
      return `${y}.${mo}.${da}`;
    }
    case 'month': {
      const [y, mo] = d.sortKey.split('-');
      return `${y}年${Number(mo)}月`;
    }
    case 'year':
      return d.sortKey.slice(0, 4) + '年';
    case 'range':
      return d.raw.replace('-', '〜').replace(/〜$/, '〜継続').replace('継続', '継続');
    default:
      return d.raw;
  }
}

export function yearOf(d: FuzzyDate | undefined): number | undefined {
  if (!d?.sortKey) return undefined;
  return Number(d.sortKey.slice(0, 4));
}

export const compareDesc = (a: FuzzyDate, b: FuzzyDate) => (a.sortKey < b.sortKey ? 1 : a.sortKey > b.sortKey ? -1 : 0);
export const compareAsc = (a: FuzzyDate, b: FuzzyDate) => -compareDesc(a, b);
