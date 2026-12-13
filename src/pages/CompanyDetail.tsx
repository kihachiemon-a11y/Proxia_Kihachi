import { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { getCompanyDetail, getDemandLinks, getRelatedCompanies, lookup } from '../api';
import { useAsync } from '../hooks/useAsync';
import EventList from '../components/px/EventList';
import StructureLanes from '../components/px/StructureLanes';
import {
  ActorLink,
  CatMark,
  Crumbs,
  DataNote,
  DateText,
  DemandChip,
  Empty,
  Loading,
  Missing,
  NotFoundBlock,
  Prov,
  SectionTitle,
  SourceLink,
} from '../components/px/ui';
import { ishareIssuerUrl } from '../config/links';
import type { ActivityEvent, CompanyDetail as Detail, DemandLink, HoldingFiling } from '../domain/types';
import { formatFuzzyDate } from '../domain/dates';

const SECTIONS = [
  { id: 'holdings', label: '売買' },
  { id: 'demands', label: '要求' },
  { id: 'advisors', label: '助言会社' },
  { id: 'responses', label: '対応' },
  { id: 'results', label: '結果' },
  { id: 'chart', label: '株価' },
  { id: 'ishare', label: 'Ishare' },
  { id: 'materials', label: '資料・類似' },
];

export default function CompanyDetail() {
  const { ticker = '' } = useParams();
  const { data, loading } = useAsync(() => getCompanyDetail(ticker), [ticker]);
  if (loading) return <Loading />;
  if (!data) return <NotFoundBlock what="発行体" back={{ to: '/companies', label: '発行体一覧へ' }} />;
  return <CompanyView d={data} />;
}

function CompanyView({ d }: { d: Detail }) {
  const { company: co, campaigns, events, groups, holdings } = d;
  const [searchParams, setSearchParams] = useSearchParams();
  const acFilter = searchParams.get('ac') ?? '';
  const [selectedEventId, setSelectedEventId] = useState<string | undefined>(undefined);

  const setAc = (gid: string) => {
    const next = new URLSearchParams(searchParams);
    if (gid) next.set('ac', gid);
    else next.delete('ac');
    setSearchParams(next, { replace: true });
  };

  const cats = [...new Map(campaigns.flatMap((c) => c.demandTags).map((t) => [t.code, t])).values()];
  const hasAdvisors = d.proposals.some((p) => p.iss || p.glassLewis) || d.recommendations.length > 0;

  const filteredEvents = useMemo(() => {
    if (!acFilter) return events;
    return events.filter((e) => e.groupId === acFilter);
  }, [events, acFilter]);

  const filteredHoldings = useMemo(() => {
    if (!acFilter) return holdings;
    return holdings.filter((f) => f.groupId === acFilter);
  }, [holdings, acFilter]);

  const sections = SECTIONS.filter((s) => s.id !== 'advisors' || hasAdvisors);

  return (
    <div>
      <div className="border-b border-px-line">
        <div className="px-shell pt-6 pb-6">
          <Crumbs items={[{ label: 'ホーム', to: '/' }, { label: '発行体', to: '/companies' }, { label: co.name }]} />
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h1 className="px-h1">{co.name}</h1>
            <span className="px-num text-sm text-px-ink2">{co.ticker}</span>
            <span className="text-sm text-px-ink3">{co.marketSegment || '—'}</span>
            {co.listing === 'delisted' && <span className="rounded bg-px-result-wash px-1.5 py-0.5 text-[11px] text-px-result">上場廃止</span>}
          </div>

          <dl className="mt-6 grid gap-x-8 gap-y-5 border-t border-px-line pt-5 sm:grid-cols-2 lg:grid-cols-[1.6fr_0.8fr_1.6fr_0.8fr]">
            <div>
              <dt className="text-xs text-px-ink3">関与しているアクティビスト</dt>
              <dd className="mt-1.5 space-y-1">
                {groups.map((g) => {
                  const h = co.latestHoldings.find((x) => x.groupId === g.id);
                  return (
                    <div key={g.id} id={`ac-${g.id}`} className="flex flex-wrap items-baseline gap-x-2 text-sm scroll-mt-28">
                      <ActorLink id={g.id} />
                      {h ? (
                        <span className="px-num text-px-hold">
                          {h.reading.value}% <Prov kind={h.reading.provenance === 'filing' ? 'filing' : 'extracted'} />{' '}
                          <span className="text-xs text-px-ink3">
                            （<DateText date={h.date} />）
                          </span>
                        </span>
                      ) : (
                        <span className="text-xs text-px-ink3">保有比率 <Missing /></span>
                      )}
                    </div>
                  );
                })}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-px-ink3">キャンペーン</dt>
              <dd className="mt-1.5 text-sm">
                <span className="px-num font-display text-2xl font-bold text-px-ink">{campaigns.length}</span>
                <span className="ml-1 text-px-ink2">件</span>
                {co.ongoingCount > 0 && <span className="ml-2 text-px-demand">進行中 {co.ongoingCount}</span>}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-px-ink3">要求された内容</dt>
              <dd className="mt-1.5 flex flex-wrap gap-1">{cats.length ? cats.map((t) => <DemandChip key={t.code} tag={t} />) : <Missing />}</dd>
            </div>
            <div>
              <dt className="text-xs text-px-ink3">最終更新</dt>
              <dd className="mt-1.5 text-sm">
                {co.latestDate && co.latestDate.precision !== 'range' ? <DateText date={co.latestDate} /> : <Missing />}
              </dd>
            </div>
          </dl>

          {filteredEvents.length > 0 && (
            <div className="mt-6">
              <StructureLanes
                events={filteredEvents}
                onSelect={setSelectedEventId}
                onLaneClick={(cat) => {
                  const el = document.getElementById(cat === 'holding' ? 'holdings' : cat === 'demand' ? 'demands' : cat === 'response' ? 'responses' : 'results');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }}
              />
            </div>
          )}
        </div>
      </div>

      <nav aria-label="ページ内" className="sticky top-14 z-30 border-b border-px-line bg-white/95 backdrop-blur">
        <div className="px-shell flex items-center gap-2 py-1.5">
          <div className="flex gap-1 overflow-x-auto">
            {sections.map((s) => (
              <a key={s.id} href={`#${s.id}`} className="whitespace-nowrap rounded-md px-3 py-1.5 text-sm text-px-ink2 hover:bg-px-ground hover:text-px-ink">
                {s.label}
              </a>
            ))}
          </div>
          {groups.length > 1 && (
            <div className="ml-auto flex shrink-0 items-center gap-1.5">
              <button
                onClick={() => setAc('')}
                className={`rounded-full border px-2.5 py-1 text-xs ${!acFilter ? 'border-px-ink bg-px-ink text-white' : 'border-px-line text-px-ink2'}`}
              >
                すべて
              </button>
              {groups.map((g) => (
                <button
                  key={g.id}
                  onClick={() => setAc(g.id)}
                  className={`rounded-full border px-2.5 py-1 text-xs ${acFilter === g.id ? 'border-px-ink bg-px-ink text-white' : 'border-px-line text-px-ink2'}`}
                >
                  {g.shortName}
                </button>
              ))}
            </div>
          )}
        </div>
      </nav>

      <div className="px-shell space-y-14 py-10">
        <HoldingsSection filings={filteredHoldings} events={filteredEvents} selectedEventId={selectedEventId} />
        <DemandsSection events={filteredEvents} campaigns={campaigns} />
        {hasAdvisors && <AdvisorsSection d={d} />}
        <ResponsesSection events={filteredEvents} />
        <ResultsSection d={d} events={filteredEvents} campaigns={campaigns} />
        <ChartSection ticker={co.ticker} />
        <IshareSection ticker={co.ticker} name={co.name} />
        <MaterialsSection d={d} ticker={co.ticker} />
      </div>
    </div>
  );
}

/* ① 売買 */
function HoldingsSection({ filings, events, selectedEventId }: { filings: HoldingFiling[]; events: ActivityEvent[]; selectedEventId?: string }) {
  const holdingEvents = events.filter((e) => e.categories.includes('holding'));
  const filingsByEventId = useMemo(() => {
    const m = new Map<string, HoldingFiling>();
    filings.forEach((f) => { if (f.eventId) m.set(f.eventId, f); });
    return m;
  }, [filings]);

  // Group totals: for each groupId+ticker, check if multiple filers exist
  const groupTotals = useMemo(() => {
    const m = new Map<string, { before?: number; after?: number; estimated: boolean }>();
    const byGroupTicker = new Map<string, HoldingFiling[]>();
    for (const f of filings) {
      const key = `${f.groupId}:${f.ticker}`;
      const arr = byGroupTicker.get(key) ?? [];
      arr.push(f);
      byGroupTicker.set(key, arr);
    }
    for (const [key, arr] of byGroupTicker) {
      const sorted = [...arr].sort((a, b) => a.obligationDate.sortKey.localeCompare(b.obligationDate.sortKey));
      const latest = sorted[sorted.length - 1];
      if (latest?.jointTotalAfter !== undefined) {
        m.set(key, { before: latest.jointTotalBefore, after: latest.jointTotalAfter, estimated: false });
      } else {
        const filers = new Set(sorted.map((f) => f.filerName ?? f.filerEntityId));
        if (filers.size > 1) {
          const latestPerFiler = new Map<string, HoldingFiling>();
          for (const f of sorted) latestPerFiler.set(f.filerName ?? f.filerEntityId, f);
          let totalAfter = 0;
          let totalBefore: number | undefined = 0;
          let hasBefore = true;
          for (const f of latestPerFiler.values()) {
            totalAfter += f.pctAfter ?? f.pctReported;
            if (f.pctBefore !== undefined) totalBefore = (totalBefore ?? 0) + f.pctBefore;
            else hasBefore = false;
          }
          m.set(key, { before: hasBefore ? totalBefore : undefined, after: totalAfter, estimated: true });
        }
      }
    }
    return m;
  }, [filings]);

  // Merge: filing-backed events + non-filing holding events (deduplicated by eventId)
  const rows = useMemo(() => {
    const seen = new Set<string>();
    const result: { event: ActivityEvent; filing?: HoldingFiling }[] = [];
    // Filing-backed events first (sorted by obligation date desc)
    for (const f of [...filings].sort((a, b) => b.obligationDate.sortKey.localeCompare(a.obligationDate.sortKey))) {
      if (f.eventId && seen.has(f.eventId)) continue;
      if (f.eventId) seen.add(f.eventId);
      const ev = events.find((e) => e.id === (f.eventId ?? f.id));
      if (ev) result.push({ event: ev, filing: f });
    }
    // Non-filing holding events
    for (const e of holdingEvents) {
      if (seen.has(e.id)) continue;
      if (filingsByEventId.has(e.id)) continue;
      seen.add(e.id);
      result.push({ event: e });
    }
    return result.sort((a, b) => b.event.date.sortKey.localeCompare(a.event.date.sortKey));
  }, [filings, events, holdingEvents, filingsByEventId]);

  return (
    <section>
      <SectionTitle id="holdings" title="売買" aside={<span className="px-num text-px-ink3">{rows.length}件</span>} />
      {rows.length === 0 ? (
        <Empty title="保有に関するニュースは未登録です" />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th className="px-th">開示日</th>
                <th className="px-th">取引日</th>
                <th className="px-th">アクティビスト</th>
                <th className="px-th">名義（提出者）</th>
                <th className="px-th">変動</th>
                <th className="px-th">保有比率</th>
                <th className="px-th text-right">保有株数</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ event: e, filing: f }) => (
                <HoldingRow key={e.id} event={e} filing={f} groupTotal={f ? groupTotals.get(`${f.groupId}:${f.ticker}`) : undefined} selected={selectedEventId === e.id} />
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="mt-3 space-y-1">
        <DataNote>保有比率は報告義務発生時点の値です。現在の保有状況を示すものではありません。</DataNote>
      </div>
    </section>
  );
}

function HoldingRow({ event: e, filing: f, groupTotal, selected }: { event: ActivityEvent; filing?: HoldingFiling; groupTotal?: { before?: number; after?: number; estimated: boolean }; selected: boolean }) {
  const [open, setOpen] = useState(false);
  const provKind = f ? 'filing' : 'extracted';
  return (
    <>
      <tr
        className={`hover:bg-px-ground/60 ${selected ? 'bg-px-hold-wash' : ''}`}
        onClick={() => setOpen((v) => !v)}
        style={{ cursor: 'pointer' }}
      >
        <td className="px-td whitespace-nowrap px-num">{f ? <DateText date={f.submitDate} /> : e.publishedDate ? <DateText date={e.publishedDate} /> : <Missing />}</td>
        <td className="px-td whitespace-nowrap px-num">{f ? <DateText date={f.obligationDate} /> : <DateText date={e.date} />}</td>
        <td className="px-td whitespace-nowrap"><ActorLink id={e.groupId} /></td>
        <td className="px-td text-px-ink2 text-sm">{f?.filerName ?? <Missing />}</td>
        <td className="px-td whitespace-nowrap text-px-hold text-xs">{f?.changeTag ?? e.subtype}</td>
        <td className="px-td whitespace-nowrap px-num">
          {e.holding ? (
            <span>
              {e.holding.previous !== undefined && `${e.holding.previous}% → `}
              {e.holding.value}% <Prov kind={provKind} />
              {groupTotal && (
                <span className="ml-1 text-xs text-px-ink3">
                  （グループ合計 {groupTotal.before !== undefined ? `${groupTotal.before}%→` : ''}{groupTotal.after}%{groupTotal.estimated ? '・試算' : ''}）
                </span>
              )}
            </span>
          ) : (
            <Missing />
          )}
        </td>
        <td className="px-td text-right px-num">{f?.sharesAfter ? f.sharesAfter.toLocaleString() : <Missing />}</td>
      </tr>
      {open && f && (
        <tr>
          <td colSpan={7} className="px-td bg-px-ground">
            <dl className="grid grid-cols-[120px_1fr] gap-x-3 gap-y-1 text-xs">
              {f.reportType && (
                <>
                  <dt className="text-px-ink3">提出書類</dt>
                  <dd>{f.reportType}{f.reportNo !== undefined && ` 第${f.reportNo}号`}</dd>
                </>
              )}
              {f.reason && (
                <>
                  <dt className="text-px-ink3">提出事由</dt>
                  <dd>{f.reason}</dd>
                </>
              )}
              {f.purpose && (
                <>
                  <dt className="text-px-ink3">保有目的</dt>
                  <dd>{f.purpose}</dd>
                </>
              )}
              {f.importantProposal && (
                <>
                  <dt className="text-px-ink3">重要提案行為等</dt>
                  <dd>{f.importantProposal}</dd>
                </>
              )}
              {f.issuedShares !== undefined && (
                <>
                  <dt className="text-px-ink3">発行済株式等総数</dt>
                  <dd className="px-num">{f.issuedShares.toLocaleString()}株</dd>
                </>
              )}
              {f.trades60d && (
                <>
                  <dt className="text-px-ink3">直近60日の取得・処分</dt>
                  <dd>
                    {f.trades60d.acquiredShares !== undefined && `取得 ${f.trades60d.acquiredShares.toLocaleString()}株`}
                    {f.trades60d.disposedShares !== undefined && f.trades60d.disposedShares > 0 && `／処分 ${f.trades60d.disposedShares.toLocaleString()}株`}
                    {f.trades60d.onMarket !== undefined && `（市場内 ${f.trades60d.onMarket.toLocaleString()}株`}
                    {f.trades60d.offMarket !== undefined && `・市場外 ${f.trades60d.offMarket.toLocaleString()}株）`}
                    {f.trades60d.priceRange && `　${f.trades60d.priceRange}`}
                  </dd>
                </>
              )}
              {f.fundsThousandYen !== undefined && (
                <>
                  <dt className="text-px-ink3">取得資金</dt>
                  <dd className="px-num">{f.fundsThousandYen.toLocaleString()}千円</dd>
                </>
              )}
              {f.jointHoldersDetail && f.jointHoldersDetail.length > 0 && (
                <>
                  <dt className="text-px-ink3">共同保有者</dt>
                  <dd>{f.jointHoldersDetail.map((j) => `${j.name}${j.pctAfter !== undefined ? ` ${j.pctAfter}%` : ''}`).join('、')}</dd>
                </>
              )}
              {f.sourceUrl && (
                <>
                  <dt className="text-px-ink3">原本</dt>
                  <dd>
                    <a href={f.sourceUrl} target="_blank" rel="noopener noreferrer" className="px-link inline-flex items-center gap-1">
                      開示原文を開く <ExternalLink size={11} />
                    </a>
                    {!f.verified && <span className="ml-2 text-px-ink3">出典：要約サイト</span>}
                  </dd>
                </>
              )}
            </dl>
          </td>
        </tr>
      )}
    </>
  );
}

/* ② 要求 */
function DemandsSection({ events, campaigns }: { events: ActivityEvent[]; campaigns: Detail['campaigns'] }) {
  const demandEvents = events.filter((e) => e.categories.includes('demand'));
  if (demandEvents.length === 0) return <section><SectionTitle id="demands" title="要求" /><Empty title="要求のニュースは未登録です" /></section>;

  const docsByCampaign = new Map<string, Detail['campaigns'][number]['documents']>();
  for (const c of campaigns) {
    if (c.documents.length > 0) docsByCampaign.set(c.id, c.documents);
  }

  return (
    <section>
      <SectionTitle id="demands" title="要求" aside={<span className="px-num text-px-ink3">{demandEvents.length}件</span>} />
      {docsByCampaign.size > 0 && (
        <div className="mb-4 rounded-lg bg-px-fill p-3">
          <p className="mb-1.5 text-xs text-px-ink3">キャンペーン資料</p>
          <div className="flex flex-wrap gap-2">
            {[...docsByCampaign.entries()].map(([cid, docs]) => {
              const camp = campaigns.find((c) => c.id === cid);
              const groupName = camp ? lookup.group(camp.groupId)?.shortName : '';
              return docs.map((doc) => (
                <a key={doc.url} href={doc.url} target="_blank" rel="noopener noreferrer" className="rounded border border-px-line bg-white px-2.5 py-1 text-xs px-link hover:border-px-ink3">
                  {groupName ? `${groupName}：` : ''}{doc.label}
                </a>
              ));
            })}
          </div>
        </div>
      )}
      <div className="space-y-3">
        {demandEvents.map((e) => (
          <div key={e.id} id={`ev-${e.id}`} className="scroll-mt-28 rounded-lg bg-px-fill p-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 text-sm">
                  <CatMark cat="demand" size="sm" />
                  <span className="font-medium text-px-ink">{e.subtype}</span>
                  <span className="text-px-ink3 text-xs">{formatFuzzyDate(e.date)}</span>
                </p>
                <p className="mt-1 text-sm text-px-ink2">{e.summary}</p>
                {e.demands.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {e.demands.map((d) => <DemandChip key={d.tag.code} tag={d.tag} />)}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ③ 助言会社 */
function AdvisorsSection({ d }: { d: Detail }) {
  const hasRecs = d.recommendations.length > 0;
  const hasProposals = d.proposals.length > 0;
  if (!hasRecs && !hasProposals) return null;
  return (
    <section>
      <SectionTitle id="advisors" title="助言会社" />
      <div className="grid gap-4 md:grid-cols-2">
        {['iss', 'glass-lewis'].map((aid) => {
          const adv = lookup.proxyAdvisor(aid);
          if (!adv) return null;
          const recs = d.recommendations.filter((r) => r.advisorId === aid);
          const proposalRecs = d.proposals
            .map((p) => ({ proposal: p, rec: aid === 'iss' ? p.iss : p.glassLewis }))
            .filter((x) => x.rec !== undefined);
          return (
            <div key={aid} className="px-panel p-4">
              <Link to={`/proxy-advisors/${aid}`} className="font-medium text-px-ink hover:text-px-brand">
                {adv.shortName}の推奨
              </Link>
              {recs.length > 0 ? (
                recs.map((r) => (
                  <div key={r.id} className="mt-2 text-sm">
                    <p className="text-xs text-px-ink3 px-num">{r.date.replace(/-/g, '.')} 公表</p>
                    <p className="mt-1 text-px-ink">{r.summary}</p>
                    <p className="mt-1 text-xs text-px-ink3">結論：{r.conclusion}</p>
                  </div>
                ))
              ) : proposalRecs.length > 0 ? (
                <div className="mt-2 space-y-1.5">
                  {proposalRecs.map(({ proposal: p, rec }) => (
                    <div key={p.id} className="text-sm">
                      <p className="text-xs text-px-ink3 px-num">{p.meetingDate.replace(/-/g, '.')} {p.meetingType === 'AGM' ? '定時' : '臨時'}</p>
                      <p className="mt-0.5 text-px-ink">{p.itemNo} {p.title}</p>
                      <p className="mt-0.5 text-xs text-px-ink3">推奨：{rec}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-sm text-px-ink3">推奨は—</p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ④ 対応 */
function ResponsesSection({ events }: { events: ActivityEvent[] }) {
  const responseEvents = events.filter((e) => e.categories.includes('response'));
  return (
    <section>
      <SectionTitle id="responses" title="対応" aside={<span className="px-num text-px-ink3">{responseEvents.length}件</span>} />
      {responseEvents.length === 0 ? (
        <Empty title="対応のニュースは未登録です" />
      ) : (
        <div className="border-t border-px-line">
          <EventList events={responseEvents} anchors={false} />
        </div>
      )}
    </section>
  );
}

/* ⑤ 結果 */
function ResultsSection({ d, events, campaigns }: { d: Detail; events: ActivityEvent[]; campaigns: Detail['campaigns'] }) {
  const resultEvents = events.filter((e) => e.categories.includes('result'));
  const campaignIds = campaigns.map((c) => c.id).join(',');
  const { data: allLinks = [] } = useAsync(async () => {
    const lists = await Promise.all(campaigns.map((c) => getDemandLinks(c.id)));
    return lists.flat();
  }, [campaignIds]);
  const linksByCampaign = useMemo(() => {
    const m = new Map<string, DemandLink[]>();
    for (const l of allLinks) {
      const arr = m.get(l.campaignId) ?? [];
      arr.push(l);
      m.set(l.campaignId, arr);
    }
    return m;
  }, [allLinks]);

  return (
    <section>
      <SectionTitle id="results" title="結果" aside={<span className="px-num text-px-ink3">{resultEvents.length + d.proposals.length}件</span>} />
      {d.proposals.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th className="px-th">総会日</th>
                <th className="px-th">議案</th>
                <th className="px-th">提案者</th>
                <th className="px-th">ISS</th>
                <th className="px-th">Glass Lewis</th>
                <th className="px-th text-right">賛成率</th>
                <th className="px-th">結果</th>
              </tr>
            </thead>
            <tbody>
              {d.proposals.map((p) => (
                <tr key={p.id}>
                  <td className="px-td whitespace-nowrap px-num">{p.meetingDate.replace(/-/g, '.')} {p.meetingType === 'AGM' ? '定時' : '臨時'}</td>
                  <td className="px-td">{p.itemNo} {p.title}</td>
                  <td className="px-td whitespace-nowrap">{p.proposer === 'company' ? '会社' : <ActorLink id={p.proposer} />}</td>
                  <td className="px-td">{p.iss ?? <Missing />}</td>
                  <td className="px-td">{p.glassLewis ?? <Missing />}</td>
                  <td className="px-td text-right px-num">{p.forPct !== undefined ? `${p.forPct.toFixed(2)}%` : <Missing />}</td>
                  <td className="px-td whitespace-nowrap">{p.result ?? <Missing />}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {allLinks.length > 0 && (
        <div className="mt-5 space-y-3">
          <p className="text-sm font-medium text-px-ink">要求→対応→結果のひも付け</p>
          {campaigns.map((c) => {
            const links = linksByCampaign.get(c.id) ?? [];
            if (links.length === 0) return null;
            const evs = events.filter((e) => e.campaignId === c.id);
            return links.map((l) => {
              const demandEv = evs.find((e) => e.id === l.demandEventId);
              const respEvs = l.responseEventIds.map((id) => evs.find((e) => e.id === id)).filter((e): e is ActivityEvent => Boolean(e));
              const resEvs = l.resultEventIds.map((id) => evs.find((e) => e.id === id)).filter((e): e is ActivityEvent => Boolean(e));
              const tag = c.demandTags.find((t) => t.code === l.tagCode);
              return (
                <div key={`${l.campaignId}-${l.demandEventId}-${l.tagCode}`} className="rounded-lg bg-px-fill p-3">
                  <div className="flex items-start gap-4 text-sm">
                    <div className="min-w-[100px]">
                      <p className="flex items-center gap-1 text-xs text-px-ink2"><CatMark cat="demand" size="sm" />要求</p>
                      {tag && <span className="mt-1 inline-block"><DemandChip tag={tag} /></span>}
                      {demandEv && <p className="mt-1 text-xs text-px-ink3"><DateText date={demandEv.date} /></p>}
                    </div>
                    <div className="min-w-[100px]">
                      <p className="flex items-center gap-1 text-xs text-px-ink2"><CatMark cat="response" size="sm" />対応</p>
                      {respEvs.length > 0 ? respEvs.map((e) => <p key={e.id} className="mt-1 text-xs text-px-ink3"><DateText date={e.date} /> {e.subtype}</p>) : <p className="mt-1 text-xs text-px-ink3">—</p>}
                    </div>
                    <div className="min-w-[100px]">
                      <p className="flex items-center gap-1 text-xs text-px-ink2"><CatMark cat="result" size="sm" />結果</p>
                      {resEvs.length > 0 ? resEvs.map((e) => <p key={e.id} className="mt-1 text-xs text-px-ink3"><DateText date={e.date} /> {e.subtype}</p>) : <p className="mt-1 text-xs text-px-ink3">—</p>}
                    </div>
                  </div>
                </div>
              );
            });
          })}
        </div>
      )}

      {resultEvents.length > 0 && (
        <div className="mt-5">
          <p className="mb-2 text-sm font-medium text-px-ink">結果のニュース</p>
          <div className="border-t border-px-line">
            <EventList events={resultEvents} anchors={false} />
          </div>
        </div>
      )}
    </section>
  );
}

/* ⑥ 株価チャート */
function ChartSection({ ticker: _ticker }: { ticker: string }) {
  void _ticker;
  return (
    <section>
      <SectionTitle id="chart" title="株価と保有比率の推移" />
      <div className="rounded-lg border border-dashed border-px-line py-12 text-center">
        <p className="text-sm text-px-ink3">準備中</p>
      </div>
    </section>
  );
}

/* ⑦ Ishare */
function IshareSection({ ticker, name }: { ticker: string; name: string }) {
  return (
    <section>
      <SectionTitle id="ishare" title="Ishareでの議論" />
      <a href={ishareIssuerUrl(ticker)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 px-btn">
        Ishareで{name}の議論を見る <ExternalLink size={14} />
      </a>
    </section>
  );
}

/* ⑧ キャンペーン資料と似ている発行体 */
function MaterialsSection({ d, ticker }: { d: Detail; ticker: string }) {
  const { data: related = [] } = useAsync(() => getRelatedCompanies(ticker, 6), [ticker]);
  return (
    <section>
      <SectionTitle id="materials" title="キャンペーン資料と似ている発行体" />
      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          <p className="mb-2 text-sm font-medium text-px-ink">関連資料（{d.documents.length}）</p>
          {d.documents.length === 0 ? (
            <Empty title="公開資料は未登録です" />
          ) : (
            d.campaigns.map((c) => {
              const docs = d.documents.filter((x) => x.campaignId === c.id);
              if (!docs.length) return null;
              return (
                <div key={c.id} className="mb-4">
                  <p className="text-xs text-px-ink3">{lookup.group(c.groupId)?.shortName}の資料</p>
                  <div className="divide-y divide-px-line2">
                    {docs.map((doc) => <SourceLink key={doc.url} doc={doc} />)}
                  </div>
                </div>
              );
            })
          )}
        </div>
        <div>
          <p className="mb-2 text-sm font-medium text-px-ink">要求内容が近い他の発行体</p>
          {related.length === 0 ? (
            <Empty title="類似する発行体は見つかりませんでした" />
          ) : (
            <ul className="divide-y divide-px-line2 border-y border-px-line2">
              {related.map(({ company: co, reasons }) => (
                <li key={co.ticker} className="py-2.5">
                  <Link to={`/companies/${co.ticker}`} className="text-sm font-medium text-px-ink hover:text-px-brand">
                    {co.name}
                  </Link>
                  <p className="text-xs text-px-ink3">{reasons.join('　')}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
