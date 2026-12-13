import { Link } from 'react-router-dom';
import { useMemo } from 'react';
import { getCompanies, queryCompanies, lookup, queryActivists, type CompanyQuery } from '../api';
import { useAsync } from '../hooks/useAsync';
import { DEMAND_CATEGORIES, DEMAND_CATEGORY_BY_ID } from '../domain/taxonomy';
import { DEMAND_TAGS } from '../domain/build';
import type { Company, DemandCategoryId } from '../domain/types';
import { DataNote, DateText, Empty, FilterField, PageHeader, Prov, useFilters, Missing } from '../components/px/ui';

const KEYS = ['q', 'activist', 'demand', 'tag', 'status', 'listing', 'since', 'sort'] as const;

export default function Companies() {
  const f = useFilters(KEYS);
  const v = f.values;
  const query: CompanyQuery = {
    q: v.q || undefined,
    activist: v.activist || undefined,
    demand: (v.demand || undefined) as DemandCategoryId | undefined,
    tag: v.tag || undefined,
    status: v.status === 'ongoing' ? 'ongoing' : 'all',
    listing: (v.listing || 'all') as CompanyQuery['listing'],
    since: v.since ? Number(v.since) : undefined,
    sort: (v.sort || 'latest') as CompanyQuery['sort'],
  };
  const { data: rows = [] } = useAsync(() => getCompanies(query), [JSON.stringify(query)]);
  const activistOptions = useMemo(() => queryActivists({ scope: 'all', sort: 'name' }).filter((a) => a.companyCount > 0), []);
  const tagOptions = useMemo(() => {
    const codes = new Set<string>();
    queryCompanies({}).forEach((c) => c.demandTagCodes.forEach((code) => codes.add(code)));
    return [...codes].sort((a, b) => (DEMAND_TAGS[a]?.label ?? a).localeCompare(DEMAND_TAGS[b]?.label ?? b, 'ja'));
  }, []);
  const meta = lookup.meta();

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'ホーム', to: '/' }, { label: '発行体' }]}
        title="発行体"
        lede="アクティビストや買収提案の対象となった発行体を探します。1社に複数のアクティビスト・案件があっても1行にまとめています。"
      />
      <div className="sticky top-14 z-30 border-b border-px-line bg-white/95 backdrop-blur">
        <div className="px-shell grid grid-cols-2 gap-3 py-3 md:grid-cols-4 lg:grid-cols-[1.4fr_repeat(5,1fr)_auto]">
          <FilterField label="発行体名・コード">
            <input className="px-input" value={v.q} onChange={(e) => f.set('q', e.target.value)} placeholder="例：サッポロ、2501" />
          </FilterField>
          <FilterField label="アクティビスト">
            <select className="px-select" value={v.activist} onChange={(e) => f.set('activist', e.target.value)}>
              <option value="">すべて</option>
              {activistOptions.map((a) => (
                <option key={a.group.id} value={a.group.id}>
                  {a.group.shortName}（{a.companyCount}）
                </option>
              ))}
            </select>
          </FilterField>
          <FilterField label="要求類型">
            <select className="px-select" value={v.demand} onChange={(e) => f.set('demand', e.target.value)}>
              <option value="">すべて</option>
              {DEMAND_CATEGORIES.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.label}
                </option>
              ))}
            </select>
          </FilterField>
          {v.demand && (
            <FilterField label="要求の詳細（タグ）">
              <select className="px-select" value={v.tag} onChange={(e) => f.set('tag', e.target.value)}>
                <option value="">すべて</option>
                {tagOptions.map((code) => (
                  <option key={code} value={code}>
                    {DEMAND_TAGS[code]?.label ?? code}
                  </option>
                ))}
              </select>
            </FilterField>
          )}
          <FilterField label="進行状況">
            <select className="px-select" value={v.status} onChange={(e) => f.set('status', e.target.value)}>
              <option value="">すべて</option>
              <option value="ongoing">進行中の案件あり</option>
            </select>
          </FilterField>
          <FilterField label="上場">
            <select className="px-select" value={v.listing} onChange={(e) => f.set('listing', e.target.value)}>
              <option value="">すべて</option>
              <option value="listed">上場</option>
              <option value="delisted">上場廃止</option>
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
          <FilterField label="並び替え">
            <select className="px-select" value={v.sort} onChange={(e) => f.set('sort', e.target.value)}>
              <option value="">最終更新が新しい順</option>
              <option value="activists">関与アクティビストが多い順</option>
              <option value="holding">保有比率（抽出値）が大きい順</option>
              <option value="name">発行体名順</option>
            </select>
          </FilterField>
        </div>
      </div>

      <div className="px-shell py-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm">
          <p className="text-px-ink2">
            <span className="px-num font-medium text-px-ink">{rows.length}</span>社
            {f.active > 0 && (
              <button onClick={f.clear} className="ml-3 text-px-brand hover:underline">
                条件をすべて外す
              </button>
            )}
          </p>
          <p className="text-xs text-px-ink3">データ基準日 {meta.asOf}</p>
        </div>

        {rows.length === 0 ? (
          <Empty title="条件に合う発行体はありません">条件を減らすか、発行体名の別表記でお試しください。</Empty>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className="px-th">発行体</th>
                    <th className="px-th">関与しているアクティビスト</th>
                    <th className="px-th">直近公表保有比率</th>
                    <th className="px-th">主な要求類型</th>
                    <th className="px-th">案件</th>
                    <th className="px-th text-right">最終更新</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((c) => (
                    <CompanyRow key={c.ticker} c={c} />
                  ))}
                </tbody>
              </table>
            </div>
            {/* Mobile cards */}
            <ul className="divide-y divide-px-line border-y border-px-line md:hidden">
              {rows.map((c) => (
                <li key={c.ticker} className="py-3">
                  <Link to={`/companies/${c.ticker}`} className="flex items-baseline justify-between gap-2">
                    <span className="font-medium text-px-ink">{c.name}</span>
                    <span className="px-num text-xs text-px-ink3">{c.ticker}</span>
                  </Link>
                  <p className="mt-1 text-sm text-px-ink2">{c.groupIds.map((g) => lookup.group(g)?.shortName).join('、')}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 text-xs text-px-ink3">
                    <span>
                      案件 {c.campaignIds.length}（進行中 {c.ongoingCount}）
                    </span>
                    <span>
                      更新 <DateText date={c.latestDate} />
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
        <div className="mt-6 space-y-1.5">
          <DataNote>保有比率は大量保有報告書の提出時点の値をニュース要約から抽出したもので、現在の保有状況を示すものではありません。</DataNote>
        </div>
      </div>
    </div>
  );
}

function CompanyRow({ c }: { c: Company }) {
  const h = c.latestHoldings[0];
  const cats = c.demandCategoryIds.filter((id) => !DEMAND_CATEGORY_BY_ID[id].isTactic);
  return (
    <tr className="hover:bg-px-ground/60">
      <td className="px-td">
        <Link to={`/companies/${c.ticker}`} className="font-medium text-px-ink hover:text-px-brand">
          {c.name}
        </Link>
        <span className="mt-0.5 block text-xs text-px-ink3">
          <span className="px-num">{c.ticker}</span>　{c.listing === 'delisted' ? '上場廃止' : c.marketSegment || '—'}
        </span>
      </td>
      <td className="px-td max-w-[240px]">
        <span className="flex flex-wrap gap-x-2 gap-y-0.5">
          {c.groupIds.slice(0, 3).map((g) => (
            <Link key={g} to={`/activists/${g}`} className="text-px-ink2 hover:text-px-brand">
              {lookup.group(g)?.shortName}
            </Link>
          ))}
          {c.groupIds.length > 3 && <span className="text-px-ink3">ほか{c.groupIds.length - 3}</span>}
        </span>
      </td>
      <td className="px-td whitespace-nowrap">
        {h ? (
          <span>
            <span className="px-num font-medium text-px-hold">{h.reading.value}%</span> <Prov kind="extracted" />
            <span className="block text-xs text-px-ink3">
              {lookup.group(h.groupId)?.shortName}　<DateText date={h.date} />
            </span>
          </span>
        ) : (
          <Missing />
        )}
      </td>
      <td className="px-td max-w-[220px] text-px-ink2">{cats.length ? cats.map((id) => DEMAND_CATEGORY_BY_ID[id].label).join('、') : <Missing />}</td>
      <td className="px-td whitespace-nowrap">
        <span className="px-num">{c.campaignIds.length}</span>
        {c.ongoingCount > 0 && <span className="ml-2 text-xs text-px-demand">進行中 {c.ongoingCount}</span>}
      </td>
      <td className="px-td text-right text-px-ink2">
        <DateText date={c.latestDate} />
      </td>
    </tr>
  );
}
