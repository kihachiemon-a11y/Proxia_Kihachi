import { Link, useSearchParams } from 'react-router-dom';
import type { ReactNode } from 'react';
import { ExternalLink, Info } from 'lucide-react';
import type { CampaignStatus, DemandTag, EventCategory, FuzzyDate, SourceDoc, DemandCategoryId } from '../../domain/types';
import { DEMAND_CATEGORY_BY_ID, EVENT_CATEGORY_META, STATUS_META } from '../../domain/taxonomy';
import { formatFuzzyDate } from '../../domain/dates';
import { lookup } from '../../api';

/* ------------------------------------------------------------------ */
/* Event category mark – the 4-lane grammar used across the product    */
/* ------------------------------------------------------------------ */
export const CAT_STYLE: Record<EventCategory, { fg: string; bg: string; glyph: string; hex: string }> = {
  holding: { fg: 'text-px-hold', bg: 'bg-px-hold-wash', glyph: '保', hex: '#3566D6' },
  demand: { fg: 'text-px-demand', bg: 'bg-px-demand-wash', glyph: '要', hex: '#A8570B' },
  response: { fg: 'text-px-resp', bg: 'bg-px-resp-wash', glyph: '対', hex: '#0D7868' },
  result: { fg: 'text-px-result', bg: 'bg-px-result-wash', glyph: '結', hex: '#3B3F48' },
  other: { fg: 'text-px-ink3', bg: 'bg-px-ground', glyph: '他', hex: '#9CA3AF' },
};

export function CatMark({ cat, size = 'md' }: { cat: EventCategory; size?: 'sm' | 'md' }) {
  const st = CAT_STYLE[cat];
  const dim = size === 'sm' ? 'w-5 h-5 text-[10px]' : 'w-6 h-6 text-[11px]';
  return (
    <span
      title={EVENT_CATEGORY_META[cat].label}
      className={`inline-flex items-center justify-center rounded-[5px] font-bold shrink-0 ${dim} ${st.fg} ${st.bg}`}
    >
      {st.glyph}
    </span>
  );
}

export function CatLabel({ cat }: { cat: EventCategory }) {
  const st = CAT_STYLE[cat];
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${st.fg}`}>
      <CatMark cat={cat} size="sm" />
      {EVENT_CATEGORY_META[cat].label}
    </span>
  );
}

/* ------------------------------------------------------------------ */
export function StatusPill({ status, label }: { status: CampaignStatus; label?: string }) {
  const cls: Record<CampaignStatus, string> = {
    ongoing: 'bg-px-demand-wash text-px-demand',
    resolved: 'bg-px-result-wash text-px-result',
    exit_reported: 'bg-px-ground text-px-ink2',
    unknown: 'bg-px-warn-wash text-px-warn',
  };
  return (
    <span title={STATUS_META[status].description} className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium whitespace-nowrap ${cls[status]}`}>
      {status === 'ongoing' && <span className="w-1.5 h-1.5 rounded-full bg-current" />}
      {label ?? STATUS_META[status].label}
    </span>
  );
}

/* ------------------------------------------------------------------ */
export function DemandChip({ tag, to }: { tag: DemandTag; to?: string }) {
  const cat = DEMAND_CATEGORY_BY_ID[tag.categoryId];
  return (
    <Link
      to={to ?? `/companies?tag=${tag.code}`}
      title={`${cat.label} › ${tag.label}`}
      className={`inline-flex items-center rounded px-1.5 py-0.5 text-[11px] leading-4 whitespace-nowrap transition-colors ${
        cat.isTactic ? 'bg-px-fill text-px-ink3 hover:text-px-ink' : 'bg-px-fill text-px-ink2 hover:text-px-brand'
      }`}
    >
      {tag.label}
    </Link>
  );
}

