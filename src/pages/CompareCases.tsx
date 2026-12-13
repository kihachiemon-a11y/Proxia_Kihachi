import { Link, useSearchParams } from 'react-router-dom';
import { getCaseDetail, lookup } from '../api';
import { useAsync } from '../hooks/useAsync';
import { ActorLink, CompanyLink, DateRange, DemandChip, Empty, Loading, Missing, PageHeader, SectionTitle, StatusPill } from '../components/px/ui';
import StructureLanes from '../components/px/StructureLanes';
import type { CaseDetail } from '../domain/types';
import { compareAsc } from '../domain/dates';

const MAX = 4;

export default function CompareCases() {
  const [params, setParams] = useSearchParams();
  const idsRaw = params.get('ids') ?? '';
  const ids = idsRaw ? idsRaw.split(',').map((s) => s.trim()).filter(Boolean) : [];
  const limited = ids.slice(0, MAX);
  const key = limited.join(',');
  const { data, loading } = useAsync(async () => Promise.all(limited.map((id) => getCaseDetail(id))), [key]);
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
          crumbs={[{ label: 'ホーム', to: '/' }, { label: '分析', to: '/analytics' }, { label: '案件を比較' }]}
          title="案件を比較"
          lede="2〜4件の案件を並べて、アクティビスト・発行体・期間・要求・状況・イベント数・資料数を比較します。各案件のイベント構造図は下に縦並びで表示します。"
        />
        <div className="px-shell py-10">
          <Empty title="比較する案件が選ばれていません">
            <p>
              案件の詳細ページにある「比較に追加」ボタンから追加するか、URLの <code className="px-num">?ids=case1,case2</code> にカンマ（,）で区切って2〜4件指定してください。
            </p>
          </Empty>
        </div>
      </div>
    );
  }

  const gridCols = `160px repeat(${limited.length}, minmax(0, 1fr))`;

  const fieldDefs: { label: string; render: (d: CaseDetail) => React.ReactNode }[] = [
    { label: 'アクティビスト', render: (d) => <ActorLink id={d.campaign.groupId} /> },
    { label: '発行体', render: (d) => (d.companies.length ? d.companies.map((co) => (
      <div key={co.ticker}>
        <CompanyLink ticker={co.ticker} name={co.name} />
        <span className="ml-2 px-num text-xs text-px-ink3">{co.ticker}</span>
      </div>
    )) : <span>{d.campaign.companyNames.join('／')}</span>) },
    { label: '期間', render: (d) => <DateRange start={d.campaign.startDate} end={d.campaign.latestDate} /> },
    { label: '要求', render: (d) => (d.campaign.demandTags.length ? (
      <span className="flex flex-wrap gap-1">{d.campaign.demandTags.map((t) => <DemandChip key={t.code} tag={t} />)}</span>
    ) : <Missing />) },
    { label: '状況', render: (d) => <StatusPill status={d.campaign.status} label={d.campaign.outcomeLabel} /> },
    { label: 'イベント数', render: (d) => <span className="px-num">{d.events.length}</span> },
    { label: '資料数', render: (d) => <span className="px-num">{d.campaign.documents.length}</span> },
  ];

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'ホーム', to: '/' }, { label: '分析', to: '/analytics' }, { label: '案件を比較' }]}
        title="案件を比較"
        lede="2〜4件の案件を並べて、アクティビスト・発行体・期間・要求・状況・イベント数・資料数を比較します。各案件のイベント構造図は下に縦並びで表示します。"
      />
      <div className="px-shell space-y-12 py-10">
        {/* Comparison table */}
        <section>
          <SectionTitle title="比較" />
          <div className="grid gap-px overflow-hidden rounded-lg border border-px-line bg-px-line" style={{ gridTemplateColumns: gridCols }}>
            {/* header row */}
            <div className="bg-px-ground px-4 py-3 text-xs text-px-ink3">案件</div>
            {rows.map((r) => (
              <div key={r.id} className="bg-white px-4 py-3">
                {r.detail ? (
                  <div className="flex items-start justify-between gap-2">
                    <Link to={`/cases/${r.detail.campaign.id}`} className="font-display text-sm font-bold text-px-ink hover:text-px-brand">
                      {r.detail.campaign.companyNames.join('／')}
                    </Link>
                    <button onClick={() => removeId(r.id)} className="shrink-0 text-xs text-px-ink3 hover:text-px-warn">
                      外す
                    </button>
                  </div>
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
            {/* field rows */}
            {fieldDefs.map((f) => (
              <FieldRow key={f.label} label={f.label} rows={rows} render={f.render} />
            ))}
          </div>
        </section>

        {/* Structure lanes */}
        <section>
          <SectionTitle title="イベント構造図" aside={<span className="text-xs text-px-ink3">売買・要求・対応・結果の時系列</span>} />
          <div className="space-y-10">
            {rows.map((r) => {
              if (!r.detail) return null;
              const events = [...r.detail.events].sort((a, b) => compareAsc(a.date, b.date));
              if (events.length === 0) return null;
              const g = lookup.group(r.detail.campaign.groupId);
              return (
                <div key={r.id} className="rounded-lg bg-px-fill p-4">
                  <p className="mb-3 text-sm font-medium text-px-ink">
                    {r.detail.campaign.companyNames.join('／')} × {g?.shortName ?? 'アクティビスト未設定'}
                  </p>
                  <StructureLanes events={events} hrefFor={(e) => `/cases/${r.detail!.campaign.id}#ev-${e.id}`} />
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}

function FieldRow({
  label,
  rows,
  render,
}: {
  label: string;
  rows: { id: string; detail: CaseDetail | null }[];
  render: (d: CaseDetail) => React.ReactNode;
}) {
  return (
    <>
      <div className="bg-px-ground px-4 py-3 text-sm text-px-ink3">{label}</div>
      {rows.map((r) => (
        <div key={r.id} className="bg-white px-4 py-3 text-sm">
          {r.detail ? render(r.detail) : <Missing />}
        </div>
      ))}
    </>
  );
}
