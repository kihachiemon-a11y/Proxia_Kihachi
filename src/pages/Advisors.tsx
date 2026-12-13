import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { advisors, type AdvisorCategory, categoryLabels } from '../data/advisors';
import { PageHeader, Empty } from '../components/px/ui';

const categories: AdvisorCategory[] = [
  'investment_bank', 'law_firm', 'proxy_solicitor', 'pr_comms', 'ir_consulting', 'strategic_consultant',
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

export default function Advisors() {
  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState<AdvisorCategory | 'all'>('all');
  const [sideFilter, setSideFilter] = useState<'all' | 'activist' | 'defense' | 'both'>('all');

  const filtered = useMemo(() => {
    return advisors.filter((a) => {
      if (catFilter !== 'all' && a.category !== catFilter) return false;
      if (sideFilter !== 'all' && a.side !== sideFilter) return false;
      if (query) {
        const q = query.toLowerCase();
        return a.nameJp.toLowerCase().includes(q) || a.nameEn.toLowerCase().includes(q) || a.hq.toLowerCase().includes(q);
      }
      return true;
    });
  }, [query, catFilter, sideFilter]);

  return (
    <div>
      <PageHeader
        title="アドバイザー・エコシステム"
        lede="投資銀行・法律事務所・プロキシー・ソリシターが、どのアクティビスト・キャンペーンに関与したかを横断検索する。"
        crumbs={[{ label: 'ホーム', to: '/' }, { label: '分析' }, { label: 'アドバイザー' }]}
      />

      <div className="px-shell py-8">
        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="relative flex-1 max-w-sm">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="社名・所在地で検索"
              className="px-input"
            />
            {query && (
              <button onClick={() => setQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-px-ink3 hover:text-px-ink">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
              </button>
            )}
          </div>
        </div>

        {/* Category filters */}
        <div className="flex flex-wrap gap-2 mb-3">
          <button
            onClick={() => setCatFilter('all')}
            className={`px-3 py-1.5 text-xs font-medium border rounded-md transition-colors ${catFilter === 'all' ? 'border-px-brand bg-px-brand-wash text-px-brand-ink' : 'border-px-line bg-white text-px-ink3 hover:border-px-ink3'}`}
          >
            すべて
          </button>
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCatFilter(c)}
              className={`px-3 py-1.5 text-xs font-medium border rounded-md transition-colors ${catFilter === c ? 'border-px-brand bg-px-brand-wash text-px-brand-ink' : 'border-px-line bg-white text-px-ink3 hover:border-px-ink3'}`}
            >
              {categoryLabels[c]}
            </button>
          ))}
        </div>

        {/* Side filters */}
        <div className="flex flex-wrap gap-2 mb-6">
          {(['all', 'activist', 'defense', 'both'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setSideFilter(s)}
              className={`px-3 py-1.5 text-xs font-medium border rounded-md transition-colors ${
                sideFilter === s
                  ? 'border-px-brand bg-px-brand-wash text-px-brand-ink'
                  : 'border-px-line bg-white text-px-ink3 hover:border-px-ink3'
              }`}
            >
              {s === 'all' ? '両陣営' : sideLabels[s]}
            </button>
          ))}
        </div>

        <p className="px-meta mb-5">
          <span className="font-bold text-px-ink px-num">{filtered.length}</span> 社
        </p>

        {/* Grid */}
        {filtered.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((adv) => (
              <Link
                key={adv.id}
                to={`/advisors/${adv.id}`}
                className="block px-panel p-5 hover:border-px-brand transition-colors group"
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-3">
                  <span className="inline-flex items-center px-2 py-0.5 text-[11px] font-medium rounded-full bg-px-fill text-px-ink3">
                    {categoryLabels[adv.category]}
                  </span>
                  <SidePill side={adv.side} />
                </div>

                {/* Name */}
                <h2 className="px-h3 group-hover:text-px-brand transition-colors mb-0.5">
                  {adv.nameJp}
                </h2>
                <p className="px-meta mb-3">{adv.hq}{adv.founded ? ` · ${adv.founded}年創業` : ''}</p>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-2 text-xs mb-3">
                  <div>
                    <span className="px-meta">案件数</span>
                    <p className="font-semibold text-px-ink px-num">{adv.mandates.length}件</p>
                  </div>
                  <div>
                    <span className="px-meta">リーグテーブル</span>
                    <p className="font-semibold text-px-ink px-num">
                      {adv.leagueTablePositions.length > 0 ? `${adv.leagueTablePositions[0].rank}位` : '—'}
                    </p>
                  </div>
                </div>

                {/* Description snippet */}
                <p className="px-meta line-clamp-2 leading-relaxed">
                  {adv.description}
                </p>
              </Link>
            ))}
          </div>
        ) : (
          <Empty title="条件に合うアドバイザーが見つかりませんでした">フィルターを変更してお試しください。</Empty>
        )}
      </div>
    </div>
  );
}
