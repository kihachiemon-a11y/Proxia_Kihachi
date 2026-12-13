import type { ReactNode } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { CheckCircle, XCircle } from 'lucide-react';
import { getStandstillById } from '../data/standstill';
import { lookup } from '../api';
import { PageHeader, SectionTitle, DataNote, Prov, Missing, ActorLink, CompanyLink, Bar } from '../components/px/ui';

export default function StandstillDetail() {
  const { id } = useParams<{ id: string }>();
  const s = getStandstillById(id || '');

  if (!s) return <Navigate to="/standstill" replace />;

  const buybackExecution =
    s.terms.buybackCommitmentOku && s.outcomeTracking.buybackExecutedOku
      ? Math.round((s.outcomeTracking.buybackExecutedOku / s.terms.buybackCommitmentOku) * 100)
      : null;

  const activistId = lookup.resolveActivistId(s.activistId);

  const summaryRows: [string, ReactNode][] = [
    ['対象発行体', <CompanyLink ticker={s.companyTicker} name={s.companyName} />],
    ['ティッカー', <span className="px-num">{s.companyTicker}</span>],
    ['アクティビスト', activistId ? <ActorLink id={activistId} /> : <span className="text-px-ink2">{s.activistName}</span>],
    ['合意日', <span className="px-num">{s.signedDate}</span>],
    ['期間', <span className="text-px-ink2">{s.duration}</span>],
    ['取締役席（付与）', <span className="px-num">{s.terms.boardSeats.granted}席</span>],
    ['取締役席（就任）', <span className="px-num">{s.outcomeTracking.boardSeatsActuallyTaken}席</span>],
    ['自社株買いコミット', s.terms.buybackCommitmentOku ? <span className="px-num">{s.terms.buybackCommitmentOku}億円</span> : <Missing />],
    ['自社株買い実行', s.outcomeTracking.buybackExecutedOku ? <span className="px-num">{s.outcomeTracking.buybackExecutedOku}億円</span> : <Missing />],
  ];

  const conditions = [
    { label: '非誹謗条項', active: s.terms.nonDisparagement, danger: false },
    { label: 'ホワイトナイト介入', active: s.terms.whiteKnightInvolved, danger: false },
    { label: 'スタンドスティル違反', active: s.outcomeTracking.standstillBreached, danger: true },
  ];

  return (
    <div>
      <PageHeader
        title={`${s.companyName} × ${s.activistName}`}
        lede={<><span className="px-num">{s.companyTicker}</span> · 合意日: <span className="px-num">{s.signedDate}</span> · 期間: {s.duration}</>}
        crumbs={[
          { label: 'ホーム', to: '/' },
          { label: '分析' },
          { label: 'スタンドスティル', to: '/standstill' },
          { label: `${s.companyName} × ${s.activistName}` },
        ]}
      >
        <div className="flex flex-wrap gap-2 mt-3">
          {s.tags.map((tag) => (
            <span key={tag} className="inline-flex items-center px-2.5 py-0.5 text-[11px] font-medium rounded-full bg-px-fill text-px-ink3">
              {tag}
            </span>
          ))}
        </div>
      </PageHeader>

      <div className="px-shell py-8">
        <div className="grid lg:grid-cols-[1fr_260px] gap-8">
          {/* Main */}
          <div className="space-y-6">
            {/* Notes */}
            <section>
              <SectionTitle title="案件概要" />
              <div className="px-panel p-5">
                <p className="text-sm text-px-ink2 leading-relaxed">{s.outcomeTracking.notes}</p>
              </div>
            </section>

            {/* Terms */}
            <section>
              <SectionTitle title="合意条件" />
              <div className="px-panel p-5 space-y-4">
                {/* Board seats */}
                <div>
                  <p className="px-meta mb-2 font-semibold">取締役会議席</p>
                  {s.terms.boardSeats.granted === 0 ? (
                    <p className="px-meta">議席付与なし</p>
                  ) : (
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="px-num text-2xl font-bold text-px-ink">{s.terms.boardSeats.granted}</span>
                        <span className="text-sm text-px-ink3">
                          席付与 → 実際に就任: <span className="px-num font-semibold text-px-ink">{s.outcomeTracking.boardSeatsActuallyTaken}席</span>
                        </span>
                      </div>
                      {s.terms.boardSeats.names.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {s.terms.boardSeats.names.map((name, i) => (
                            <span key={i} className="text-xs bg-px-ground px-2.5 py-1 rounded-md text-px-ink2">
                              {name}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Buyback */}
                {s.terms.buybackCommitmentOku && (
                  <div>
                    <p className="px-meta mb-2 font-semibold">自社株買い</p>
                    <div className="flex items-center gap-3 mb-2">
                      <span className="px-num text-xl font-bold text-px-ink">{s.terms.buybackCommitmentOku}億円</span>
                      <span className="text-sm text-px-ink3">コミット</span>
                      <Prov kind="unverified" />
                    </div>
                    {buybackExecution !== null && (
                      <div className="mt-2">
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="px-meta">実行: <span className="px-num">{s.outcomeTracking.buybackExecutedOku}億円</span></span>
                          <span className="font-semibold text-px-brand px-num">{buybackExecution}%</span>
                        </div>
                        <Bar value={s.outcomeTracking.buybackExecutedOku ?? 0} max={s.terms.buybackCommitmentOku} />
                      </div>
                    )}
                    {s.outcomeTracking.buybackExecutedOku === null && (
                      <p className="px-meta">実行額未確認</p>
                    )}
                  </div>
                )}

                {/* Dividend */}
                {s.terms.dividendCommitment && (
                  <div>
                    <p className="px-meta mb-1 font-semibold">配当コミット</p>
                    <p className="text-sm text-px-ink">{s.terms.dividendCommitment}</p>
                  </div>
                )}

                {/* Proposals withdrawn */}
                {s.terms.proposalsWithdrawn > 0 && (
                  <div>
                    <p className="px-meta mb-1 font-semibold">撤回された株主提案</p>
                    <p className="px-num text-sm text-px-ink">{s.terms.proposalsWithdrawn}件</p>
                  </div>
                )}

                {/* Conditions */}
                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-px-line">
                  {conditions.map(({ label, active, danger }) => (
                    <div key={label} className="flex items-center gap-2">
                      {active ? (
                        <CheckCircle size={14} className={danger ? 'text-px-warn' : 'text-px-brand'} />
                      ) : (
                        <XCircle size={14} className="text-px-ink3" />
                      )}
                      <span className="text-xs text-px-ink2">{label}</span>
                    </div>
                  ))}
                </div>

                {/* Confidentiality */}
                <div>
                  <p className="px-meta mb-1 font-semibold">守秘義務範囲</p>
                  <p className="text-sm text-px-ink">{s.terms.confidentialityScope}</p>
                </div>
              </div>
            </section>

            {/* Sources */}
            <section>
              <SectionTitle title="情報ソース" />
              <div className="px-panel p-5">
                <ul className="space-y-1">
                  {s.sources.map((src, i) => (
                    <li key={i} className="text-sm text-px-ink3 flex items-start gap-2">
                      <span className="mt-1.5 w-1 h-1 rounded-full bg-px-ink3 shrink-0" />
                      {src}
                    </li>
                  ))}
                </ul>
                <div className="mt-3 pt-3 border-t border-px-line">
                  <DataNote>公開情報に基づく編集部調査。非公開条項は含みません。</DataNote>
                </div>
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <aside className="lg:sticky lg:top-20 h-fit space-y-4">
            <div className="px-panel overflow-hidden">
              <div className="px-4 py-3 bg-px-ground border-b border-px-line">
                <h3 className="px-meta font-semibold uppercase tracking-wide">サマリー</h3>
              </div>
              <dl className="px-4">
                {summaryRows.map(([k, v]) => (
                  <div key={k} className="flex justify-between items-start gap-3 py-2.5 border-b border-px-line2 last:border-0">
                    <dt className="px-meta shrink-0">{k}</dt>
                    <dd className="text-xs font-medium text-px-ink text-right">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="flex flex-col gap-2">
              <Link to={`/companies/${s.companyTicker}`} className="px-btn-primary w-full">
                案件詳細を見る
              </Link>
              <Link to="/standstill" className="px-btn w-full">
                DB一覧に戻る
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
