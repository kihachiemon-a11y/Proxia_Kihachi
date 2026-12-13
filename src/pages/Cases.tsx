import { Link } from 'react-router-dom';
import { useMemo } from 'react';
import { X } from 'lucide-react';
import { getCases, lookup, queryActivists, queryCases, type CaseQuery } from '../api';
import { useAsync } from '../hooks/useAsync';
import { DEMAND_CATEGORIES, DEMAND_CATEGORY_BY_ID, STATUS_META } from '../domain/taxonomy';
import { DEMAND_TAGS } from '../domain/build';
import type { CampaignStatus, DemandCategoryId } from '../domain/types';
import { DataNote, DateRange, DemandCategoryChip, DemandChip, Empty, FilterField, PageHeader, StatusPill, useFilters } from '../components/px/ui';

const KEYS = ['q', 'activist', 'demand', 'tag', 'status', 'since', 'editorial', 'ticker', 'sort'] as const;

export default function Cases() {
  const f = useFilters(KEYS);
  const v = f.values;
  const query: CaseQuery = {
    q: v.q || undefined,
    activist: v.activist || undefined,
    demand: (v.demand || undefined) as DemandCategoryId | undefined,
    tag: v.tag || undefined,
    status: (v.status || undefined) as CampaignStatus | undefined,
    since: v.since ? Number(v.since) : undefined,
    editorial: v.editorial === '1',
    ticker: v.ticker || undefined,
    sort: (v.sort || 'latest') as CaseQuery['sort'],
  };
  const { data: rows = [] } = useAsync(() => getCases(query), [JSON.stringify(query)]);
  const activistOptions = useMemo(() => queryActivists({ scope: 'all', sort: 'name' }).filter((a) => a.campaignCount > 0), []);
  const baseForCounts = { ...query, demand: undefined };

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'ホーム', to: '/' }, { label: '案件' }]}
        title="案件"
        lede="ひとつのアクティビストがひとつの発行体に対して行ったキャンペーンを1件として一覧します。同じ発行体に複数のアクティビストがいれば、それぞれ別の行になります。"
      >
        <div className="mt-5 flex flex-wrap gap-2">
          {DEMAND_CATEGORIES.filter((d) => d.id !== 'other').map((d) => {
            const params = new URLSearchParams(Object.entries(v).filter(([, x]) => x) as [string, string][]);
            if (v.demand === d.id) params.delete('demand');
            else params.set('demand', d.id);
            return (
              <DemandCategoryChip
                key={d.id}
                id={d.id}
                active={v.demand === d.id}
                count={countFor({ ...baseForCounts, demand: d.id })}
                to={`/cases?${params.toString()}`}
              />
            );
          })}
        </div>
      </PageHeader>

      <div className="sticky top-14 z-30 border-b border-px-line bg-white/95 backdrop-blur">
        <div className="px-shell grid grid-cols-2 gap-3 py-3 md:grid-cols-3 lg:grid-cols-[1.4fr_repeat(4,1fr)_auto]">
          <FilterField label="発行体・アクティビスト・要求">
            <input className="px-input" value={v.q} onChange={(e) => f.set('q', e.target.value)} placeholder="例：不動産、Elliott" />
          </FilterField>
          <FilterField label="アクティビスト">
            <select className="px-select" value={v.activist} onChange={(e) => f.set('activist', e.target.value)}>
              <option value="">すべて</option>
              {activistOptions.map((a) => (
                <option key={a.group.id} value={a.group.id}>
                  {a.group.shortName}（{a.campaignCount}）
                </option>
              ))}
            </select>
          </FilterField>
          <FilterField label="状況">
            <select className="px-select" value={v.status} onChange={(e) => f.set('status', e.target.value)}>
              <option value="">すべて</option>
              {(Object.keys(STATUS_META) as CampaignStatus[]).map((s) => (
                <option key={s} value={s}>
                  {STATUS_META[s].label}
                </option>
              ))}
            </select>
          </FilterField>
          <FilterField label="直近更新">
            <select className="px-select" value={v.since} onChange={(e) => f.set('since', e.target.value)}>
              <option value="">期間指定なし</option>
              <option value="2026">2026年以降</option>
              <option value="2025">2025年以降</option>
              <option value="2024">2024年以降</option>
              <option value="2022">2022年以降</option>
            </select>
          </FilterField>
          <FilterField label="解説">
            <select className="px-select" value={v.editorial} onChange={(e) => f.set('editorial', e.target.value)}>
              <option value="">すべて</option>
              <option value="1">解説付きのみ</option>
            </select>
          </FilterField>
          <FilterField label="並び替え">
            <select className="px-select" value={v.sort} onChange={(e) => f.set('sort', e.target.value)}>
              <option value="">最終更新が新しい順</option>
              <option value="start">開始が新しい順</option>
              <option value="company">発行体名順</option>
            </select>
          </FilterField>
        </div>
      </div>

      <div className="px-shell py-5">
        <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-px-ink2">
            <span className="px-num font-medium text-px-ink">{rows.length}</span>件
          </span>
          {v.tag && (
            <button onClick={() => f.set('tag', '')} className="inline-flex items-center gap-1 rounded-full bg-px-brand-wash px-2.5 py-0.5 text-xs text-px-brand-ink">
              要求：{DEMAND_TAGS[v.tag]?.label ?? v.tag}
              <X size={12} />
            </button>
          )}
          {v.demand && (
            <button onClick={() => f.set('demand', '')} className="inline-flex items-center gap-1 rounded-full bg-px-brand-wash px-2.5 py-0.5 text-xs text-px-brand-ink">
              類型：{DEMAND_CATEGORY_BY_ID[v.demand as DemandCategoryId]?.label}
              <X size={12} />
            </button>
          )}
          {v.ticker && (
            <button onClick={() => f.set('ticker', '')} className="inline-flex items-center gap-1 rounded-full bg-px-brand-wash px-2.5 py-0.5 text-xs text-px-brand-ink">
              発行体：{lookup.company(v.ticker)?.name ?? v.ticker}
              <X size={12} />
            </button>
          )}
          {f.active > 0 && (
            <button onClick={f.clear} className="text-px-brand hover:underline">
              条件をすべてクリア
            </button>
          )}
        </div>

        {rows.length === 0 ? (
          <Empty title="条件に合う案件はありません">要求類型や期間の条件を外してお試しください。</Empty>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className="px-th">案件（発行体 × アクティビスト）</th>
                    <th className="px-th">要求</th>
                    <th className="px-th">期間</th>
                    <th className="px-th">状況・直近の結果</th>
                    <th className="px-th text-right">記録</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((c) => {
                    const ed = c.hasEditorial ? lookup.editorial(c.id) : undefined;
                    return (
                      <tr key={c.id} className="hover:bg-px-ground/60">
                        <td className="px-td max-w-[360px]">
                          <Link to={`/companies/${c.tickers[0] ?? ''}`} className="font-medium text-px-ink hover:text-px-brand">
                            {c.companyNames.join('／')} × {lookup.group(c.groupId)?.shortName ?? 'アクティビスト未設定'}
                          </Link>
                          {ed?.title && <span className="mt-0.5 block truncate text-xs text-px-brand">解説：{ed.title}</span>}
                          <span className="mt-0.5 block text-xs text-px-ink3 px-num">{c.tickers.join(' / ') || '—'}</span>
                        </td>
                        <td className="px-td max-w-[300px]">
                          <span className="flex flex-wrap gap-1">
                            {c.demandTags.map((t) => (
                              <DemandChip key={t.code} tag={t} />
                            ))}
                          </span>
                        </td>
                        <td className="px-td whitespace-nowrap text-px-ink2">
                          <DateRange start={c.startDate} end={c.latestDate} />
                        </td>
                        <td className="px-td">
                          <StatusPill status={c.status} label={c.outcomeLabel} />
                        </td>
                        <td className="px-td whitespace-nowrap text-right text-xs text-px-ink3">
                          イベント <span className="px-num text-px-ink2">{c.eventIds.length}</span>
                          <br />
                          資料 <span className="px-num text-px-ink2">{c.documents.length}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <ul className="divide-y divide-px-line border-y border-px-line md:hidden">
              {rows.map((c) => (
                <li key={c.id} className="py-3">
                  <Link to={`/companies/${c.tickers[0] ?? ''}`} className="font-medium text-px-ink">
                    {c.companyNames.join('／')} × {lookup.group(c.groupId)?.shortName ?? 'アクティビスト未設定'}
                  </Link>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-px-ink3">
                    <StatusPill status={c.status} label={c.outcomeLabel} />
                    <span>
                      <DateRange start={c.startDate} end={c.latestDate} />
                    </span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {c.demandTags.map((t) => (
                      <DemandChip key={t.code} tag={t} />
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
        <div className="mt-6">
          <DataNote>状況はデータの「結末」欄を整理したものです。「決着」は直近の帰結が記録されていることを示し、キャンペーンの完全な終結を意味しない場合があります。</DataNote>
        </div>
      </div>
    </div>
  );
}

function countFor(q: CaseQuery) {
  return queryCases(q).length;
}
