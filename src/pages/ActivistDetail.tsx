import { useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { getActivistDetail, lookup } from '../api';
import { useAsync } from '../hooks/useAsync';
import EventList from '../components/px/EventList';
import StructureLanes from '../components/px/StructureLanes';
import {
  Bar,
  CatMark,
  Crumbs,
  DataNote,
  DateRange,
  DateText,
  DemandChip,
  Empty,
  Loading,
  Missing,
  NotFoundBlock,
  Prov,
  SectionTitle,
  SourceLink,
  StatusPill,
} from '../components/px/ui';
import { ACTOR_CLASS_META, EVENT_CATEGORY_META, EVENT_CATEGORY_ORDER } from '../domain/taxonomy';
import type { ActivistDetail as Detail, Campaign, EventCategory } from '../domain/types';

const SECTIONS = [
  { id: 'current', label: '進行中のキャンペーン' },
  { id: 'past', label: '終了したキャンペーン' },
  { id: 'news', label: 'ニュース' },
  { id: 'patterns', label: '要求の傾向' },
  { id: 'entities', label: 'ファンドと報告書上の名義' },
  { id: 'documents', label: 'キャンペーン資料' },
];

const NEWS_PAGE = 20;

export default function ActivistDetail() {
  const { slug = '' } = useParams();
  const canonical = lookup.resolveActivistId(slug);
  const { data, loading } = useAsync(() => getActivistDetail(slug), [slug]);
  if (canonical && canonical !== slug) return <Navigate to={`/activists/${canonical}`} replace />;
  if (loading) return <Loading />;
  if (!data) return <NotFoundBlock what="アクティビスト" back={{ to: '/activists', label: 'アクティビスト一覧へ' }} />;
  return <ActivistView d={data} />;
}

function useAddToCompare() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  return (id: string, max = 4) => {
    const existing = params.get('ids') ?? '';
    const list = existing ? existing.split(',').map((s) => s.trim()).filter(Boolean) : [];
    if (list.includes(id)) {
      navigate(`/analytics/compare/activists?ids=${list.join(',')}`);
      return;
    }
    const next = [...list, id].slice(-max);
    navigate(`/analytics/compare/activists?ids=${next.join(',')}`);
  };
}

