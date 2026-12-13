import { Link } from 'react-router-dom';
import { getActivists, lookup, type ActivistQuery } from '../api';
import { useAsync } from '../hooks/useAsync';
import { ACTOR_CLASS_META, DEMAND_CATEGORIES } from '../domain/taxonomy';
import type { DemandCategoryId } from '../domain/types';
import { DataNote, DateText, Empty, FilterField, PageHeader, Segmented, useFilters } from '../components/px/ui';

const KEYS = ['q', 'type', 'demand', 'sort'] as const;

export default function Activists() {
  const f = useFilters(KEYS);
  const v = f.values;
  const query: ActivistQuery = {
    q: v.q || undefined,
    scope: 'activists',
    type: (v.type || undefined) as ActivistQuery['type'],
    demand: (v.demand || undefined) as DemandCategoryId | undefined,
    sort: (v.sort || 'cases') as ActivistQuery['sort'],
  };
  const { data: rows = [] } = useAsync(() => getActivists(query), [JSON.stringify(query)]);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'ホーム', to: '/' }, { label: 'アクティビスト' }]}
        title="アクティビスト"
        lede="一般に呼ばれる名前（グループ単位）で一覧しています。大量保有報告書の提出者・ファンド・SPCなどの法的主体は各詳細ページで確認できます。"
      />
      <div className="sticky top-14 z-30 border-b border-px-line bg-white/95 backdrop-blur">
        <div className="px-shell flex flex-wrap items-end gap-3 py-3">
          <FilterField label="タイプ">
            <Segmented
              value={v.type || ''}
              onChange={(s) => f.set('type', s)}
              options={[
                { value: '', label: 'すべて' },
                { value: 'activist', label: 'アクティビスト型' },
                { value: 'engagement', label: 'エンゲージメント型' },
              ]}
            />
          </FilterField>
          <div className="w-full sm:w-56">
            <FilterField label="名前・拠点">
              <input className="px-input" value={v.q} onChange={(e) => f.set('q', e.target.value)} placeholder="例：オアシス、Elliott" />
            </FilterField>
          </div>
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
          <FilterField label="並び替え">
            <select className="px-select" value={v.sort} onChange={(e) => f.set('sort', e.target.value)}>
              <option value="">案件数が多い順</option>
              <option value="ongoing">進行中の案件が多い順</option>
              <option value="latest">最終更新が新しい順</option>
              <option value="name">名前順</option>
            </select>
          </FilterField>
        </div>
      </div>

      <div className="px-shell py-5">
        <p className="mb-3 text-sm text-px-ink2">
          <span className="px-num font-medium text-px-ink">{rows.length}</span>アクティビスト
          {f.active > 0 && (
            <button onClick={f.clear} className="ml-3 text-px-brand hover:underline">
              条件をすべて外す
            </button>
          )}
        </p>
        {rows.length === 0 ? (
          <Empty title="条件に合うアクティビストはありません" />
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className="px-th">アクティビスト</th>
                    <th className="px-th">スタイル</th>
                    <th className="px-th">拠点</th>
                    <th className="px-th text-right">案件</th>
                    <th className="px-th text-right">関与発行体</th>
                    <th className="px-th">主な対象発行体</th>
                    <th className="px-th">主な要求類型</th>
                    <th className="px-th text-right">最終更新</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.group.id} className="hover:bg-px-ground/60">
                      <td className="px-td">
                        <Link to={`/activists/${r.group.id}`} className="font-medium text-px-ink hover:text-px-brand">
                          {r.group.shortName}
                        </Link>
                        <span className="block max-w-[220px] truncate text-xs text-px-ink3">{r.group.nameEn}</span>
                      </td>
                      <td className="px-td whitespace-nowrap text-px-ink2">{ACTOR_CLASS_META[r.group.actorClass].label}</td>
                      <td className="px-td whitespace-nowrap text-px-ink2">{r.group.hq || '—'}</td>
                      <td className="px-td text-right whitespace-nowrap">
                        <span className="px-num">{r.campaignCount}</span>
                        {r.ongoingCount > 0 && <span className="block text-xs text-px-demand">進行中 {r.ongoingCount}</span>}
                      </td>
                      <td className="px-td text-right px-num">{r.companyCount}</td>
                      <td className="px-td max-w-[260px]">
                        <span className="flex flex-wrap gap-x-2">
                          {r.topCompanies.slice(0, 3).map((c) => (
                            <Link key={c.ticker} to={`/companies/${c.ticker}`} className="text-px-ink2 hover:text-px-brand">
                              {c.name}
                            </Link>
                          ))}
                        </span>
                      </td>
                      <td className="px-td text-px-ink2">
                        {r.topDemands.map((d) => (
                          <Link key={d.id} to={`/cases?activist=${r.group.id}&demand=${d.id}`} className="mr-2 whitespace-nowrap hover:text-px-brand">
                            {d.label}
                          </Link>
                        ))}
                      </td>
                      <td className="px-td text-right text-px-ink2">
                        <DateText date={r.latestDate} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ul className="divide-y divide-px-line border-y border-px-line md:hidden">
              {rows.map((r) => (
                <li key={r.group.id} className="py-3">
                  <Link to={`/activists/${r.group.id}`} className="font-medium text-px-ink">
                    {r.group.shortName}
                  </Link>
                  <span className="ml-2 text-xs text-px-ink3">{ACTOR_CLASS_META[r.group.actorClass].label}</span>
                  <p className="mt-0.5 text-xs text-px-ink3">
                    案件 {r.campaignCount}（進行中 {r.ongoingCount}）・発行体 {r.companyCount}　{r.group.hq}
                  </p>
                  <p className="mt-1 truncate text-sm text-px-ink2">{r.topCompanies.map((c) => c.name).join('、')}</p>
                </li>
              ))}
            </ul>
          </>
        )}
        <div className="mt-6 space-y-1.5">
          <DataNote>案件数はデータ上のキャンペーン数です。同一発行体に対する複数回のキャンペーンは別件として数えます。運用資産（AUM）は推計値のため一覧では表示しません。</DataNote>
          <DataNote>データ基準日 {lookup.meta().asOf}</DataNote>
        </div>
      </div>
    </div>
  );
}
