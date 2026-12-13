import { Link, useParams } from 'react-router-dom';
import { User, Clock } from 'lucide-react';
import { lookup } from '../api';
import { getDecodeBySlug } from '../data/decodes';
import { PageHeader, Prov, SectionTitle, Empty, ActorLink, CompanyLink, Loading } from '../components/px/ui';

const iqLabels: Record<string, string> = {
  Beginner: '入門',
  Intermediate: '中級',
  Advanced: '上級',
};

export default function DecodeDetail() {
  const { slug } = useParams<{ slug: string }>();
  const article = getDecodeBySlug(slug || '');

  if (!article) return <Loading />;

  // Resolve related cases (legacy IDs → canonical campaign IDs), collect tickers for companies.
  const relatedCases = article.relatedCases
    .map((id) => {
      const canonical = lookup.resolveCaseId(id);
      const campaign = canonical ? lookup.campaign(canonical) : undefined;
      return { legacyId: id, canonical, campaign };
    })
    .filter((r) => r.campaign);

  const relatedCompanies = relatedCases
    .flatMap((r) => r.campaign!.tickers)
    .filter((t, i, a) => a.indexOf(t) === i);

  const relatedActivistIds = article.relatedActivists
    .map((id) => lookup.resolveActivistId(id))
    .filter((id): id is string => Boolean(id));

  return (
    <div>
      <PageHeader
        title={
          <span>
            {article.title} <Prov kind="editorial" />
          </span>
        }
        lede={article.subtitle}
        crumbs={[{ label: 'ホーム', to: '/' }, { label: 'Decode', to: '/decode' }, { label: article.title.slice(0, 24) }]}
      >
        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-px-ink3">
          <span className="inline-flex items-center rounded bg-px-ground px-1.5 py-0.5 text-px-ink2">
            {iqLabels[article.iqLevel]}
          </span>
          <span className="inline-flex items-center rounded bg-px-warn-wash px-1.5 py-0.5 text-px-warn">確度 {article.confidence}</span>
          <span className="flex items-center gap-1.5">
            <User size={12} />
            {article.author}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock size={12} />
            読了時間 約{article.readingTime}分
          </span>
          <span className="px-num">{article.publishedAt}</span>
        </div>
        {article.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {article.tags.map((t) => (
              <span key={t} className="rounded bg-px-fill px-1.5 py-0.5 text-[11px] text-px-ink2">
                {t}
              </span>
            ))}
          </div>
        )}
      </PageHeader>

      <div className="px-shell grid gap-12 py-10 lg:grid-cols-[minmax(0,1fr)_320px]">
        {/* Main */}
        <div className="min-w-0 space-y-10">
          {/* Article body */}
          <article>
            {article.body.map((section, i) => (
              <div key={i} className={i === 0 ? '' : 'mt-7'}>
                {section.heading && (
                  <h2 className="px-h2 mb-3">
                    {section.heading} <Prov kind="editorial" />
                  </h2>
                )}
                <p className="text-sm leading-[1.85] text-px-ink2">{section.content}</p>
              </div>
            ))}
          </article>

          {/* Transparency note */}
          <div className="rounded-lg bg-px-warn-wash/60 p-4">
            <p className="flex items-start gap-1.5 text-xs leading-relaxed text-px-ink2">
              <span className="font-semibold text-px-warn">透明性について：</span>
              <span>
                この分析は仮説的考察を含みます。確度 {article.confidence} —{' '}
                {article.confidence === 'A' ? '複数ソースで裏取り済' : article.confidence === 'B' ? '単一ソースまたは解釈に基づく' : '要追加調査'}。
                投資助言ではありません。 <Prov kind="editorial" />
              </span>
            </p>
          </div>

          {/* Author */}
          <section>
            <SectionTitle title="著者" />
            <div className="flex items-start gap-4 rounded-lg bg-px-fill p-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-px-brand-wash">
                <User size={16} className="text-px-brand" />
              </div>
              <div>
                <p className="text-sm font-semibold text-px-ink">{article.author}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-px-ink3">{article.authorBio}</p>
              </div>
            </div>
          </section>

          {/* Related campaigns */}
          {relatedCases.length > 0 && (
            <section>
              <SectionTitle title="関連案件" />
              <ul className="divide-y divide-px-line2 border-y border-px-line2">
                {relatedCases.map((r) => (
                  <li key={r.canonical} className="py-2">
                    <Link to={`/cases/${r.canonical}`} className="text-sm font-medium text-px-ink hover:text-px-brand">
                      {r.campaign!.companyNames.join('／')}
                    </Link>
                    <p className="text-xs text-px-ink3">
                      {r.campaign!.tickers.join('・')} · {r.campaign!.outcomeLabel}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {/* Sidebar — この記事の案件・活動家・企業 */}
        <aside className="space-y-8">
          <div>
            <p className="mb-2 text-sm font-medium text-px-ink">この記事の案件・アクティビスト・発行体</p>

            {relatedCases.length === 0 && relatedActivistIds.length === 0 && relatedCompanies.length === 0 ? (
              <Empty title="関連要素は未登録です" />
            ) : (
              <div className="space-y-5">
                {relatedCases.length > 0 && (
                  <div>
                    <p className="mb-1.5 text-xs text-px-ink3">案件</p>
                    <ul className="space-y-1.5">
                      {relatedCases.map((r) => (
                        <li key={r.canonical}>
                          <Link to={`/cases/${r.canonical}`} className="text-sm font-medium text-px-ink hover:text-px-brand">
                            {r.campaign!.companyNames.join('／')}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {relatedActivistIds.length > 0 && (
                  <div>
                    <p className="mb-1.5 text-xs text-px-ink3">アクティビスト</p>
                    <ul className="space-y-1.5">
                      {relatedActivistIds.map((id) => (
                        <li key={id}>
                          <ActorLink id={id} />
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {relatedCompanies.length > 0 && (
                  <div>
                    <p className="mb-1.5 text-xs text-px-ink3">発行体</p>
                    <ul className="space-y-1.5">
                      {relatedCompanies.map((t) => (
                        <li key={t}>
                          <CompanyLink ticker={t} />
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>

          <div>
            <p className="mb-2 text-sm font-medium text-px-ink">記事情報</p>
            <dl className="divide-y divide-px-line2 border-y border-px-line2 text-sm">
              {[
                ['著者', article.author],
                ['公開日', article.publishedAt],
                ['読了時間', `約${article.readingTime}分`],
                ['難易度', iqLabels[article.iqLevel]],
                ['確度', article.confidence],
              ].map(([k, v]) => (
                <div key={k} className="flex items-start justify-between gap-3 py-2">
                  <dt className="text-xs text-px-ink3">{k}</dt>
                  <dd className="px-num text-right text-xs font-medium text-px-ink">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          {article.tags.length > 0 && (
            <div>
              <p className="mb-2 text-sm font-medium text-px-ink">タグ</p>
              <div className="flex flex-wrap gap-1.5">
                {article.tags.map((t) => (
                  <span key={t} className="rounded bg-px-fill px-1.5 py-0.5 text-[11px] text-px-ink2">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
