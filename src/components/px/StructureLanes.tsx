import { useEffect, useRef, type MouseEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import type { ActivityEvent, EventCategory } from '../../domain/types';
import { EVENT_CATEGORY_META, EVENT_CATEGORY_ORDER, majorDefinition } from '../../domain/taxonomy';
import { formatFuzzyDate } from '../../domain/dates';
import { lookup } from '../../api';

const LIGHT_COLORS: Record<EventCategory, string> = {
  holding: '#3566D6',
  demand: '#A8570B',
  response: '#0D7868',
  result: '#3B3F48',
  other: '#9CA3AF',
};

const DARK_COLORS: Record<EventCategory, string> = {
  holding: '#8FA8FF',
  demand: '#FFB45E',
  response: '#6FE0C8',
  result: '#E6E8EC',
  other: '#9CA3AF',
};

interface Props {
  events: ActivityEvent[];
  height?: number;
  hrefFor?: (e: ActivityEvent) => string;
  /** Called when a lane label button is clicked. */
  onLaneClick?: (category: EventCategory) => void;
  /** Called when a dot is clicked (instead of navigating). */
  onSelect?: (eventId: string) => void;
  variant?: 'light' | 'dark';
  /** End-of-axis date as YYYY-MM-DD; clamps the time axis. */
  asOf?: string;
}

const LANE_H = 44;

export default function StructureLanes({ events, height, hrefFor, onLaneClick, onSelect, variant = 'light', asOf }: Props) {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const dark = variant === 'dark';
  const colors = dark ? DARK_COLORS : LIGHT_COLORS;
  const dated = events.filter((e) => e.date.sortKey);

  // Auto-scroll to right (latest) on mount for mobile
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
    }
  }, []);

  if (dated.length === 0) return null;

  const toT = (k: string) => {
    const [y, m, d] = k.split('-').map(Number);
    return y + (m - 1) / 12 + (d - 1) / 365;
  };
  const ts = dated.map((e) => toT(e.date.sortKey));
  let min = Math.floor(Math.min(...ts));
  let max = Math.ceil(Math.max(...ts) + 0.01);
  if (asOf) {
    const asOfT = toT(asOf);
    max = Math.min(max, asOfT);
    if (max < min) min = max - 1;
  }
  if (max - min < 2) {
    min -= 1;
    max += 1;
  }
  const top = 10;
  const axisH = 24;
  const lanesH = LANE_H * 4;
  const svgHeight = height ?? (top + lanesH + axisH);
  const W = 1000;
  const left = 64;
  const right = 20;
  const x = (t: number) => left + ((t - min) / (max - min)) * (W - left - right);
  const years: number[] = [];
  const step = max - min > 12 ? 2 : 1;
  for (let y = min; y <= max; y += step) years.push(y);

  const laneOf = (c: EventCategory) => Math.max(0, EVENT_CATEGORY_ORDER.indexOf(c === 'other' ? 'demand' : c));

  const laneCounts = EVENT_CATEGORY_ORDER.map(
    (cat) => dated.filter((e) => e.categories.includes(cat)).length,
  );

  // Colors
  const subTextColor = dark ? 'rgba(255,255,255,0.7)' : '#7A8190';
  const yearLineColor = dark ? 'rgba(255,255,255,0.18)' : '#E6E9ED';
  const axisColor = dark ? 'rgba(255,255,255,0.3)' : '#E6E9ED';
  const tickColor = dark ? 'rgba(255,255,255,0.2)' : '#E6E9ED';
  const arrowColor = dark ? 'rgba(255,255,255,0.4)' : '#7A8190';
  const asOfColor = dark ? 'rgba(255,255,255,0.35)' : '#7A8190';
  const laneBg = (i: number) => (dark ? 'transparent' : i % 2 ? '#FFFFFF' : '#F8F9FA');

  // Quarterly tick marks for each year
  const ticks: { x: number }[] = [];
  for (const y of years) {
    for (let q = 0; q < 4; q++) {
      const t = y + q / 4;
      if (t >= min && t <= max) ticks.push({ x: x(t) });
    }
  }

  // asOf dashed line
  const asOfX = asOf ? x(toT(asOf)) : null;
  const asOfClamped = asOfX !== null && asOfX <= W - right;

  const handleClick = (e: ActivityEvent, ev: MouseEvent) => {
    if (onSelect) {
      ev.preventDefault();
      onSelect(e.id);
      return;
    }
    if (hrefFor) {
      ev.preventDefault();
      navigate(hrefFor(e));
    }
  };

  const legend = (
    <figcaption className={`flex items-center gap-4 text-[11px] ${dark ? 'text-white/60' : 'text-px-ink3'}`}>
      <span className="inline-flex items-center gap-1.5">
        <svg width="10" height="10"><circle cx="5" cy="5" r="4" fill={dark ? '#FFFFFF' : '#3B3F48'} fillOpacity={0.45} /></svg>
        通常
      </span>
      <span className="inline-flex items-center gap-1.5">
        <svg width="14" height="14"><circle cx="7" cy="7" r="6" fill={dark ? '#FFFFFF' : '#3B3F48'} stroke="#FFFFFF" strokeWidth={2} /></svg>
        重要な動き
        <span title={majorDefinition()} className="inline-flex cursor-help items-center" aria-label="重要な動きの定義">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="opacity-60">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="16" x2="12" y2="12" />
            <line x1="12" y1="8" x2="12.01" y2="8" />
          </svg>
        </span>
      </span>
    </figcaption>
  );

  return (
    <figure className="w-full">
      <div ref={scrollRef} className="-mx-1 overflow-x-auto px-1">
        <svg viewBox={`0 0 ${W} ${svgHeight}`} className="h-auto w-full min-w-[640px]" role="img" aria-label="構造図：売買・要求・対応・結果の時系列">
          {/* Lane backgrounds */}
          {EVENT_CATEGORY_ORDER.map((c, i) => (
            <g key={c}>
              <rect x={left} y={top + i * LANE_H} width={W - left - right} height={LANE_H} fill={laneBg(i)} />
              {onLaneClick ? (
                <text
                  x={left - 10}
                  y={top + i * LANE_H + LANE_H / 2 + 4}
                  textAnchor="end"
                  fontSize="12"
                  fill={colors[c]}
                  fontWeight={700}
                  style={{ cursor: 'pointer' }}
                  onClick={() => onLaneClick(c)}
                >
                  {EVENT_CATEGORY_META[c].short} {laneCounts[i]}
                </text>
              ) : (
                <text x={left - 10} y={top + i * LANE_H + LANE_H / 2 + 4} textAnchor="end" fontSize="12" fill={colors[c]} fontWeight={700}>
                  {EVENT_CATEGORY_META[c].short} {laneCounts[i]}
                </text>
              )}
            </g>
          ))}

          {/* Quarterly tick marks (3-month intervals) */}
          {ticks.map((t, i) => (
            <line key={`tick-${i}`} x1={t.x} x2={t.x} y1={top + lanesH} y2={top + lanesH + 4} stroke={tickColor} />
          ))}

          {/* Year lines (solid) */}
          {years.map((y) => (
            <g key={y}>
              <line x1={x(y)} x2={x(y)} y1={top} y2={top + lanesH} stroke={yearLineColor} />
              <text x={x(y)} y={svgHeight - 6} textAnchor="middle" fontSize="12" fontWeight={500} fill={subTextColor} style={{ fontVariantNumeric: 'tabular-nums' }}>
                {y}
              </text>
            </g>
          ))}

          {/* Time axis baseline */}
          <line x1={left} y1={top + lanesH} x2={W - right} y2={top + lanesH} stroke={axisColor} />
          {/* Arrow at right end */}
          <text x={W - right + 2} y={top + lanesH + 4} fontSize="11" fill={arrowColor}>▶</text>

          {/* asOf dashed line + label */}
          {asOf && asOfClamped && (
            <g>
              <line x1={asOfX} x2={asOfX} y1={top} y2={top + lanesH} stroke={asOfColor} strokeWidth={1} strokeDasharray="3,3" />
              <text x={asOfX} y={top - 2} textAnchor="middle" fontSize="10" fill={asOfColor}>最新</text>
            </g>
          )}

          {/* Event dots */}
          {dated.map((e) => {
            const cx = x(toT(e.date.sortKey));
            if (asOf && toT(e.date.sortKey) > toT(asOf)) return null;
            return e.categories.map((c, j) => {
              const cy = top + laneOf(c) * LANE_H + LANE_H / 2;
              const g = lookup.group(e.groupId);
              const color = colors[c];
              const href = hrefFor ? hrefFor(e) : `#ev-${e.id}`;
              return (
                <a
                  key={`${e.id}-${j}`}
                  href={href}
                  onClick={(ev) => handleClick(e, ev)}
                  style={{ cursor: 'pointer' }}
                >
                  <title>{`${formatFuzzyDate(e.date)}　${g?.shortName ?? ''}　${e.subtype}\n${e.summary}`}</title>
                  {e.isMajor ? (
                    <>
                      <circle cx={cx} cy={cy} r={9} fill={dark ? '#003B54' : '#FFFFFF'} />
                      <circle cx={cx} cy={cy} r={8} fill={color} stroke={dark ? '#003B54' : '#FFFFFF'} strokeWidth={2} />
                    </>
                  ) : (
                    <circle cx={cx} cy={cy} r={4} fill={color} fillOpacity={0.45} />
                  )}
                </a>
              );
            });
          })}
        </svg>
      </div>
      {/* Legend: right-aligned below chart, with 24px gap from chart, 20px gap to scrollbar */}
      <div className="mt-6 flex justify-end">
        <div className="mb-5">{legend}</div>
      </div>
    </figure>
  );
}