function ActivistView({ d }: { d: Detail }) {
  const g = d.group;
  const ongoing = d.campaigns.filter((c) => c.status === 'ongoing');
  const past = d.campaigns.filter((c) => c.status !== 'ongoing');
  const addToCompare = useAddToCompare();

  return (
    <div>
      <div className="border-b border-px-line">
        <div className="px-shell pt-6 pb-6">
          <Crumbs items={[{ label: 'ホーム', to: '/' }, { label: 'アクティビスト', to: '/activists' }, { label: g.shortName }]} />
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div>
              <div className="flex flex-wrap items-baseline gap-x-3">
                <h1 className="px-h1">{g.shortName}</h1>
                <span className="text-sm text-px-ink2">{ACTOR_CLASS_META[g.actorClass].label}</span>
                <button onClick={() => addToCompare(g.id)} className="ml-auto px-btn">
                  比較に追加
                </button>
              </div>
              <p className="mt-1 text-sm text-px-ink3">
                {g.nameEn}　{g.nameJp !== g.shortName && g.nameJp}
              </p>
              {g.profile ? (
                <p className="px-lede mt-4 max-w-2xl whitespace-pre-line">{g.profile}</p>
              ) : (
                <p className="mt-4 text-sm text-px-ink2">{g.specialty}</p>
              )}
            </div>
            <dl className="grid grid-cols-[96px_1fr] gap-x-3 gap-y-2 self-start rounded-lg bg-px-ground p-4 text-sm">
              <dt className="text-px-ink3">拠点</dt>
              <dd>{g.hq || <Missing />}</dd>
              <dt className="text-px-ink3">設立</dt>
              <dd className="px-num">{g.founded ? `${g.founded}年` : <Missing />}</dd>
              <dt className="text-px-ink3">代表者</dt>
              <dd>{g.representative ?? (g.founder || <Missing />)}</dd>
              <dt className="text-px-ink3">投資スタイル</dt>
              <dd>
                {g.strategy || g.rawCategory}
                {g.hostility && <span className="text-px-ink3">（対立度 {g.hostility}）</span>}
              </dd>
              <dt className="text-px-ink3">推定運用資産</dt>
              <dd>
                {g.aumEstimate ? (
                  <>
                    {g.aumEstimate.label} <Prov kind="estimate" />
                    <span className="block text-[11px] text-px-ink3">出典：{g.aumEstimate.source}</span>
                  </>
                ) : (
                  <Missing />
                )}
              </dd>
              <dt className="text-px-ink3">EDINETコード</dt>
              <dd className="px-num">{g.edinet ?? <Missing />}</dd>
              <dt className="text-px-ink3">キャンペーン</dt>
              <dd>
                <span className="px-num">{d.campaigns.length}</span>件（進行中 <span className="px-num">{ongoing.length}</span>）・発行体 <span className="px-num">{d.companies.length}</span>社
              </dd>
            </dl>
          </div>
          {d.events.length > 0 && (
            <div className="mt-6">
              <StructureLanes events={d.events} />
            </div>
          )}
        </div>
      </div>

      <nav aria-label="ページ内" className="sticky top-14 z-30 border-b border-px-line bg-white/95 backdrop-blur">
        <div className="px-shell flex gap-1 overflow-x-auto py-1.5">
          {SECTIONS.map((s) => (
            <a key={s.id} href={`#${s.id}`} className="whitespace-nowrap rounded-md px-3 py-1.5 text-sm text-px-ink2 hover:bg-px-ground hover:text-px-ink">
              {s.label}
            </a>
          ))}
        </div>
      </nav>

      <div className="px-shell space-y-14 py-10">
        <section>
          <SectionTitle id="current" title="進行中のキャンペーン" aside={<span className="px-num text-px-ink3">{ongoing.length}件</span>} />
          <CaseTable rows={ongoing} groupId={g.id} empty="進行中として記録されたキャンペーンはありません。" />
        </section>
        <section>
          <SectionTitle id="past" title="終了したキャンペーン" aside={<span className="px-num text-px-ink3">{past.length}件</span>} />
          <CaseTable rows={past} groupId={g.id} empty="結果が記録されたキャンペーンはありません。" />
          <div className="mt-2">
            <DataNote>「売却・撤退」はデータ上の記録です。保有比率が5%を下回っても売却完了とは限りません。</DataNote>
          </div>
        </section>
        <NewsSection d={d} />
        <Patterns d={d} />
        <Entities d={d} />
        <Documents d={d} />
      </div>
    </div>
  );
}

