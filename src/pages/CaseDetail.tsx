import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { getCaseDetail, getRelatedCases, lookup } from '../api';
import { useAsync } from '../hooks/useAsync';
import EventList from '../components/px/EventList';
import StructureLanes from '../components/px/StructureLanes';
import { ActorLink, Crumbs, DataNote, DateRange, DemandChip, Empty, Loading, Missing, NotFoundBlock, Prov, SectionTitle, SourceLink, StatusPill } from '../components/px/ui';
import type { CaseDetail as Detail } from '../domain/types';
import { compareAsc } from '../domain/dates';

export default function CaseDetail() {
  const { slug = '' } = useParams();
  const canonical = lookup.resolveCaseId(slug);
  const { data, loading } = useAsync(() => getCaseDetail(slug), [slug]);
  if (canonical && canonical !== slug) return <Navigate to={`/cases/${canonical}`} replace />;
  if (loading) return <Loading />;
  if (!data) return <NotFoundBlock what="案件" back={{ to: '/cases', label: '案件一覧へ' }} />;
  return <CaseView d={data} />;
}

function useAddCaseToCompare() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  return (id: string, max = 4) => {
    const existing = params.get('ids') ?? '';
    const list = existing ? existing.split(',').map((s) => s.trim()).filter(Boolean) : [];
    if (list.includes(id)) {
      navigate(`/analytics/compare/cases?ids=${list.join(',')}`);
      return;
    }
    const next = [...list, id].slice(-max);
    navigate(`/analytics/compare/cases?ids=${next.join(',')}`);
  };
}

