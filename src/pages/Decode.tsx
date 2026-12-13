import { useState } from 'react';
import { Link } from 'react-router-dom';
import { decodes, type IQLevel } from '../data/decodes';
import { PageHeader, Prov, Segmented, SectionTitle } from '../components/px/ui';

const iqLabels: Record<IQLevel, string> = {
  Beginner: '入門',
  Intermediate: '中級',
  Advanced: '上級',
};

const iqColors: Record<IQLevel, string> = {
  Beginner: 'bg-px-resp-wash text-px-resp',
  Intermediate: 'bg-px-hold-wash text-px-hold',
  Advanced: 'bg-px-demand-wash text-px-demand',
};

export default function Decode() {
  const [filter, setFilter] = useState<IQLevel | 'all'>('all');

  const filtered = filter === 'all' ? decodes : decodes.filter((d) => d.iqLevel === filter);

  return (
    <div>
      <PageHeader
        title="編集長の署名分析"
        lede="速報の先、「なぜ」と「次」だけに集中するディープダイブ分析。仮説と確度を明示した、構造理解のための記事群。"
        crumbs={[{ label: 'ホーム', to: '/' }, { label: 'Decode' }]}
      >
        <div className="mt-5">
          <Segmented<IQLevel | 'all'>
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'all', label: '全て' },
              { value: 'Beginner', label: '入門' },
              { value: 'Intermediate', label: '中級' },
              { value: 'Advanced', label: '上級' },
            ]}
          />
        </div>
      </PageHeader>

      <div className="px-shell grid gap-12 py-10 lg:grid-cols-[minmax(0,1fr)_320px]">
        {/* Main list */}
        <div className="min-w-0">
          <SectionTitle
            title="記事一覧"
            aside={<span className="px-num text-px-ink3">{filtered.length} 本</span>}
          />

          {filtered.length === 0 ? (
            <p className="text-sm text-px-ink3">該当する記事はありません。</p>
          ) : (
            <ul className="divide-y divide-px-line2 border-y border-px-line2">
              {filtered.map((article) => (
                <li key={article.slug} className="py-4">
                  <Link to={`/decode/${article.slug}`} className="group block">
                    <div className="mb-1.5 flex flex-wrap items-center gap-2">
                      <span className={`inline-flex items-center rounded px-1.5 py-0.5 text-[11px] font-medium ${iqColors[article.iqLevel]}`}>
                        {iqLabels[article.iqLevel]}
                      </span>
                      <span className="px-num text-xs text-px-ink3">{article.publishedAt}</span>
                      <span className="px-num text-xs text-px-ink3">確度 {article.confidence}</span>
                    </div>
                    <h3 className="px-h2 mb-1 group-hover:text-px-brand">
                      {article.title} <Prov kind="editorial" />
                    </h3>
                    <p className="text-sm text-px-ink2 leading-relaxed">{article.subtitle}</p>
                    <p className="mt-2 text-xs text-px-ink3">{article.author} · 読了時間 約{article.readingTime}分</p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Sidebar — おすすめ記事 */}
        <aside className="space-y-8">
          <div>
            <p className="mb-2 text-sm font-medium text-px-ink">おすすめ記事</p>
            <ol className="divide-y divide-px-line2 border-y border-px-line2">
              {decodes.map((article, i) => (
                <li key={article.slug} className="py-2">
                  <Link to={`/decode/${article.slug}`} className="group flex items-start gap-3">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-px-brand-wash px-num text-[11px] font-bold text-px-brand">
                      {i + 1}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-medium text-px-ink group-hover:text-px-brand line-clamp-2 leading-snug">
                        {article.title}
                      </span>
                      <span className="px-num mt-0.5 block text-xs text-px-ink3">{article.publishedAt}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </div>
    </div>
  );
}
