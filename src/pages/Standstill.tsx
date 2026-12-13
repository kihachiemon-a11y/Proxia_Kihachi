import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { standstillAgreements } from '../data/standstill';
import { legacyGetCampaignsByTicker as getCampaignsByTicker } from '../api';
import { lookup } from '../api';
import { PageHeader, Empty, DataNote, Prov, ActorLink, CompanyLink } from '../components/px/ui';

const outcomeOptions = ['すべて', 'TOB成立', 'スタンドスティル', '合意', '撤退', '継続中'];

export default function Standstill() {
  const [query, setQuery] = useState('');
  const [outcomeFilter, setOutcomeFilter] = useState('すべて');

  const filtered = useMemo(() => {
    return standstillAgreements.filter((s) => {
      if (outcomeFilter !== 'すべて' && !s.tags.includes(outcomeFilter)) return false;
      if (query) {
        const q = query.toLowerCase();
        return (
          s.companyName.toLowerCase().includes(q) ||
          s.activistName.toLowerCase().includes(q) ||
          s.companyTicker.includes(q)
        );
      }
      return true;
    });
  }, [query, outcomeFilter]);

  const stats = [
    { label: '合意件数', value: standstillAgreements.length },
    { label: 'TOB成立', value: standstillAgreements.filter((s) => s.tags.includes('TOB成立')).length },
    { label: 'スタンドスティル', value: standstillAgreements.filter((s) => s.tags.includes('スタンドスティル')).length },
    { label: '取締役選任済', value: standstillAgreements.filter((s) => s.outcomeTracking.boardSeatsActuallyTaken > 0).length },
  ];

  return (
    <div>
      <PageHeader
        title="スタンドスティル合意データベース"
        lede="アクティビスト・キャンペーンの合意条件（取締役会議席数・自社株買い・配当コミット・非誹謗条項）を横断比較する。日本初の公開型スタンドスティルDB。"
        crumbs={[{ label: 'ホーム', to: '/' }, { label: '分析' }, { label: 'スタンドスティル' }]}
      />

      <div className="px-shell py-8">
        {/* Stats bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {stats.map((stat) => (
            <div key={stat.label} className="px-panel p-4">
              <p className="px-num text-2xl font-bold text-px-ink">{stat.value}</p>
              <p className="px-meta mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="relative flex-1 max-w-sm">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="発行体名・アクティビスト名で検索"
              className="px-input pl-9"
            />
            {query && (
              <button onClick={() => setQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-px-ink3 hover:text-px-ink">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
              </button>
            )}
          </div>
        </div>

        {/* Outcome filters */}
        <div className="flex flex-wrap gap-2 mb-6">
          {outcomeOptions.map((o) => (
            <button
              key={o}
              onClick={() => setOutcomeFilter(o)}
              className={`px-3 py-1.5 text-xs font-medium border rounded-md transition-colors ${
                outcomeFilter === o
                  ? 'border-px-brand bg-px-brand-wash text-px-brand-ink'
                  : 'border-px-line bg-white text-px-ink3 hover:border-px-ink3'
              }`}
            >
              {o}
            </button>
          ))}
        </div>

        <p className="px-meta mb-5">
          <span className="font-bold text-px-ink px-num">{filtered.length}</span> 件
        </p>

        {/* Table */}
        {filtered.length > 0 ? (
          <div className="px-panel overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr>
                    {['対象発行体', 'アクティビスト', '合意日', '取締役席', '自社株買い', '非誹謗', 'タグ'].map((h) => (
                      <th key={h} className="px-th">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((s) => {
                    const matchedCampaign = getCampaignsByTicker(s.companyTicker)[0];
                    const activistId = lookup.resolveActivistId(s.activistId);
                    return (
                      <tr key={s.id} className="hover:bg-px-ground transition-colors">
                        <td className="px-td">
                          <div>
                            <CompanyLink ticker={s.companyTicker} name={s.companyName} />
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="px-meta px-num">{s.companyTicker}</span>
                              {matchedCampaign && (
                                <Link to={`/companies/${s.companyTicker}`} className="px-meta text-px-brand hover:text-px-brand-ink">
                                  案件を見る →
                                </Link>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-td max-w-[200px]">
                          {activistId ? <ActorLink id={activistId} /> : <span className="text-sm text-px-ink2">{s.activistName}</span>}
                        </td>
                        <td className="px-td">
                          <span className="px-num px-meta whitespace-nowrap">{s.signedDate}</span>
                        </td>
                        <td className="px-td">
                          {s.terms.boardSeats.granted > 0 ? (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-px-brand">
                              <span className="px-num w-5 h-5 bg-px-brand-wash rounded flex items-center justify-center text-[11px] font-bold">
                                {s.terms.boardSeats.granted}
                              </span>
                              席
                            </span>
                          ) : (
                            <span className="px-meta">—</span>
                          )}
                        </td>
                        <td className="px-td">
                          {s.terms.buybackCommitmentOku ? (
                            <span className="px-num text-sm text-px-ink">
                              {s.terms.buybackCommitmentOku}億円 <Prov kind="unverified" />
                            </span>
                          ) : (
                            <span className="px-meta">—</span>
                          )}
                        </td>
                        <td className="px-td">
                          {s.terms.nonDisparagement ? (
                            <span className="text-xs font-medium text-px-brand">あり</span>
                          ) : (
                            <span className="px-meta">なし</span>
                          )}
                        </td>
                        <td className="px-td">
                          <div className="flex flex-wrap gap-1">
                            {s.tags.slice(0, 2).map((tag) => (
                              <span
                                key={tag}
                                className="inline-flex items-center px-2 py-0.5 text-[11px] font-medium rounded-full bg-px-fill text-px-ink3"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <Empty title="条件に合う合意が見つかりませんでした">フィルターを変更してお試しください。</Empty>
        )}

        {/* Disclaimer */}
        <div className="mt-6">
          <DataNote>
            このデータベースは公開情報（適時開示・株主総会議事録・報道）に基づく編集部の調査によります。合意の全条件が公開されるわけではなく、非公開条項については推定・省略しています。投資判断の根拠として利用することを目的としていません。
          </DataNote>
        </div>
      </div>
    </div>
  );
}