export function DemandCategoryChip({ id, count, active, to }: { id: DemandCategoryId; count?: number; active?: boolean; to: string }) {
  const cat = DEMAND_CATEGORY_BY_ID[id];
  return (
    <Link
      to={to}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[13px] transition-colors ${
        active ? 'border-px-brand bg-px-brand-wash text-px-brand-ink' : 'border-px-line text-px-ink2 hover:border-px-ink3'
      }`}
    >
      {cat.label}
      {count !== undefined && <span className="px-num text-px-ink3">{count}</span>}
    </Link>
  );
}

/* ------------------------------------------------------------------ */
export function DateText({ date, className = '' }: { date?: FuzzyDate; className?: string }) {
  if (!date || !date.raw) return <span className={`text-px-ink3 ${className}`}>—</span>;
  const hint =
    date.precision === 'month' ? '月単位の記録' : date.precision === 'year' ? '年単位の記録' : date.precision === 'range' ? '期間で記録' : undefined;
  return (
    <span className={`px-num whitespace-nowrap ${className}`} title={hint}>
      {formatFuzzyDate(date)}
      {date.uncertain && <span className="text-px-warn"> (要確認)</span>}
    </span>
  );
}

export function DateRange({ start, end }: { start?: FuzzyDate; end?: FuzzyDate }) {
  if (start && end && start.raw === end.raw) return <DateText date={start} />;
  return (
    <>
      <DateText date={start} /> 〜 <DateText date={end} />
    </>
  );
}

/* ------------------------------------------------------------------ */
export function ActorLink({ id, className = '' }: { id: string; className?: string }) {
  const g = lookup.group(id);
  if (!g) return <span className="text-px-ink3">アクティビスト未設定</span>;
  return (
    <Link to={`/activists/${g.id}`} className={`font-medium text-px-ink hover:text-px-brand ${className}`}>
      {g.shortName}
    </Link>
  );
}

export function CompanyLink({ ticker, name, className = '' }: { ticker: string; name?: string; className?: string }) {
  const co = lookup.company(ticker);
  if (!co) return <span className={className}>{name ?? ticker}</span>;
  return (
    <Link to={`/companies/${co.ticker}`} className={`font-medium text-px-ink hover:text-px-brand ${className}`}>
      {name ?? co.name}
    </Link>
  );
}

/* ------------------------------------------------------------------ */
/** Marks a value as not-a-fact (extracted / estimate / editorial) or filing-backed. */
export function Prov({ kind }: { kind: 'extracted' | 'estimate' | 'editorial' | 'unverified' | 'filing' }) {
  const meta = {
    extracted: { label: '抽出値', tip: 'ニュース要約文から自動で抽出した値。大量保有報告書の原本とは未照合です。' },
    estimate: { label: '推計', tip: '報道・Form ADV等に基づく概算。' },
    editorial: { label: '編集部解釈', tip: 'Proxia編集部の解釈であり、事実の記録ではありません。投資助言ではありません。' },
    unverified: { label: '未照合', tip: '原資料との照合が済んでいません。' },
    filing: { label: '開示', tip: '大量保有報告書の提出値。' },
  }[kind];
  const cls = kind === 'filing'
    ? 'bg-px-hold-wash text-px-hold'
    : 'bg-px-warn-wash text-px-warn';
  return (
    <span title={meta.tip} className={`inline-flex items-center gap-0.5 rounded-sm px-1 text-[10px] font-medium leading-4 align-middle ${cls}`}>
      {meta.label}
    </span>
  );
}

export function Missing({ children = '—' }: { children?: ReactNode }) {
  return <span className="text-px-ink3">{children}</span>;
}

/* ------------------------------------------------------------------ */
const KIND_LABEL: Record<SourceDoc['kind'], string> = {
  site: 'サイト',
  deck: '資料',
  letter: '書簡',
  press: '出典',
  filing: '開示',
  report: 'レポート',
  other: '資料',
};
export function SourceLink({ doc, compact }: { doc: SourceDoc; compact?: boolean }) {
  let host = '';
  try {
    host = new URL(doc.url).hostname.replace(/^www\./, '');
  } catch {
    host = doc.url;
  }
  const bad = doc.accessNote && !/^OK/.test(doc.accessNote);
  return (
    <a href={doc.url} target="_blank" rel="noopener noreferrer" className="group flex items-start gap-2 py-1.5 text-sm hover:text-px-brand">
      <span className="mt-0.5 shrink-0 rounded bg-px-fill px-1 text-[10px] text-px-ink3">{KIND_LABEL[doc.kind]}</span>
      <span className="min-w-0">
        <span className="text-px-ink group-hover:text-px-brand">
          {doc.label}
          {doc.lang && <span className="text-px-ink3">（{doc.lang === 'JP' ? '日' : '英'}）</span>}
        </span>
        {!compact && (
          <span className="block truncate text-xs text-px-ink3">
            {host}
            {doc.date && ` / ${doc.date}`}
            {bad && <span className="text-px-warn"> / アクセス要確認</span>}
          </span>
        )}
      </span>
      <ExternalLink size={12} className="mt-1 shrink-0 text-px-ink3" />
    </a>
  );
}

/* ------------------------------------------------------------------ */
export function PageHeader({ title, lede, children, crumbs }: { title: ReactNode; lede?: ReactNode; children?: ReactNode; crumbs?: { label: string; to?: string }[] }) {
  return (
    <div className="border-b border-px-line bg-white">
      <div className="px-shell pt-6 pb-5">
        {crumbs && <Crumbs items={crumbs} />}
        <h1 className="px-h1">{title}</h1>
        {lede && <p className="px-lede mt-2 max-w-3xl">{lede}</p>}
        {children}
      </div>
    </div>
  );
}

export function Crumbs({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav aria-label="パンくず" className="mb-3 flex flex-wrap items-center gap-1 text-xs text-px-ink3">
      {items.map((it, i) => (
        <span key={i} className="flex items-center gap-1">
          {i > 0 && <span aria-hidden>/</span>}
          {it.to ? (
            <Link to={it.to} className="hover:text-px-brand">
              {it.label}
            </Link>
          ) : (
            <span className="text-px-ink2">{it.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

export function SectionTitle({ title, aside, id, className, titleClassName }: { title: ReactNode; aside?: ReactNode; id?: string; className?: string; titleClassName?: string }) {
  return (
    <div id={id} className={`mb-3 flex items-end justify-between gap-4 scroll-mt-28 ${className ?? ''}`}>
      <h2 className={`px-h2 ${titleClassName ?? ''}`}>{title}</h2>
      {aside && <div className="text-sm">{aside}</div>}
    </div>
  );
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-px-line px-5 py-8 text-center">
      <p className="text-sm font-medium text-px-ink">{title}</p>
      {children && <div className="mt-1 text-sm text-px-ink3">{children}</div>}
    </div>
  );
}

export function DataNote({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-start gap-1.5 text-xs leading-relaxed text-px-ink3">
      <Info size={13} className="mt-0.5 shrink-0" />
      <span>{children}</span>
    </p>
  );
}

export function Loading() {
  return (
    <div className="px-shell py-16" aria-busy>
      <div className="h-6 w-56 animate-pulse rounded bg-px-line2" />
      <div className="mt-4 h-4 w-96 max-w-full animate-pulse rounded bg-px-line2" />
    </div>
  );
}

export function NotFoundBlock({ what, back }: { what: string; back: { to: string; label: string } }) {
  return (
    <div className="px-shell py-20">
      <h1 className="px-h2">{what}が見つかりません</h1>
      <p className="px-lede mt-2">URLが古いか、データベースに未登録の可能性があります。</p>
      <Link to={back.to} className="px-btn mt-6">
        {back.label}
      </Link>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* URL-synced filter state                                             */
/* ------------------------------------------------------------------ */
export function useFilters<K extends string>(keys: readonly K[]) {
  const [params, setParams] = useSearchParams();
  const values = Object.fromEntries(keys.map((k) => [k, params.get(k) ?? ''])) as Record<K, string>;
  const set = (k: K, v: string) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v);
    else next.delete(k);
    setParams(next, { replace: true });
  };
  const clear = () => {
    const next = new URLSearchParams(params);
    keys.forEach((k) => next.delete(k));
    setParams(next, { replace: true });
  };
  const active = keys.filter((k) => values[k] && k !== 'sort' && k !== 'tab').length;
  return { values, set, clear, active };
}

export function FilterField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex min-w-0 flex-col gap-1">
      <span className="text-[11px] text-px-ink3">{label}</span>
      {children}
    </label>
  );
}

export function Segmented<T extends string>({ value, options, onChange }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div role="tablist" className="inline-flex rounded-md bg-px-fill p-0.5">
      {options.map((o) => (
        <button
          key={o.value}
          role="tab"
          aria-selected={value === o.value}
          onClick={() => onChange(o.value)}
          className={`h-8 rounded px-3 text-[13px] transition-colors ${value === o.value ? 'bg-white text-px-ink shadow-sm' : 'text-px-ink2 hover:text-px-ink'}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Stacked bar used in place of KPI tiles. */
export function Bar({ value, max, color = '#003B54' }: { value: number; max: number; color?: string }) {
  return (
    <span className="block h-1.5 w-full rounded-full bg-px-line2">
      <span className="block h-1.5 rounded-full" style={{ width: `${max ? Math.max(2, (value / max) * 100) : 0}%`, background: color }} />
    </span>
  );
}
