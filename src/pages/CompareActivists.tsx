import { type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getActivistDetail } from '../api';
import { useAsync } from '../hooks/useAsync';
import { Bar, CompanyLink, Empty, Loading, Missing, PageHeader, SectionTitle } from '../components/px/ui';
import { ACTOR_CLASS_META, DEMAND_CATEGORIES, EVENT_CATEGORY_META, EVENT_CATEGORY_ORDER } from '../domain/taxonomy';
import type { ActivistDetail, DemandCategoryId, EventCategory } from '../domain/types';

const MAX = 4;

function countEventsByCat(d: ActivistDetail, cat: EventCategory): number {
  return d.events.filter((e) => (e.categories[0] ?? 'other') === cat).length;
}

function topCompanies(d: ActivistDetail, limit = 5) {
  const counts = new Map<string, number>();
  d.campaigns.forEach((c) => c.tickers.forEach((t) => counts.set(t, (counts.get(t) ?? 0) + 1)));
  return [...d.companies]
    .sort((a, b) => (counts.get(b.ticker) ?? 0) - (counts.get(a.ticker) ?? 0))
    .slice(0, limit);
}

export default function CompareActivists() {
  const [params, setParams] = useSearchParams();
  const idsRaw = params.get('ids') ?? '';
  const ids = idsRaw ? idsRaw.split(',').map((s) => s.trim()).filter(Boolean) : [];
  const limited = ids.slice(0, MAX);
  const key = limited.join(',');
  const { data, loading } = useAsync(async () => Promise.all(limited.map((id) => getActivistDetail(id))), [key]);
  const details = data ?? [];
  const rows = limited.map((id, i) => ({ id, detail: details[i] ?? null }));

  const removeId = (id: string) => {
    const next = limited.filter((x) => x !== id);
    const p = new URLSearchParams(params);
    if (next.length) p.set('ids', next.join(','));
    else p.delete('ids');
    setParams(p, { replace: true });
  };

  if (loading) return <Loading />;

  if (limited.length === 0) {
    return (
      <div>
        <PageHeader
          crumbs={[{ label: 'ホーム', to: '/' }, { label: '分析', to: '/analytics' }, { label: 'アクティビストを比較' }]}
          title="アクティビストを比較"
          lede="2〜4人のアクティビストを並べて、案件数・要求の傾向・イベント構成を比較します。運用資産額（AUM）は比較対象に含みません。"
        />
        <div className="px-shell py-10">
          <Empty title="比較するアクティビストが選ばれていません">
            <p>
              アクティビストの詳細ページにある「比較に追加」ボタンから追加するか、URLの <code className="px-num">?ids=A004,A005</code> にカンマ（,）で区切って2〜4件指定してください。
            </p>
          </Empty>
        </div>
      </div>
    );
  }

  // Demand categories present in at least one activist
  const demandCatIds: DemandCategoryId[] = DEMAND_CATEGORIES.map((c) => c.id).filter((cid) =>
    rows.some((r) => r.detail?.demandProfile.some((d) => d.category.id === cid))
  );
  const demandMaxByCat: Record<string, number> = {};
  for (const cid of demandCatIds) {
    demandMaxByCat[cid] = Math.max(1, ...rows.map((r) => r.detail?.demandProfile.find((d) => d.category.id === cid)?.count ?? 0));
  }

  const cats: EventCategory[] = [...EVENT_CATEGORY_ORDER, 'other'];
  const eventMaxByCat: Record<string, number> = {};
  for (const c of cats) {
    eventMaxByCat[c] = Math.max(1, ...rows.map((r) => (r.detail ? countEventsByCat(r.detail, c) : 0)));
  }

  const now = new Date();
  const cutoff = `${now.getFullYear() - 1}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  const maxCampaigns = Math.max(1, ...rows.map((r) => r.detail?.campaigns.length ?? 0));
  const maxOngoing = Math.max(1, ...rows.map((r) => r.detail?.campaigns.filter((c) => c.status === 'ongoing').length ?? 0));
  const maxCompanies = Math.max(1, ...rows.map((r) => r.detail?.companies.length ?? 0));
  const maxRecent = Math.max(1, ...rows.map((r) => r.detail?.events.filter((e) => e.date.sortKey >= cutoff).length ?? 0));

  const gridCols = `180px repeat(${limited.length}, minmax(0, 1fr))`;

  const kpis: { label: string; render: (d: ActivistDetail) => ReactNode; max: number }[] = [
    { label: '案件数', max: maxCampaigns, render: (d) => <CellNum n={d.campaigns.length} max={maxCampaigns} /> },
    { label: '進行中', max: maxOngoing, render: (d) => <CellNum n={d.campaigns.filter((c) => c.status === 'ongoing').length} max={maxOngoing} /> },
    { label: '関与発行体数', max: maxCompanies, render: (d) => <CellNum n={d.companies.length} max={maxCompanies} /> },
    { label: '直近1年のイベント数', max: maxRecent, render: (d) => <CellNum n={d.events.filter((e) => e.date.sortKey >= cutoff).length} max={maxRecent} /> },
  ];

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'ホーム', to: '/' }, { label: '分析', to: '/analytics' }, { label: 'アクティビストを比較' }]}
        title="アクティビストを比較"
        lede="2〜4人のアクティビストを並べて、案件数・要求の傾向・イベント構成を比較します。運用資産額（AUM）は比較対象に含みません。"
      />
      <div className="px-shell space-y-12 py-10">
        {/* Activist header row */}
        <div className="grid gap-px overflow-hidden rounded-lg border border-px-line bg-px-line" style={{ gridTemplateColumns: gridCols }}>
          <div className="bg-px-ground p-4 text-xs text-px-ink3">アクティビスト</div>
          {rows.map((r) => (
            <div key={r.id} className="bg-white p-4">
              {r.detail ? (
                <>
                  <div className="flex items-start justify-between gap-2">
                    <Link to={`/activists/${r.detail.group.id}`} className="font-display text-base font-bold text-px-ink hover:text-px-brand">
                      {r.detail.group.shortName}
                    </Link>
                    <button onClick={() => removeId(r.id)} className="shrink-0 text-xs text-px-ink3 hover:text-px-warn">
                      外す
                    </button>
                  </div>
                  <p className="mt-0.5 text-xs text-px-ink3">{ACTOR_CLASS_META[r.detail.group.actorClass].label}</p>
                </>
              ) : (
                <div className="flex items-start justify-between gap-2">
                  <span className="text-sm text-px-ink3">（見つかりません：{r.id}）</span>
                  <button onClick={() => removeId(r.id)} className="shrink-0 text-xs text-px-ink3 hover:text-px-warn">
                    外す
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* KPIs */}
        <section>
          <SectionTitle title="概要" />
          <div className="grid gap-px overflow-hidden rounded-lg border border-px-line bg-px-line" style={{ gridTemplateColumns: gridCols }}>
            {kpis.map((k) => (
              <RowCells key={k.label} label={k.label} rows={rows} max={k.max}>
                {(d) => k.render(d)}
              </RowCells>
            ))}
          </div>
        </section>

        {/* Demand profile */}
        <section>
          <SectionTitle title="要求類型の分布" aside={<span className="text-xs text-px-ink3">案件数（1案件に複数付与）</span>} />
          {demandCatIds.length === 0 ? (
            <Empty title="要求類型のデータがありません" />
          ) : (
            <div className="grid gap-px overflow-hidden rounded-lg border border-px-line bg-px-line" style={{ gridTemplateColumns: gridCols }}>
              {demandCatIds.map((cid) => {
                const cat = DEMAND_CATEGORIES.find((c) => c.id === cid)!;
                const max = demandMaxByCat[cid];
                return (
                  <RowCells key={cid} label={cat.label} rows={rows} max={max}>
                    {(d) => {
                      const count = d.demandProfile.find((x) => x.category.id === cid)?.count ?? 0;
                      return <CellNum n={count} max={max} color={cat.isTactic ? '#7A8190' : '#003B54'} />;
                    }}
                  </RowCells>
                );
              })}
            </div>
          )}
        </section>

        {/* Event category breakdown */}
        <section>
          <SectionTitle title="イベント区分の内訳" aside={<span className="text-xs text-px-ink3">記録されたイベント数</span>} />
          <div className="grid gap-px overflow-hidden rounded-lg border border-px-line bg-px-line" style={{ gridTemplateColumns: gridCols }}>
            {cats.map((c) => {
              const max = eventMaxByCat[c];
              return (
                <RowCells key={c} label={EVENT_CATEGORY_META[c].label} rows={rows} max={max}>
                  {(d) => <CellNum n={countEventsByCat(d, c)} max={max} color="#3566D6" />}
                </RowCells>
              );
            })}
          </div>
        </section>

        {/* Top companies */}
        <section>
          <SectionTitle title="主な対象発行体" aside={<span className="text-xs text-px-ink3">関与案件数順</span>} />
          <div className="grid gap-px overflow-hidden rounded-lg border border-px-line bg-px-line" style={{ gridTemplateColumns: gridCols }}>
            <div className="bg-px-ground px-4 py-3 text-sm text-px-ink3">発行体</div>
            {rows.map((r) => (
              <div key={r.id} className="bg-white px-4 py-3">
                {r.detail ? (
                  r.detail.companies.length === 0 ? (
                    <Missing />
                  ) : (
                    <ul className="space-y-1.5">
                      {topCompanies(r.detail).map((co) => (
                        <li key={co.ticker} className="text-sm">
                          <CompanyLink ticker={co.ticker} name={co.name} />
                          <span className="ml-2 px-num text-xs text-px-ink3">{co.ticker}</span>
                        </li>
                      ))}
                    </ul>
                  )
                ) : (
                  <Missing />
                )}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

/** One logical comparison row: a label cell plus one value cell per activist. */
function RowCells({
  label,
  rows,
  max,
  children,
}: {
  label: string;
  rows: { id: string; detail: ActivistDetail | null }[];
  max?: number;
  children: (d: ActivistDetail) => ReactNode;
}) {
  return (
    <>
      <div className="bg-px-ground px-4 py-3 text-sm text-px-ink3">{label}</div>
      {rows.map((r) => (
        <div key={r.id} className="bg-white px-4 py-3 text-sm">
          {r.detail ? children(r.detail) : <Missing />}
        </div>
      ))}
      {max === undefined ? null : null}
    </>
  );
}

function CellNum({ n, max, color = '#003B54' }: { n: number; max: number; color?: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-10 shrink-0 text-right px-num text-px-ink">{n}</span>
      <span className="flex-1">
        <Bar value={n} max={max} color={color} />
      </span>
    </div>
  );
}
