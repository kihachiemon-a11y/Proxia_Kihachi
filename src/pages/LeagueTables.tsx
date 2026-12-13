import { useState } from 'react';
import { Link } from 'react-router-dom';
import { advisors, categoryLabels, type AdvisorCategory } from '../data/advisors';
import { legacyActivists as activists, legacyCampaigns as campaigns } from '../api';
import { lookup } from '../api';
import { PageHeader, SectionTitle, Empty, DataNote, Prov, ActorLink, Bar } from '../components/px/ui';

type TableType = 'activist_campaigns' | 'defense_fa' | 'activist_legal' | 'defense_legal' | 'proxy_solicitor' | 'activist_mandates' | 'by_outcome';

const tableTypes: { id: TableType; label: string; description: string }[] = [
  { id: 'activist_campaigns', label: 'アクティビスト・リーダーボード', description: 'キャンペーン数・AUMランキング（47社）' },
  { id: 'by_outcome', label: '結果別集計', description: '結末タイプ別のキャンペーン件数' },
  { id: 'defense_fa', label: '防衛FA リーグテーブル', description: '防衛側財務アドバイザー・案件数' },
  { id: 'activist_legal', label: 'アクティビスト側法律事務所', description: 'アクティビスト陣営の法務アドバイザー' },
  { id: 'defense_legal', label: '防衛側法律事務所', description: '会社側法務アドバイザー・案件数' },
  { id: 'proxy_solicitor', label: 'プロキシー・ソリシター', description: '議決権勧誘アドバイザー' },
  { id: 'activist_mandates', label: 'FA 全体リーグテーブル', description: '全陣営を合算した投資銀行ランキング' },
];

const sideLabels = { activist: 'アクティビスト側', defense: '防衛側', both: '両側' };

function SidePill({ side }: { side: 'activist' | 'defense' | 'both' }) {
  const cls: Record<typeof side, string> = {
    activist: 'bg-px-demand-wash text-px-demand',
    defense: 'bg-px-hold-wash text-px-hold',
    both: 'bg-px-ground text-px-ink3',
  };
  return <span className={`inline-flex items-center px-2 py-0.5 text-[11px] font-medium rounded-full ${cls[side]}`}>{sideLabels[side]}</span>;
}

