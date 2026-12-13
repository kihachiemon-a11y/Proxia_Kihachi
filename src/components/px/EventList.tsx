import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ExternalLink } from 'lucide-react';
import type { ActivityEvent, EventCategory } from '../../domain/types';
import { DateText, DemandChip, Prov, CAT_STYLE, ActorLink, CompanyLink } from './ui';
import { EVENT_CATEGORY_META } from '../../domain/taxonomy';
import { lookup } from '../../api';

interface Props {
  events: ActivityEvent[];
  showCompany?: boolean;
  showActor?: boolean;
  showCaseLink?: boolean;
  /** Draw a vertical rail (timeline look). */
  rail?: boolean;
  emptyText?: string;
  /** Set DOM ids (#ev-ID) for deep links. Only one list per page should own anchors. */
  anchors?: boolean;
  /** Currently selected event id — highlights and scrolls into view. */
  selectedId?: string;
}

export default function EventList({ events, showCaseLink = true, rail = false, emptyText = '該当するニュースはありません。', anchors = true, selectedId }: Props) {
  if (events.length === 0) return <p className="py-6 text-sm text-px-ink3">{emptyText}</p>;
  return (
    <ol className={rail ? 'relative' : ''}>
      {rail && <span aria-hidden className="absolute left-[95px] top-2 bottom-2 hidden w-px bg-px-line sm:block" />}
      {events.map((e) => (
        <EventRow
          key={e.id}
          e={e}
          anchor={anchors}
          showCaseLink={showCaseLink}
          selected={selectedId === e.id}
        />
      ))}
    </ol>
  );
}

function headline(e: ActivityEvent): string {
  const actor = lookup.group(e.groupId)?.shortName ?? '';
  const company = e.companyName || '';
  const st = e.subtype;
  switch (e.categories[0]) {
    case 'holding':
      return e.holding
        ? `${actor}が${company}の保有比率を${e.holding.previous !== undefined ? `${e.holding.previous}%→` : ''}${e.holding.value}%に${st}`
        : `${actor}が${company}で${st}`;
    case 'demand':
      return `${actor}が${company}に${st}`;
    case 'response':
      return `${company}が${st}`;
    case 'result':
      return `${company}の${st}`;
    default:
      return st;
  }
}

function headlineRich(e: ActivityEvent): React.ReactNode {
  const group = e.groupId ? lookup.group(e.groupId) : undefined;
  const company = e.companyName || '';
  const st = e.subtype;
  const actorEl = group ? <ActorLink id={e.groupId} /> : '';
  const companyEl = <CompanyLink ticker={e.ticker ?? ''} name={company} />;
  switch (e.categories[0]) {
    case 'holding':
      return e.holding
        ? <>{actorEl}が{companyEl}の保有比率を{e.holding.previous !== undefined ? `${e.holding.previous}%→` : ''}{e.holding.value}%に{st}</>
        : <>{actorEl}が{companyEl}で{st}</>;
    case 'demand':
      return <>{actorEl}が{companyEl}に{st}</>;
    case 'response':
      return <>{companyEl}が{st}</>;
    case 'result':
      return <>{companyEl}の{st}</>;
    default:
      return st;
  }
}