function CaseView({ d }: { d: Detail }) {
  const { campaign: c, group: g, editorial: ed } = d;
  const company = d.companies[0];
  const events = [...d.events].sort((a, b) => compareAsc(a.date, b.date));
  const title = `${c.companyNames.join('／')} × ${g?.shortName ?? 'アクティビスト未設定'}`;
  const { data: related = [] } = useAsync(() => getRelatedCases(c.id, 6), [c.id]);
  const addToCompare = useAddCaseToCompare();

  return (
    <div>
      <div className="border-b border-px-line">
        <div className="px-shell pt-6 pb-6">
          <Crumbs
            items={[
              { label: 'ホーム', to: '/' },
              ...(company ? [{ label: company.name, to: `/companies/${company.ticker}` }] : [{ label: '案件', to: '/cases' }]),
              { label: `${g?.shortName ?? 'アクティビスト未設定'}の案件` },
            ]}
          />
          <div className="flex flex-wrap items-baseline gap-x-3">
            <p className="text-sm text-px-ink3">案件</p>
            <button onClick={() => addToCompare(c.id)} className="ml-auto px-btn">
              比較に追加
            </button>
          </div>
          <h1 className="px-h1 mt-1">{title}</h1>
          {ed?.title && (
            <p className="mt-2 max-w-3xl font-display text-lg font-bold leading-snug text-px-ink2">
              {ed.title} <Prov kind="editorial" />
            </p>
          )}

          <dl className="mt-6 grid gap-x-8 gap-y-4 border-t border-px-line pt-5 text-sm sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="text-xs text-px-ink3">アクティビスト</dt>
              <dd className="mt-1">
                <ActorLink id={c.groupId} />
                <span className="block text-xs text-px-ink3">
                  提出・保有アクティビスト：{c.vehicleLabel || '—'}{' '}
                  {c.vehicleMatch === 'matched' ? <span className="text-px-resp">（登録情報と照合済）</span> : <Prov kind="unverified" />}
                </span>
                {c.coHolders && <span className="block text-xs text-px-ink3">共同保有者：{c.coHolders}</span>}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-px-ink3">対象発行体</dt>
              <dd className="mt-1">
                {d.companies.length
                  ? d.companies.map((co) => (
                      <Link key={co.ticker} to={`/companies/${co.ticker}`} className="mr-2 font-medium text-px-ink hover:text-px-brand">
                        {co.name} <span className="px-num text-xs text-px-ink3">{co.ticker}</span>
                      </Link>
                    ))
                  : c.companyNames.join('／')}
                <span className="block text-xs text-px-ink3">{c.marketSegment || '—'}</span>
              </dd>
            </div>
            <div>
              <dt className="text-xs text-px-ink3">状況</dt>
              <dd className="mt-1">
                <StatusPill status={c.status} label={c.outcomeLabel} />
                <span className="mt-1 block text-xs text-px-ink2">
                  <DateRange start={c.startDate} end={c.latestDate} />
                </span>
              </dd>
            </div>
            <div>
              <dt className="text-xs text-px-ink3">要求</dt>
              <dd className="mt-1 flex flex-wrap gap-1">{c.demandTags.length ? c.demandTags.map((t) => <DemandChip key={t.code} tag={t} />) : <Missing />}</dd>
            </div>
          </dl>

          {d.otherCampaignsAtCompany.length > 0 && company && (
            <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg bg-px-ground px-4 py-3 text-sm">
              <span className="text-px-ink2">
                {company.name}には他に{d.otherCampaignsAtCompany.length}件の案件があります：
              </span>
              {d.otherCampaignsAtCompany.map((o) => (
                <Link key={o.id} to={`/cases/${o.id}`} className="px-link">
                  {lookup.group(o.groupId)?.shortName ?? 'アクティビスト未設定'}
                </Link>
              ))}
              <Link to={`/companies/${company.ticker}`} className="ml-auto font-medium px-link">
                発行体ページで全体を見る
              </Link>
            </div>
          )}

          {events.length > 0 && (
            <div className="mt-6">
              <StructureLanes events={events} />
            </div>
          )}
        </div>
      </div>

      <div className="px-shell grid gap-12 py-10 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-14">
          <section>
            <SectionTitle id="timeline" title="時系列" aside={<span className="px-num text-px-ink3">{events.length}件</span>} />
            <div className="border-t border-px-line">
              <EventList events={events} showCompany={false} showCaseLink={false} emptyText="この案件のニュースは未登録です。" />
            </div>
          </section>

          {d.proposals.length > 0 && (
            <section>
              <SectionTitle title="議案" />
              <ul className="divide-y divide-px-line2 border-y border-px-line2 text-sm">
                {d.proposals.map((p) => (
                  <li key={p.id} className="grid gap-1 py-3 sm:grid-cols-[120px_1fr_auto]">
                    <span className="px-num text-px-ink2">{p.meetingDate.replace(/-/g, '.')}</span>
                    <span>
                      {p.itemNo} {p.title}
                      <span className="block text-xs text-px-ink3">
                        ISS {p.iss ?? '—'}／Glass Lewis {p.glassLewis ?? '—'}
                      </span>
                    </span>
                    <span className="px-num">
                      {p.result}（賛成 {p.forPct?.toFixed(2)}%） <Prov kind="unverified" />
                    </span>
                  </li>
                ))}
              </ul>
              {company && (
                <Link to={`/companies/${company.ticker}#voting`} className="mt-2 inline-block text-sm px-link">
                  助言会社の推奨理由を見る
                </Link>
              )}
            </section>
          )}

          {ed ? <Interpretation d={d} /> : null}
        </div>

        <aside className="space-y-8">
          <div>
            <p className="mb-2 text-sm font-medium text-px-ink">資料（{c.documents.length}）</p>
            {c.documents.length ? (
              <div className="divide-y divide-px-line2">
                {c.documents.map((doc) => (
                  <SourceLink key={doc.url} doc={doc} />
                ))}
              </div>
            ) : (
              <Empty title="公開資料は未登録です" />
            )}
          </div>
          {c.typology.length > 0 && (
            <div>
              <p className="mb-2 text-sm font-medium text-px-ink">案件類型</p>
              <div className="flex flex-wrap gap-1.5">
                {c.typology.map((t) => (
                  <Link key={t} to="/frameworks/case-typology" className="rounded bg-px-fill px-2 py-0.5 text-[13px] text-px-ink2 hover:text-px-brand">
                    {t}
                  </Link>
                ))}
              </div>
            </div>
          )}
          <div>
            <p className="mb-2 text-sm font-medium text-px-ink">要求内容が近い案件</p>
            {related.length === 0 ? (
              <p className="text-sm text-px-ink3">該当なし</p>
            ) : (
              <ul className="divide-y divide-px-line2 border-y border-px-line2">
                {related.map((r) => (
                  <li key={r.campaign.id} className="py-2">
                    <Link to={`/cases/${r.campaign.id}`} className="text-sm font-medium text-px-ink hover:text-px-brand">
                      {r.campaign.companyNames.join('／')} × {lookup.group(r.campaign.groupId)?.shortName}
                    </Link>
                    <p className="text-xs text-px-ink3">{r.reasons.join('　')}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {c.dataIssues.length > 0 && (
            <div className="rounded-lg bg-px-warn-wash/60 p-3 text-xs text-px-ink2">
              <p className="mb-1 font-medium text-px-warn">データの注意</p>
              <ul className="list-disc space-y-0.5 pl-4">
                {c.dataIssues.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
            </div>
          )}
          <DataNote>
            案件ID {c.id}／データ基準日 {lookup.meta().asOf}
          </DataNote>
        </aside>
      </div>
    </div>
  );
}

function Interpretation({ d }: { d: Detail }) {
  const ed = d.editorial!;
  const [open, setOpen] = useState<number | null>(ed.tenQuestions[0]?.id ?? null);
  return (
    <section>
      <SectionTitle id="interpretation" title="解釈" aside={<Prov kind="editorial" />} />
      <p className="mb-4 text-sm text-px-ink2">
        {ed.subtitle}
        <span className="mt-1 block text-xs text-px-ink3">
          記事作成 {ed.publishedAt ?? '日付未記録'}
          {ed.updatedAt && `／改訂 ${ed.updatedAt}`}。以下は編集部の解釈で、事実の記録や投資助言ではありません。作成時点以降の展開は反映されていない場合があります。
        </span>
      </p>
      <div className="divide-y divide-px-line border-y border-px-line">
        {ed.tenQuestions.map((q) => (
          <div key={q.id}>
            <button onClick={() => setOpen(open === q.id ? null : q.id)} aria-expanded={open === q.id} className="flex w-full items-center gap-3 py-3 text-left">
              <span className="w-6 shrink-0 px-num text-xs text-px-ink3">Q{q.id}</span>
              <span className="flex-1 text-sm font-medium text-px-ink">{q.q}</span>
              <ChevronDown size={15} className={`text-px-ink3 transition-transform ${open === q.id ? 'rotate-180' : ''}`} />
            </button>
            {open === q.id && <p className="pb-4 pl-9 text-sm leading-[1.9] text-px-ink2">{q.a}</p>}
          </div>
        ))}
      </div>
      {ed.overseasParallel && (
        <p className="mt-4 text-sm">
          <span className="text-px-ink3">海外の類似例：</span>
          {ed.overseasParallel}
        </p>
      )}
      {ed.whatsNext.length > 0 && (
        <div className="mt-6">
          <p className="mb-2 text-sm font-medium text-px-ink">記事作成時点で想定された今後の論点</p>
          <ul className="divide-y divide-px-line2 border-y border-px-line2 text-sm">
            {ed.whatsNext.map((w) => (
              <li key={w.label} className="grid grid-cols-[110px_1fr_auto] gap-3 py-2">
                <span className="px-num text-px-ink2">{w.date}</span>
                <span>{w.label}</span>
                <span className="text-xs text-px-ink3">確度 {w.probability}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      <p className="mt-6 text-sm">
        <Link to="/frameworks/10-questions" className="px-link">
          10の問いとは
        </Link>
      </p>
    </section>
  );
}
