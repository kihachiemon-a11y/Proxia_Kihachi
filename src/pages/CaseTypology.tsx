import { Link } from 'react-router-dom';
import { caseTypologies, type CaseTypology } from '../data/frameworks';
import { PageHeader, SectionTitle, ActorLink, CompanyLink, DateText, DataNote } from '../components/px/ui';
import { queryCases, lookup } from '../api';

const timeColor: Record<CaseTypology['timeHorizon'], string> = {
  '短期（〜1年）': 'text-px-warn bg-px-warn-wash',
  '中期（1-3年）': 'text-px-brand bg-px-brand-wash',
  '長期（3年〜）': 'text-px-hold bg-px-hold-wash',
};

/** Cases that carry editorial commentary and match the given typology. */
function editorialCasesForTypology(typologyKey: string) {
  return queryCases({ editorial: true }).filter((c) => c.typology.includes(typologyKey));
}

export default function CaseTypology() {
  return (
    <div>
      <PageHeader
        title="案件類型マトリクス"
        lede="アクティビスト案件を7つの類型に分類する。類型を正確に特定することで、「成功の定義」「次のイベント」「波及先」が予測できる。"
        crumbs={[
          { label: 'ホーム', to: '/' },
          { label: 'Decode' },
          { label: '案件類型' },
        ]}
      />

      <div className="px-shell py-8">
        <DataNote>各類型の下に、その類型が付与された解説付き案件をリストしています（解説付き案件のみ集計）。</DataNote>

        <div className="mt-6 space-y-6">
          {caseTypologies.map((t) => {
            const matched = editorialCasesForTypology(t.key);
            return (
              <section key={t.key} className="overflow-hidden rounded-lg bg-px-fill">
                <SectionTitle
                  title={
                    <span className="flex items-center gap-3">
                      {t.key}
                      <span className="text-xs font-normal text-px-ink3">{t.en}</span>
                    </span>
                  }
                  aside={
                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${timeColor[t.timeHorizon]}`}>
                      {t.timeHorizon}
                    </span>
                  }
                />
                <div className="grid gap-5 p-5 lg:grid-cols-[1fr_1fr]">
                  <div>
                    <p className="mb-4 text-sm leading-relaxed text-px-ink2">{t.description}</p>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-px-ink3">特徴</p>
                    <ul className="space-y-1">
                      {t.characteristics.map((c) => (
                        <li key={c} className="flex items-start gap-2 text-xs text-px-ink">
                          <span className="mt-0.5 flex-shrink-0 text-px-brand">•</span>
                          {c}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-px-ink3">代表事例（フレームワーク記載）</p>
                    <ul className="mb-4 space-y-1">
                      {t.examples.map((ex) => (
                        <li key={ex} className="flex items-start gap-2 text-xs text-px-ink">
                          <span className="mt-0.5 flex-shrink-0 text-px-brand">▸</span>
                          {ex}
                        </li>
                      ))}
                    </ul>
                    <div className="border-t border-px-line pt-3">
                      <p className="mb-1 text-xs font-semibold text-px-ink3">リターン源泉</p>
                      <p className="text-xs text-px-ink">{t.returnDriver}</p>
                    </div>
                  </div>
                </div>

                {/* Matched editorial campaigns */}
                <div className="border-t border-px-line bg-px-ground px-5 py-4">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-px-ink3">該当案件（解説付き）</p>
                  {matched.length > 0 ? (
                    <ul className="space-y-2">
                      {matched.map((c) => {
                        const group = lookup.group(c.groupId);
                        return (
                          <li key={c.id}>
                            <Link to={`/cases/${c.id}`} className="text-sm font-medium text-px-ink hover:text-px-brand">
                              {c.companyNames.join('／')}
                            </Link>
                            <span className="mx-1.5 text-px-ink3">×</span>
                            {group ? (
                              <ActorLink id={group.id} />
                            ) : (
                              <span className="text-sm text-px-ink3">{c.groupId}</span>
                            )}
                            {c.tickers[0] && (
                              <span className="ml-2 text-xs text-px-ink3">
                                <CompanyLink ticker={c.tickers[0]} name={c.companyNames[0]} />
                              </span>
                            )}
                            <span className="ml-2 text-xs text-px-ink3">
                              <DateText date={c.startDate} />
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <p className="text-xs text-px-ink3">該当案件は解説付き案件のみ集計</p>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