function ActivistLeaderboard() {
  const sorted = activists
    .map((a) => ({
      ...a,
      campaignCount: campaigns.filter((c) => c.managerId === a.id).length,
    }))
    .filter((a) => a.campaignCount > 0)
    .sort((a, b) => b.campaignCount - a.campaignCount);

  return (
    <table className="w-full">
      <thead>
        <tr>
          {['順位', 'アクティビスト', 'キャンペーン数', '戦略', 'AUM（億円）', '確度'].map((h) => (
            <th key={h} className="px-th">{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {sorted.slice(0, 20).map((a, i) => {
          const gid = lookup.resolveActivistId(a.id);
          return (
            <tr key={a.id} className="hover:bg-px-ground transition-colors">
              <td className="px-td">
                <span className={`px-num w-7 h-7 rounded flex items-center justify-center text-xs font-bold ${i < 3 ? 'bg-px-brand text-white' : 'bg-px-ground text-px-ink3'}`}>
                  {i + 1}
                </span>
              </td>
              <td className="px-td">
                {gid ? (
                  <ActorLink id={gid} />
                ) : (
                  <Link to={`/activists/${a.id}`} className="font-medium text-px-ink hover:text-px-brand">
                    {a.nameEn}
                  </Link>
                )}
                <p className="px-meta mt-0.5">{a.hqCity}, {a.hqCountry}</p>
              </td>
              <td className="px-td">
                <span className="px-num text-lg font-bold text-px-ink">{a.campaignCount}</span>
                <span className="px-meta ml-1">件</span>
              </td>
              <td className="px-td max-w-[150px]">
                <span className="px-meta line-clamp-2">{a.strategyType}</span>
              </td>
              <td className="px-td">
                <span className="px-num text-sm font-semibold text-px-ink">{a.aumJpyOku ? a.aumJpyOku.toLocaleString() : '—'}</span>
                {a.aumJpyOku && <Prov kind="unverified" />}
              </td>
              <td className="px-td">
                <span className="inline-flex items-center px-2 py-0.5 text-[11px] font-bold rounded-full bg-px-ground text-px-ink3">
                  {a.confidence}
                </span>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function OutcomeTable() {
  const outcomeCount: Record<string, number> = {};
  campaigns.forEach((c) => {
    outcomeCount[c.outcome] = (outcomeCount[c.outcome] ?? 0) + 1;
  });
  const sorted = Object.entries(outcomeCount).sort((a, b) => b[1] - a[1]);
  const total = campaigns.length;
  const max = Math.max(...sorted.map(([, c]) => c));

  return (
    <table className="w-full">
      <thead>
        <tr>
          {['結末', '件数', '割合', 'バー'].map((h) => (
            <th key={h} className="px-th">{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {sorted.map(([outcome, count]) => (
          <tr key={outcome} className="hover:bg-px-ground transition-colors">
            <td className="px-td">
              <span className="inline-flex items-center px-2.5 py-0.5 text-[11px] font-medium rounded-full bg-px-fill text-px-ink2">
                {outcome}
              </span>
            </td>
            <td className="px-td">
              <span className="px-num text-lg font-bold text-px-ink">{count}</span>
              <span className="px-meta ml-1">件</span>
            </td>
            <td className="px-td">
              <span className="px-num text-sm text-px-ink3">{((count / total) * 100).toFixed(1)}%</span>
            </td>
            <td className="px-td w-40">
              <Bar value={count} max={max} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function AdvisorLeagueTable({ category, side }: { category: AdvisorCategory | null; side: 'activist' | 'defense' | null }) {
  const filtered = advisors
    .filter((a) => {
      if (category && a.category !== category) return false;
      if (side && a.side !== side && a.side !== 'both') return false;
      return a.mandates.length > 0;
    })
    .sort((a, b) => {
      const bMandates = side ? b.mandates.filter((m) => m.side === side).length : b.mandates.length;
      const aMandates = side ? a.mandates.filter((m) => m.side === side).length : a.mandates.length;
      return bMandates - aMandates;
    });

  if (filtered.length === 0) {
    return <Empty title="データ準備中です">該当するアドバイザーの案件実績がまだありません。</Empty>;
  }

  return (
    <table className="w-full">
      <thead>
        <tr>
          {['順位', 'アドバイザー', 'カテゴリ', '陣営', '案件数'].map((h) => (
            <th key={h} className="px-th">{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {filtered.slice(0, 10).map((adv, i) => {
          const mandateCount = side ? adv.mandates.filter((m) => m.side === side).length : adv.mandates.length;
          return (
            <tr key={adv.id} className="hover:bg-px-ground transition-colors">
              <td className="px-td">
                <span className={`px-num w-7 h-7 rounded flex items-center justify-center text-xs font-bold ${i < 3 ? 'bg-px-brand text-white' : 'bg-px-ground text-px-ink3'}`}>
                  {i + 1}
                </span>
              </td>
              <td className="px-td">
                <Link to={`/advisors/${adv.id}`} className="font-medium text-px-ink hover:text-px-brand">
                  {adv.nameJp}
                </Link>
                <p className="px-meta mt-0.5">{adv.hq}</p>
              </td>
              <td className="px-td">
                <span className="inline-flex items-center px-2 py-0.5 text-[11px] font-medium rounded-full bg-px-fill text-px-ink3">
                  {categoryLabels[adv.category]}
                </span>
              </td>
              <td className="px-td">
                <SidePill side={adv.side} />
              </td>
              <td className="px-td">
                <span className="px-num text-lg font-bold text-px-ink">{mandateCount}</span>
                <span className="px-meta ml-1">件</span>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

export default function LeagueTables() {
  const [activeTable, setActiveTable] = useState<TableType>('activist_campaigns');
  const active = tableTypes.find((t) => t.id === activeTable)!;

  function renderTable() {
    switch (activeTable) {
      case 'activist_campaigns':
        return <ActivistLeaderboard />;
      case 'by_outcome':
        return <OutcomeTable />;
      case 'defense_fa':
        return <AdvisorLeagueTable category="investment_bank" side="defense" />;
      case 'activist_legal':
        return <AdvisorLeagueTable category="law_firm" side="activist" />;
      case 'defense_legal':
        return <AdvisorLeagueTable category="law_firm" side="defense" />;
      case 'proxy_solicitor':
        return <AdvisorLeagueTable category="proxy_solicitor" side={null} />;
      case 'activist_mandates':
        return <AdvisorLeagueTable category="investment_bank" side={null} />;
    }
  }

  return (
    <div>
      <PageHeader
        title="リーグテーブル"
        lede={`アクティビスト ${activists.filter((a) => campaigns.some((c) => c.managerId === a.id)).length} 社・キャンペーン ${campaigns.length} 件の実績に基づくランキング。`}
        crumbs={[{ label: 'ホーム', to: '/' }, { label: '分析' }, { label: 'リーグテーブル' }]}
      />

      <div className="px-shell py-8">
        {/* Table selector */}
        <div className="flex flex-wrap gap-2 mb-6">
          {tableTypes.map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTable(t.id)}
              className={`px-3 py-1.5 text-xs font-medium border rounded-md transition-colors ${
                activeTable === t.id
                  ? 'border-px-brand bg-px-brand-wash text-px-brand-ink'
                  : 'border-px-line bg-white text-px-ink3 hover:border-px-ink3'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Active table */}
        <div className="px-panel overflow-hidden">
          <div className="px-5 py-4 border-b border-px-line">
            <SectionTitle title={active.label} />
            <p className="px-meta mt-0.5">{active.description}</p>
          </div>
          <div className="overflow-x-auto">
            {renderTable()}
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mt-6">
          <DataNote>
            <span className="font-semibold text-px-ink2">方法論:</span>{' '}
            このリーグテーブルは公開情報・適時開示・報道に基づく編集部の定性的調査によります。
          </DataNote>
        </div>
      </div>
    </div>
  );
}