function EventRow({ e, anchor, showCaseLink, selected }: { e: ActivityEvent; anchor: boolean; showCaseLink: boolean; selected: boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLLIElement>(null);
  const primary = e.categories[0] as EventCategory;
  const hasDetail = e.demands.length > 0 || e.sourceUrl || e.outcomeRaw || e.mediaTags.length > 0;
  const st = CAT_STYLE[primary];

  useEffect(() => {
    if (selected && ref.current) {
      ref.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [selected]);

  return (
    <li
      ref={ref}
      id={anchor ? `ev-${e.id}` : undefined}
      className={`relative scroll-mt-32 border-b border-px-line2 last:border-0 ${selected ? st.bg : ''}`}
      style={selected ? { borderLeft: `4px solid ${st.hex}`, paddingLeft: '0' } : { borderLeft: '4px solid transparent' }}
    >
      <div className="flex items-stretch gap-0">
        {/* 4px color band */}
        {!selected && <span style={{ background: st.hex }} className="w-1 shrink-0" />}
        <div className="min-w-0 flex-1 py-3 pl-3 pr-2">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              {/* Headline */}
              <p className="flex items-baseline gap-1.5 text-sm leading-relaxed text-px-ink">
                <span className={`inline-flex w-14 shrink-0 items-center justify-center rounded px-1 py-0.5 text-[10px] font-bold ${st.fg} ${st.bg}`} style={{ width: '56px' }}>
                  {EVENT_CATEGORY_META[primary].short}
                </span>
                <span className="min-w-0">
                  {headlineRich(e) || e.summary || <span className="text-px-ink3">—</span>}
                </span>
                {e.holding && e.categories[0] !== 'holding' && (
                  <span className="ml-1 block whitespace-nowrap px-num text-px-hold sm:inline">
                    {e.holding.previous !== undefined && `${e.holding.previous}% → `}
                    {e.holding.value}% <Prov kind={e.holding.provenance === 'filing' ? 'filing' : 'extracted'} />
                  </span>
                )}
              </p>
              {/* Summary (secondary line, only if different from headline) */}
              {e.summary && e.summary !== headline(e) && (
                <p className="mt-0.5 pl-[68px] text-xs leading-relaxed text-px-ink3 line-clamp-2">{e.summary}</p>
              )}
              {/* Demand chips always visible */}
              {e.demands.length > 0 && (
                <div className="mt-1.5 flex flex-wrap gap-1 pl-[68px]">
                  {e.demands.map((d) => (
                    <DemandChip key={d.tag.code} tag={d.tag} to={`/companies?tag=${d.tag.code}`} />
                  ))}
                </div>
              )}
              {/* Expand button */}
              {hasDetail && (
                <button
                  onClick={() => setOpen((v) => !v)}
                  aria-expanded={open}
                  className="mt-1.5 inline-flex items-center gap-1 pl-[68px] text-xs text-px-ink3 hover:text-px-ink"
                >
                  <ChevronDown size={13} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
                  {open ? '閉じる' : '詳しく見る'}
                </button>
              )}
            </div>
            {/* Date + major indicator (top-right) */}
            <div className="shrink-0 text-right">
              <DateText date={e.date} className="text-xs" />
              {e.isMajor && (
                <span className="mt-0.5 block text-[10px] font-medium text-px-demand">●重要</span>
              )}
            </div>
          </div>
          {open && (
            <div className="mt-2 space-y-3 rounded-md bg-px-fill p-3 text-sm">
              {e.demands.length > 0 && (
                <div>
                  <p className="mb-1 text-xs text-px-ink3">個別要求（分類タグ由来）</p>
                  <ul className="space-y-1">
                    {e.demands.map((d) => (
                      <li key={d.tag.code} className="flex items-center gap-2">
                        <span className="w-1 h-1 rounded-full bg-px-demand" />
                        <Link to={`/companies?tag=${d.tag.code}`} className="hover:text-px-brand">
                          {d.tag.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <dl className="grid grid-cols-[88px_1fr] gap-x-3 gap-y-1 text-xs">
                <dt className="text-px-ink3">区分</dt>
                <dd>{e.categories.map((c) => EVENT_CATEGORY_META[c].label).join('＋')}</dd>
                <dt className="text-px-ink3">原データ類型</dt>
                <dd>{e.rawType}</dd>
                {e.outcomeRaw && (
                  <>
                    <dt className="text-px-ink3">記録上の結末</dt>
                    <dd>{e.outcomeRaw}</dd>
                  </>
                )}
                <dt className="text-px-ink3">日付</dt>
                <dd>
                  発生 <DateText date={e.date} />　／　公表・提出日 {e.publishedDate ? <><DateText date={e.publishedDate} /> <span className="text-px-ink3">（{e.publishedBasis}）</span></> : <span className="text-px-ink3">—</span>}
                </dd>
                {e.mediaTags.length > 0 && (
                  <>
                    <dt className="text-px-ink3">メディアタグ</dt>
                    <dd>{e.mediaTags.join('、')}</dd>
                  </>
                )}
              </dl>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
                {e.sourceUrl ? (
                  <a href={e.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 px-link">
                    出典を開く <ExternalLink size={11} />
                  </a>
                ) : (
                  <span className="text-px-ink3">—</span>
                )}
                {showCaseLink && (
                  <Link to={`/companies/${e.ticker ?? ''}#ev-${e.id}`} className="px-link">
                    この発行体の推移を見る
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </li>
  );
}