function CaseTable({ rows, groupId, empty }: { rows: Campaign[]; groupId: string; empty: string }) {
  if (rows.length === 0) return <Empty title={empty} />;
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr>
            <th className="px-th">発行体</th>
            <th className="px-th">要求</th>
            <th className="px-th">直近の保有比率（取引日）</th>
            <th className="px-th">期間</th>
            <th className="px-th">状況</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((c) => {
            const h = c.tickers.map((t) => lookup.company(t)?.latestHoldings.find((x) => x.groupId === groupId)).find(Boolean);
            return (
              <tr key={c.id} className="hover:bg-px-ground/60">
                <td className="px-td">
                  {c.tickers.length ? (
                    c.tickers.map((t, i) => (
                      <Link key={t} to={`/companies/${t}#ac-${groupId}`} className="mr-2 font-medium text-px-ink hover:text-px-brand">
                        {lookup.company(t)?.name ?? c.companyNames[i]}
                      </Link>
                    ))
                  ) : (
                    <span>{c.companyNames.join('／')}</span>
                  )}
                  <span className="block text-xs text-px-ink3 px-num">{c.tickers.join(' / ')}</span>
                </td>
                <td className="px-td">
                  <span className="flex flex-wrap gap-1">
                    {c.demandTags.map((t) => (
                      <DemandChip key={t.code} tag={t} />
                    ))}
                  </span>
                </td>
                <td className="px-td whitespace-nowrap">
                  {h ? (
                    <>
                      <span className="px-num text-px-hold">{h.reading.value}%</span> <Prov kind="extracted" />
                      <span className="block text-xs text-px-ink3">
                        <DateText date={h.date} />
                      </span>
                    </>
                  ) : (
                    <Missing />
                  )}
                </td>
                <td className="px-td whitespace-nowrap text-px-ink2">
                  <DateRange start={c.startDate} end={c.latestDate} />
                </td>
                <td className="px-td">
                  <StatusPill status={c.status} label={c.outcomeLabel} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function NewsSection({ d }: { d: Detail }) {
  const [params, setParams] = useSearchParams();
  const cat = params.get('tab') ?? '';
  const [limit, setLimit] = useState(NEWS_PAGE);

  const rows = useMemo(() => {
    const sorted = [...d.events].sort((a, b) => (b.date.sortKey > a.date.sortKey ? 1 : -1));
    return sorted.filter((e) => !cat || e.categories.includes(cat as EventCategory));
  }, [d.events, cat]);

  const setCat = (c: string) => {
    const next = new URLSearchParams(params);
    if (c) next.set('tab', c);
    else next.delete('tab');
    setParams(next, { replace: true });
    setLimit(NEWS_PAGE);
  };

  const visible = rows.slice(0, limit);

  return (
    <section>
      <SectionTitle
        id="news"
        title="ニュース"
        aside={<Link to={`/news?activist=${d.group.id}`} className="px-link">ニュースページで見る</Link>}
      />
      <div className="mb-3 flex flex-wrap gap-1">
        <button
          onClick={() => setCat('')}
          className={`h-8 rounded-md border px-2.5 text-[13px] ${!cat ? 'border-px-ink bg-px-ink text-white' : 'border-px-line text-px-ink2'}`}
        >
          すべて
        </button>
        {EVENT_CATEGORY_ORDER.map((c) => (
          <button
            key={c}
            onClick={() => setCat(cat === c ? '' : c)}
            aria-pressed={cat === c}
            className={`inline-flex h-8 items-center gap-1.5 rounded-md border px-2 text-[13px] ${cat === c ? 'border-px-ink bg-px-ground text-px-ink' : 'border-px-line text-px-ink2'}`}
          >
            <CatMark cat={c} size="sm" />
            {EVENT_CATEGORY_META[c].label}
          </button>
        ))}
      </div>
      <div className="border-t border-px-line">
        <EventList events={visible} showActor={false} />
      </div>
      {rows.length > limit && (
        <div className="mt-6 text-center">
          <button onClick={() => setLimit((l) => l + NEWS_PAGE)} className="px-btn">
            さらに{Math.min(NEWS_PAGE, rows.length - limit)}件を表示
          </button>
        </div>
      )}
    </section>
  );
}

function Patterns({ d }: { d: Detail }) {
  const max = Math.max(...d.demandProfile.map((x) => x.count), 1);
  const subtypes = new Map<string, { n: number; cat: EventCategory }>();
  d.events.forEach((e) => {
    const prev = subtypes.get(e.subtype);
    subtypes.set(e.subtype, { n: (prev?.n ?? 0) + 1, cat: e.categories[0] });
  });
  const tactics = [...subtypes.entries()].sort((a, b) => b[1].n - a[1].n).slice(0, 8);
  return (
    <section>
      <SectionTitle id="patterns" title="要求の傾向" />
      <div className="grid gap-10 lg:grid-cols-2">
        <div>
          <p className="mb-3 text-sm text-px-ink2">要求類型ごとのキャンペーン数（1キャンペーンに複数付与）。選ぶと該当キャンペーンを一覧します。</p>
          <ul className="space-y-3">
            {d.demandProfile.map(({ category, count }) => (
              <li key={category.id}>
                <Link to={`/cases?activist=${d.group.id}&demand=${category.id}`} className="group grid grid-cols-[1fr_auto] gap-x-3 gap-y-1">
                  <span className="text-sm text-px-ink group-hover:text-px-brand">{category.label}</span>
                  <span className="px-num text-sm text-px-ink2">{count}</span>
                  <span className="col-span-2">
                    <Bar value={count} max={max} color={category.isTactic ? '#7A8190' : '#003B54'} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-3 text-sm text-px-ink2">記録されたニュースの内訳</p>
          <ul className="divide-y divide-px-line2 border-y border-px-line2">
            {tactics.map(([name, v]) => (
              <li key={name} className="flex items-center gap-2 py-2 text-sm">
                <CatMark cat={v.cat} size="sm" />
                <span className="flex-1">{name}</span>
                <span className="px-num text-px-ink2">{v.n}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function Entities({ d }: { d: Detail }) {
  return (
    <section>
      <SectionTitle id="entities" title="ファンドと報告書上の名義" aside={<span className="px-num text-px-ink3">{d.entities.length}件</span>} />
      <p className="mb-3 max-w-3xl text-sm text-px-ink2">
        大量保有報告書などの原資料は法的主体ごとに提出されます。下表は登録情報で{d.group.shortName}に関連する法人・ファンドです。
      </p>
      {d.entities.length === 0 ? (
        <Empty title="関連する法人・ファンドは未登録です" />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th className="px-th">名称</th>
                <th className="px-th">報告書上の名義</th>
                <th className="px-th">役割</th>
                <th className="px-th">EDINET</th>
                <th className="px-th">所在地</th>
                <th className="px-th">確度</th>
                <th className="px-th">備考</th>
              </tr>
            </thead>
            <tbody>
              {d.entities.map((e) => (
                <tr key={e.id}>
                  <td className="px-td">
                    {e.nameEn}
                    {e.nameJp && e.nameJp !== e.nameEn && <span className="block text-xs text-px-ink3">{e.nameJp}</span>}
                  </td>
                  <td className="px-td text-sm text-px-ink2">
                    {d.filerNames.length > 0 ? (
                      <ul className="space-y-0.5">
                        {d.filerNames.map((n) => <li key={n}>{n}</li>)}
                      </ul>
                    ) : (
                      <Missing>—</Missing>
                    )}
                  </td>
                  <td className="px-td whitespace-nowrap text-px-ink2">{e.role}</td>
                  <td className="px-td px-num">{e.edinet ?? <Missing>—</Missing>}</td>
                  <td className="px-td text-px-ink2">{e.address || '—'}</td>
                  <td className="px-td">{e.confidence}</td>
                  <td className="px-td text-xs text-px-ink2">{e.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {d.holdings.length > 0 && (
        <div className="mt-6">
          <p className="mb-2 text-sm font-medium text-px-ink">大量保有報告書の提出記録</p>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className="px-th">提出日</th>
                  <th className="px-th">発行体</th>
                  <th className="px-th">変動</th>
                  <th className="px-th">保有比率</th>
                  <th className="px-th">報告書上の名義</th>
                </tr>
              </thead>
              <tbody>
                {d.holdings.slice(0, 10).map((f) => (
                  <tr key={f.id}>
                    <td className="px-td whitespace-nowrap text-sm"><DateText date={f.submitDate} /></td>
                    <td className="px-td text-sm">
                      {f.ticker ? (
                        <Link to={`/companies/${f.ticker}`} className="hover:text-px-brand">{lookup.company(f.ticker)?.name ?? f.ticker}</Link>
                      ) : f.ticker}
                    </td>
                    <td className="px-td text-sm text-px-ink2">{f.changeTag}</td>
                    <td className="px-td px-num text-sm text-px-hold">{f.pctReported}%</td>
                    <td className="px-td text-sm text-px-ink2">{f.filerName ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {d.holdings.length > 10 && (
            <p className="mt-2 text-sm text-px-ink3">他 {d.holdings.length - 10}件の提出記録があります</p>
          )}
        </div>
      )}
      {d.unmatchedVehicleLabels.length > 0 && (
        <div className="mt-4 rounded-lg bg-px-warn-wash/60 p-4 text-sm">
          <p className="font-medium text-px-ink">
            キャンペーンデータ上の表記で、登録情報と未照合のもの <Prov kind="unverified" />
          </p>
          <ul className="mt-1 list-disc pl-5 text-px-ink2">
            {d.unmatchedVehicleLabels.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

function Documents({ d }: { d: Detail }) {
  const withDocs = d.campaigns.filter((c) => c.documents.length > 0);
  const totalDocs = withDocs.reduce((sum, c) => sum + c.documents.length, 0);
  return (
    <section>
      <SectionTitle
        id="documents"
        title="キャンペーン資料"
        aside={
          <Link to={`/campaign-materials?activist=${d.group.id}`} className="px-link">
            資料一覧で見る
          </Link>
        }
      />
      {withDocs.length === 0 ? (
        <Empty title="公開資料は未登録です" />
      ) : (
        <>
          <div className="grid gap-x-10 gap-y-6 md:grid-cols-2">
            {withDocs.map((c) => (
              <div key={c.id}>
                <Link to={`/cases/${c.id}`} className="text-sm font-medium text-px-ink hover:text-px-brand">
                  {c.companyNames.join('／')}
                </Link>
                <div className="divide-y divide-px-line2">
                  {c.documents.slice(0, 3).map((doc) => (
                    <SourceLink key={doc.url} doc={doc} />
                  ))}
                </div>
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm text-px-ink3">
            計{totalDocs}件の資料があります。
            <Link to={`/campaign-materials?activist=${d.group.id}`} className="ml-1 px-link">すべて見る</Link>
          </p>
        </>
      )}
    </section>
  );
}
