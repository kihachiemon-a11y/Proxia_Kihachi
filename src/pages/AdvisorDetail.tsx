import type { ReactNode } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { getAdvisorById, categoryLabels } from '../data/advisors';
import { activists } from '../data/activists';
import { lookup } from '../api';
import { PageHeader, SectionTitle, DataNote, ActorLink, CompanyLink } from '../components/px/ui';

const sideLabels = { activist: 'アクティビスト側', defense: '防衛側', both: '両側' };

function SidePill({ side }: { side: 'activist' | 'defense' | 'both' }) {
  const cls: Record<typeof side, string> = {
    activist: 'bg-px-demand-wash text-px-demand',
    defense: 'bg-px-hold-wash text-px-hold',
    both: 'bg-px-ground text-px-ink3',
  };
  return <span className={`inline-flex items-center px-2 py-0.5 text-[11px] font-medium rounded-full ${cls[side]}`}>{sideLabels[side]}</span>;
}

export default function AdvisorDetail() {
  const { slug } = useParams<{ slug: string }>();
  const advisor = getAdvisorById(slug || '');

  if (!advisor) return <Navigate to="/advisors" replace />;

  const activistMandates = advisor.mandates.filter((m) => m.side === 'activist');
  const defenseMandates = advisor.mandates.filter((m) => m.side === 'defense');
  const clientActivists = activists.filter((a) => advisor.notableActivistClients.includes(a.id));

  const profileRows: [string, ReactNode][] = [
    ['カテゴリ', <span className="text-px-ink2">{categoryLabels[advisor.category]}</span>],
    ['主要陣営', <span className="text-px-ink2">{sideLabels[advisor.side]}</span>],
    ['本拠地', <span className="text-px-ink2">{advisor.hq}</span>],
    ...(advisor.founded ? [['設立', <span className="px-num">{advisor.founded}年</span>] as [string, ReactNode]] : []),
    ['関与案件数', <span className="px-num">{advisor.mandates.length}件</span>],
    ['アクティビスト側案件', <span className="px-num">{activistMandates.length}件</span>],
    ['防衛側案件', <span className="px-num">{defenseMandates.length}件</span>],
  ];

  return (
    <div>
      <PageHeader
        title={advisor.nameJp}
        lede={advisor.nameEn}
        crumbs={[
          { label: 'ホーム', to: '/' },
          { label: '分析' },
          { label: 'アドバイザー', to: '/advisors' },
          { label: advisor.nameJp },
        ]}
      >
        <div className="flex flex-wrap items-center gap-2 mt-3">
          <span className="inline-flex items-center px-2 py-0.5 text-[11px] font-medium rounded-full bg-px-fill text-px-ink3">
            {categoryLabels[advisor.category]}
          </span>
          <SidePill side={advisor.side} />
          <span className="px-meta">{advisor.hq}</span>
          {advisor.founded && <span className="px-meta">{advisor.founded}年創業</span>}
        </div>
      </PageHeader>

      <div className="px-shell py-8">
        <div className="grid lg:grid-cols-[1fr_260px] gap-8">
          {/* Main */}
          <div className="space-y-6">
            {/* Description */}
            <section>
              <SectionTitle title="概要" />
              <div className="px-panel p-5">
                <p className="text-sm text-px-ink2 leading-relaxed">{advisor.description}</p>
              </div>
            </section>

            {/* All Mandates */}
            {advisor.mandates.length > 0 && (
              <section>
                <SectionTitle title="関与案件" />
                <div className="px-panel overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr>
                          {['対象発行体', '役割', '陣営', '期間', '結末'].map((h) => (
                            <th key={h} className="px-th">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {advisor.mandates.map((m, i) => (
                          <tr key={i} className="hover:bg-px-ground transition-colors">
                            <td className="px-td">
                              <Link to={`/companies/${m.caseSlug}`} className="font-medium text-px-ink hover:text-px-brand">
                                {m.companyName}
                              </Link>
                            </td>
                            <td className="px-td">
                              <span className="px-meta">{m.role}</span>
                            </td>
                            <td className="px-td">
                              <SidePill side={m.side} />
                            </td>
                            <td className="px-td">
                              <span className="px-meta">{m.period}</span>
                            </td>
                            <td className="px-td">
                              <span className="inline-flex items-center px-2 py-0.5 text-[11px] font-medium rounded-full bg-px-fill text-px-ink2">
                                {m.outcome}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </section>
            )}

            {/* Notable Activist Clients */}
            {clientActivists.length > 0 && (
              <section>
                <SectionTitle title="主要アクティビスト・クライアント" />
                <div className="px-panel p-5">
                  <div className="flex flex-wrap gap-3">
                    {clientActivists.map((a) => {
                      const gid = lookup.resolveActivistId(a.id);
                      return gid ? (
                        <ActorLink key={a.id} id={gid} />
                      ) : (
                        <Link key={a.id} to={`/activists/${a.id}`} className="font-medium text-px-ink hover:text-px-brand">
                          {a.nameEn}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </section>
            )}

            {/* Notable Company Clients */}
            {advisor.notableCompanyClients.length > 0 && (
              <section>
                <SectionTitle title="主要発行体クライアント" />
                <div className="px-panel p-5">
                  <div className="flex flex-wrap gap-3">
                    {advisor.notableCompanyClients.map((ticker) => (
                      <CompanyLink key={ticker} ticker={ticker} />
                    ))}
                  </div>
                </div>
              </section>
            )}
          </div>

          {/* Sidebar */}
          <aside className="lg:sticky lg:top-20 h-fit space-y-4">
            {/* Profile */}
            <div className="px-panel overflow-hidden">
              <div className="px-4 py-3 bg-px-ground border-b border-px-line">
                <h3 className="px-meta font-semibold uppercase tracking-wide">プロフィール</h3>
              </div>
              <dl className="px-4">
                {profileRows.map(([k, v]) => (
                  <div key={k} className="flex justify-between items-start gap-3 py-2.5 border-b border-px-line2 last:border-0">
                    <dt className="px-meta shrink-0">{k}</dt>
                    <dd className="text-xs font-medium text-px-ink text-right">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* League Table */}
            {advisor.leagueTablePositions.length > 0 && (
              <div className="px-panel p-4">
                <h3 className="px-meta font-semibold uppercase tracking-wide mb-3">リーグテーブル順位</h3>
                <div className="space-y-2">
                  {advisor.leagueTablePositions.map((lt, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <span className="px-num w-6 h-6 bg-px-brand text-white text-xs font-bold rounded flex items-center justify-center shrink-0">
                        {lt.rank}
                      </span>
                      <div>
                        <p className="text-xs font-medium text-px-ink">{lt.category}</p>
                        <p className="px-meta px-num">{lt.year}年</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {advisor.website && (
              <a
                href={advisor.website}
                target="_blank"
                rel="noopener noreferrer"
                className="px-btn w-full"
              >
                <ExternalLink size={13} />
                公式サイトを開く
              </a>
            )}
          </aside>
        </div>

        <div className="mt-6">
          <DataNote>
            リーグテーブル順位・案件実績は公開情報に基づく編集部調査によります。非公開のアドバイザリー役割は含まれていない場合があります。
          </DataNote>
        </div>
      </div>
    </div>
  );
}
