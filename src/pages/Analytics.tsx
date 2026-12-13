import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { getAnalytics } from '../api';
import { Bar, PageHeader } from '../components/px/ui';
import { EVENT_CATEGORY_META } from '../domain/taxonomy';
import { CAT_STYLE } from '../components/px/ui';
import type { AnalyticsBlock, AnalyticsActivistRow, AnalyticsMonthHeatCell, EventCategory } from '../domain/types';

const GREY = '#C9CED6';
const BRAND = '#003B54';

const CAT_COLORS: Record<EventCategory, string> = {
  holding: '#3566D6',
  demand: '#A8570B',
  response: '#0D7868',
  result: '#3B3F48',
  other: '#9CA3AF',
};

export default function Analytics() {
  const a = getAnalytics();

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'ホーム', to: '/' }, { label: 'アナリティクス' }]}
        title="アナリティクス"
        lede="データベースの記録から集計した、日本のアクティビズムの統計です。"
      />
      <div className="px-shell space-y-14 py-10">

        {/* 要点 */}
        {a.highlights.length > 0 && (
          <section>
            <h2 className="px-h2 mb-3">要点</h2>
            <ul className="space-y-2">
              {a.highlights.map((h, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-px-ink">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-px-brand" />
                  {h}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* A. 新規キャンペーンの推移 */}
        <BlockView block={a.blocks.years} subtitle="新規キャンペーンの推移">
          <div className="overflow-x-auto">
            <YearChart years={a.years} />
          </div>
        </BlockView>

        {/* B. 要求類型別の成功率 */}
        <BlockView block={a.blocks.demand} subtitle="要求類型別の成功率">
          <ul className="space-y-3">
            {[...a.demand].sort((x, y) => (y.successRate ?? -1) - (x.successRate ?? -1)).map((d) => (
              <li key={d.categoryId}>
                <Link to={`/companies?demand=${d.categoryId}`} className="group">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className={`text-sm ${d.isSmall ? 'text-px-ink3' : 'text-px-ink group-hover:text-px-brand'}`}>
                      {d.label}
                      {d.isSmall && <span className="ml-1 text-xs text-px-ink3">件数少</span>}
                    </span>
                    <span className="px-num text-xs text-px-ink3">
                      {d.campaignCount}件（うち結果記録 {d.resolvedCount}件）
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="flex-1">
                      <Bar value={d.campaignCount} max={Math.max(...a.demand.map((x) => x.campaignCount), 1)} color={d.isSmall ? GREY : BRAND} />
                    </span>
                    {d.successRate !== null && (
                      <span className="w-24 text-right">
                        <span className="inline-block h-2 w-16 rounded-full bg-px-line2 align-middle">
                          <span className="inline-block h-2 rounded-full align-middle" style={{ width: `${d.successRate * 100}%`, background: d.isSmall ? GREY : '#1B7A4B' }} />
                        </span>
                        <span className="ml-1 px-num text-xs text-px-ink2">{Math.round(d.successRate * 100)}%</span>
                      </span>
                    )}
                  </div>
                  {d.successRate !== null && (
                    <p className="mt-0.5 text-xs text-px-ink3">
                      {Math.round(d.successRate * 100)}%（{d.successCount}/{d.resolvedCount}）
                    </p>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </BlockView>

        {/* C. 保有比率と帰結 */}
        {a.holdingBands.filter((b) => b.band !== '不明').reduce((s, b) => s + b.count, 0) >= 10 ? (
          <BlockView block={a.blocks.holdingBands} subtitle="保有比率と帰結">
            <ul className="space-y-3">
              {a.holdingBands.filter((b) => b.band !== '不明').map((b) => (
                <li key={b.band}>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm text-px-ink">{b.band}</span>
                    <span className="px-num text-xs text-px-ink3">{b.count}件（結果記録 {b.resolvedCount}件）</span>
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="flex-1">
                      <Bar value={b.count} max={Math.max(...a.holdingBands.map((x) => x.count), 1)} color={BRAND} />
                    </span>
                    {b.successRate !== null && (
                      <span className="w-24 text-right">
                        <span className="inline-block h-2 w-16 rounded-full bg-px-line2 align-middle">
                          <span className="inline-block h-2 rounded-full align-middle" style={{ width: `${b.successRate * 100}%`, background: '#1B7A4B' }} />
                        </span>
                        <span className="ml-1 px-num text-xs text-px-ink2">{Math.round(b.successRate * 100)}%</span>
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </BlockView>
        ) : null}

        {/* D. 要求までの日数 */}
        <BlockView block={a.blocks.timeline} subtitle="保有判明から要求・決着までの日数">
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <p className="text-sm text-px-ink2">保有判明 → 要求</p>
              {a.timeline.holdingToDemandMedian !== null ? (
                <>
                  <p className="mt-1 px-num text-2xl font-bold text-px-ink">
                    {Math.round(a.timeline.holdingToDemandMedian)}日
                  </p>
                  <p className="text-xs text-px-ink3">
                    中央値（{a.timeline.holdingToDemandQ1 !== null ? Math.round(a.timeline.holdingToDemandQ1) : '—'}〜{a.timeline.holdingToDemandQ3 !== null ? Math.round(a.timeline.holdingToDemandQ3) : '—'}日）　n={a.timeline.holdingToDemandDays.length}
                  </p>
                  <DotPlot values={a.timeline.holdingToDemandDays} color={CAT_COLORS.holding} />
                </>
              ) : (
                <p className="mt-1 text-sm text-px-ink3">日単位の記録がありません</p>
              )}
              {a.timeline.demandFirstCount > 0 && (
                <p className="mt-2 text-xs text-px-ink3">要求が先行したキャンペーン {a.timeline.demandFirstCount}件</p>
              )}
            </div>
            <div>
              <p className="text-sm text-px-ink2">要求 → 決着</p>
              {a.timeline.demandToResultMedian !== null ? (
                <>
                  <p className="mt-1 px-num text-2xl font-bold text-px-ink">
                    {Math.round(a.timeline.demandToResultMedian)}日
                  </p>
                  <p className="text-xs text-px-ink3">
                    中央値（{a.timeline.demandToResultQ1 !== null ? Math.round(a.timeline.demandToResultQ1) : '—'}〜{a.timeline.demandToResultQ3 !== null ? Math.round(a.timeline.demandToResultQ3) : '—'}日）　n={a.timeline.demandToResultDays.length}
                  </p>
                  <DotPlot values={a.timeline.demandToResultDays} color={CAT_COLORS.demand} />
                </>
              ) : (
                <p className="mt-1 text-sm text-px-ink3">日単位の記録がありません</p>
              )}
            </div>
          </div>
        </BlockView>

        {/* E. アクティビスト別 */}
        <BlockView block={a.blocks.activists} subtitle="アクティビスト別の成績">
          <ActivistTable rows={a.activists} />
        </BlockView>

        {/* F. 複数のアクティビストが関与する発行体 */}
        <BlockView block={a.blocks.contested} subtitle="複数のアクティビストが関与する発行体">
          <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
            <div className="overflow-x-auto">
              <svg viewBox="0 0 360 160" className="h-auto w-full min-w-[300px]">
                <SimpleBars
                  data={a.contestedYears.map((y) => ({ label: String(y.year), v: y.count }))}
                  color={BRAND}
                />
              </svg>
            </div>
            <ul className="divide-y divide-px-line2 border-y border-px-line2 text-sm">
              {a.contestedCompanies.map((c) => (
                <li key={c.ticker} className="flex items-center justify-between gap-3 py-2">
                  <div className="min-w-0">
                    <Link to={`/companies/${c.ticker}`} className="font-medium text-px-ink hover:text-px-brand">{c.name}</Link>
                    <p className="truncate text-xs text-px-ink3">{c.groupNames.join('、')}</p>
                  </div>
                  <span className="shrink-0 px-num text-xs text-px-ink3">{c.groupCount}アクティビスト</span>
                </li>
              ))}
            </ul>
          </div>
        </BlockView>

        {/* G. 時期の集中 */}
        <BlockView block={a.blocks.monthHeat} subtitle="時期の集中">
          <Heatmap cells={a.monthHeat} />
        </BlockView>

        {/* H. 助言会社 */}
        <BlockView block={a.blocks.advisors} subtitle="助言会社の推奨と結果の一致">
          <div className="grid gap-4 sm:grid-cols-2">
            {a.advisorMatches.map((m) => (
              <Link key={m.advisorId} to={`/proxy-advisors/${m.advisorId}`} className="px-panel group p-4 hover:border-px-ink3">
                <p className="font-medium text-px-ink group-hover:text-px-brand">{m.shortName}</p>
                <p className="mt-2 px-num text-2xl font-bold text-px-ink">
                  {m.matchRate !== null ? `${Math.round(m.matchRate * 100)}%` : '—'}
                </p>
                <p className="text-xs text-px-ink3">
                  {m.matchCount}/{m.recCount}件が一致
                  {m.recCount < 10 && '　（件数少）'}
                </p>
              </Link>
            ))}
          </div>
        </BlockView>

        {/* 参考データ */}
        <section>
          <h2 className="px-h2 mb-3">参考データ</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Link to="/standstill" className="px-panel group p-4 hover:border-px-ink3">
              <span className="block font-medium text-px-ink group-hover:text-px-brand">スタンドスティル</span>
              <span className="mt-0.5 block text-xs text-px-ink3">和解・合意条項の整理</span>
            </Link>
            <Link to="/league-tables" className="px-panel group p-4 hover:border-px-ink3">
              <span className="block font-medium text-px-ink group-hover:text-px-brand">リーグテーブル</span>
              <span className="mt-0.5 block text-xs text-px-ink3">アクティビスト・アドバイザーの関与実績</span>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

function BlockView({ block, subtitle, children }: { block: AnalyticsBlock; subtitle: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <section>
      <p className="text-xs text-px-ink3">{subtitle}</p>
      <h2 className="mt-0.5 text-xl font-bold leading-snug text-px-ink">{block.conclusion}</h2>
      <div className="mt-3">{children}</div>
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
        <p className="text-xs text-px-ink3">対象 {block.n}件</p>
        <button onClick={() => setOpen((v) => !v)} className="inline-flex items-center gap-0.5 text-xs text-px-ink3 hover:text-px-ink">
          <ChevronDown size={12} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
          集計の定義
        </button>
        {block.link && (
          <Link to={block.link.to} className="px-link text-xs">{block.link.label}</Link>
        )}
      </div>
      {open && (
        <p className="mt-1.5 text-xs leading-relaxed text-px-ink3">{block.definition}</p>
      )}
    </section>
  );
}

function YearChart({ years }: { years: { year: number; newCampaigns: number; newCompanies: number; isPartial: boolean }[] }) {
  if (years.length === 0) return <p className="text-sm text-px-ink3">記録がありません</p>;
  const W = 720, H = 200, pad = 32, barW = 24;
  const max = Math.max(...years.map((y) => Math.max(y.newCampaigns, y.newCompanies)), 1);
  const bw = (W - pad * 2) / years.length;
  const yScale = (H - pad - 30) / max;
  const maxYearRow = years.reduce<{ year: number; n: number } | null>((acc, y) => (!y.isPartial && (!acc || y.newCampaigns > acc.n) ? { year: y.year, n: y.newCampaigns } : acc), null);
  const latestCompleted = [...years].filter((y) => !y.isPartial).pop();

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full min-w-[600px]">
      <line x1={pad} y1={H - 30} x2={W - pad} y2={H - 30} stroke="#EFF1F4" />
      {years.map((d, i) => {
        const x = pad + i * bw + bw / 2;
        const h1 = d.newCampaigns * yScale;
        const h2 = d.newCompanies * yScale;
        const isPeak = maxYearRow?.year === d.year;
        const isLatest = latestCompleted?.year === d.year;
        const color = d.isPartial ? GREY : isPeak || isLatest ? BRAND : GREY;
        return (
          <g key={i}>
            <rect
              x={x - barW / 2 - 2}
              y={H - 30 - h1}
              width={barW / 2}
              height={h1}
              fill={color}
              rx={2}
              opacity={d.isPartial ? 0.5 : 1}
            />
            {d.isPartial && (
              <pattern id={`partial-${i}`} patternUnits="userSpaceOnUse" width="4" height="4">
                <rect width="4" height="4" fill={GREY} />
                <line x1="0" y1="0" x2="4" y2="4" stroke="#B5BAC4" strokeWidth="1" />
              </pattern>
            )}
            {d.newCompanies > 0 && (
              <rect x={x} y={H - 30 - h2} width={barW / 2} height={h2} fill={CAT_COLORS.holding} rx={2} opacity={d.isPartial ? 0.5 : 1} />
            )}
            <text x={x} y={H - 14} textAnchor="middle" fontSize="11" fill="#7A8190" style={{ fontVariantNumeric: 'tabular-nums' }}>
              {d.isPartial ? `${d.year}*` : d.year}
            </text>
            {d.newCampaigns > 0 && (
              <text x={x - 2} y={H - 30 - h1 - 4} textAnchor="middle" fontSize="10" fill={color} style={{ fontVariantNumeric: 'tabular-nums' }}>
                {d.newCampaigns}
              </text>
            )}
            {d.newCompanies > 0 && (
              <text x={x + 2} y={H - 30 - h2 - 4} textAnchor="middle" fontSize="9" fill={CAT_COLORS.holding} style={{ fontVariantNumeric: 'tabular-nums' }}>
                {d.newCompanies}
              </text>
            )}
            {d.isPartial && (
              <text x={x} y={H - 2} textAnchor="middle" fontSize="9" fill="#B5BAC4">途中</text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

function SimpleBars({ data, color }: { data: { label: string; v: number }[]; color: string }) {
  const W = 360, H = 160, pad = 28, barW = 18;
  const max = Math.max(...data.map((d) => d.v), 1);
  const bw = (W - pad * 2) / Math.max(data.length, 1);
  const yScale = (H - pad - 24) / max;
  return (
    <g>
      <line x1={pad} y1={H - 24} x2={W - pad} y2={H - 24} stroke="#EFF1F4" />
      {data.map((d, i) => {
        const x = pad + i * bw + bw / 2;
        const h = d.v * yScale;
        return (
          <g key={i}>
            <rect x={x - barW / 2} y={H - 24 - h} width={barW} height={h} fill={color} rx={2} />
            <text x={x} y={H - 10} textAnchor="middle" fontSize="10" fill="#7A8190" style={{ fontVariantNumeric: 'tabular-nums' }}>{d.label}</text>
            {d.v > 0 && <text x={x} y={H - 24 - h - 4} textAnchor="middle" fontSize="9" fill={color} style={{ fontVariantNumeric: 'tabular-nums' }}>{d.v}</text>}
          </g>
        );
      })}
    </g>
  );
}

function DotPlot({ values, color }: { values: number[]; color: string }) {
  if (values.length === 0) return null;
  const max = Math.max(...values, 1);
  const W = 300, H = 40, pad = 4;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 h-10 w-full min-w-[200px]">
      <line x1={pad} y1={H - pad} x2={W - pad} y2={H - pad} stroke="#EFF1F4" />
      {values.map((v, i) => {
        const x = pad + (W - pad * 2) * (v / max);
        return <circle key={i} cx={x} cy={H - pad - 6 - (i % 3) * 6} r="2" fill={color} opacity={0.6} />;
      })}
    </svg>
  );
}

function Heatmap({ cells }: { cells: AnalyticsMonthHeatCell[] }) {
  const CATS: EventCategory[] = ['holding', 'demand', 'response', 'result'];
  const maxCount = Math.max(...cells.map((c) => c.count), 1);
  const monthLabels = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr>
            <th className="px-th text-left">月</th>
            {CATS.map((cat) => (
              <th key={cat} className="px-th text-center">{EVENT_CATEGORY_META[cat].label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {monthLabels.map((ml, i) => {
            const mo = i + 1;
            return (
              <tr key={mo}>
                <td className="px-td whitespace-nowrap text-sm text-px-ink2">{ml}</td>
                {CATS.map((cat) => {
                  const cell = cells.find((c) => c.month === mo && c.category === cat);
                  const count = cell?.count ?? 0;
                  const intensity = count / maxCount;
                  const baseHex = CAT_STYLE[cat].hex;
                  return (
                    <td key={cat} className="px-td text-center">
                      <span
                        className="inline-flex h-8 w-full min-w-[40px] items-center justify-center rounded text-xs font-medium"
                        style={{
                          background: count > 0 ? hexWithOpacity(baseHex, 0.15 + intensity * 0.7) : '#F6F7F9',
                          color: intensity > 0.5 ? '#fff' : '#7A8190',
                        }}
                      >
                        {count > 0 ? count : ''}
                      </span>
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function hexWithOpacity(hex: string, opacity: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
}

type SortKey = 'campaignCount' | 'ongoingCount' | 'companyCount' | 'maxHoldingMedian' | 'passRate' | 'acceptRate';

function ActivistTable({ rows }: { rows: AnalyticsActivistRow[] }) {
  const [sortKey, setSortKey] = useState<SortKey>('campaignCount');
  const [showAll, setShowAll] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const navigate = useNavigate();

  const sorted = useMemo(() => {
    const getVal = (r: AnalyticsActivistRow): number => {
      if (sortKey === 'maxHoldingMedian' || sortKey === 'passRate' || sortKey === 'acceptRate') return r[sortKey] ?? -1;
      return r[sortKey];
    };
    return [...rows].sort((a, b) => getVal(b) - getVal(a));
  }, [rows, sortKey]);

  const visible = showAll ? sorted : sorted.slice(0, 10);
  const maxCampaigns = Math.max(...rows.map((r) => r.campaignCount), 1);

  const toggleSelect = (id: string) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else if (next.size < 4) next.add(id);
    setSelected(next);
  };

  const compare = () => {
    if (selected.size < 2) return;
    navigate(`/analytics/compare/activists?ids=${[...selected].join(',')}`);
  };

  const cols: { key: SortKey; label: string }[] = [
    { key: 'campaignCount', label: 'キャンペーン' },
    { key: 'ongoingCount', label: '進行中' },
    { key: 'companyCount', label: '関与発行体' },
    { key: 'maxHoldingMedian', label: '最大保有比率（中央値）' },
    { key: 'passRate', label: '株主提案 可決率' },
    { key: 'acceptRate', label: '発行体 応諾率' },
  ];

  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className="px-th" />
              <th className="px-th text-left">アクティビスト</th>
              {cols.map((c) => (
                <th key={c.key} className="px-th text-right">
                  <button onClick={() => setSortKey(c.key)} className={`hover:text-px-brand ${sortKey === c.key ? 'text-px-brand' : ''}`}>
                    {c.label}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((r) => (
              <tr key={r.groupId} className="hover:bg-px-ground/60">
                <td className="px-td">
                  <input
                    type="checkbox"
                    checked={selected.has(r.groupId)}
                    onChange={() => toggleSelect(r.groupId)}
                    disabled={!selected.has(r.groupId) && selected.size >= 4}
                    className="h-4 w-4"
                  />
                </td>
                <td className="px-td">
                  <Link to={`/activists/${r.groupId}`} className="font-medium text-px-ink hover:text-px-brand">{r.shortName}</Link>
                </td>
                <td className="px-td text-right">
                  <div className="flex items-center justify-end gap-2">
                    <span className="hidden h-2 w-12 rounded-full bg-px-line2 sm:inline-block">
                      <span className="inline-block h-2 rounded-full bg-px-brand" style={{ width: `${(r.campaignCount / maxCampaigns) * 100}%` }} />
                    </span>
                    <span className="px-num text-sm">{r.campaignCount}</span>
                  </div>
                </td>
                <td className="px-td text-right px-num">{r.ongoingCount}</td>
                <td className="px-td text-right px-num">{r.companyCount}</td>
                <td className="px-td text-right px-num">{r.maxHoldingMedian !== null ? `${r.maxHoldingMedian.toFixed(1)}%` : '—'}</td>
                <td className="px-td text-right px-num">
                  {r.passRate !== null ? `${Math.round(r.passRate * 100)}%` : '—'}
                  {r.proposalCount > 0 && <span className="ml-1 text-xs text-px-ink3">({r.proposalCount}件)</span>}
                </td>
                <td className="px-td text-right px-num">
                  {r.acceptRate !== null ? `${Math.round(r.acceptRate * 100)}%` : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        {rows.length > 10 && (
          <button onClick={() => setShowAll((v) => !v)} className="px-btn">
            {showAll ? '上位10件を表示' : `すべて表示（${rows.length}件）`}
          </button>
        )}
        <button
          onClick={compare}
          disabled={selected.size < 2}
          className="px-btn disabled:opacity-40"
        >
          比較する（{selected.size}選択中）
        </button>
        {selected.size < 2 && <span className="text-xs text-px-ink3">2〜4者を選択してください</span>}
      </div>
    </div>
  );
}
