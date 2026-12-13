import { Link, useSearchParams } from 'react-router-dom';
import { searchAll } from '../api';
import { SearchBox, KIND_META } from '../components/layout/SearchDialog';
import { Empty, PageHeader } from '../components/px/ui';
import type { SearchHit } from '../domain/types';

export default function Search() {
  const [params] = useSearchParams();
  const q = params.get('q') ?? '';
  const hits = searchAll(q, 50);
  const kinds = (['company', 'activist', 'case', 'demand'] as SearchHit['kind'][]).filter((k) => hits.some((h) => h.kind === k));
  return (
    <div>
      <PageHeader crumbs={[{ label: 'ホーム', to: '/' }, { label: '検索' }]} title={q ? `「${q}」の検索結果` : '横断検索'}>
        <div className="mt-4 max-w-2xl">
          <SearchBox />
        </div>
      </PageHeader>
      <div className="px-shell py-8">
        {!q ? (
          <Empty title="キーワードを入力してください">発行体名・証券コード・アクティビスト名・要求（例：自社株買い）で探せます。</Empty>
        ) : hits.length === 0 ? (
          <Empty title={`「${q}」に一致する結果はありません`}>表記ゆれ（例：サッポロ／サッポロHD、Oasis／オアシス）や証券コードでお試しください。</Empty>
        ) : (
          <div className="grid gap-10 lg:grid-cols-2">
            {kinds.map((k) => (
              <section key={k}>
                <h2 className="px-h3 mb-2">
                  {KIND_META[k].label} <span className="px-num text-sm font-normal text-px-ink3">{hits.filter((h) => h.kind === k).length}</span>
                </h2>
                <ul className="divide-y divide-px-line2 border-y border-px-line2">
                  {hits
                    .filter((h) => h.kind === k)
                    .map((h) => (
                      <li key={h.id}>
                        <Link to={h.href} className="block py-2.5 hover:bg-px-ground">
                          <span className="block text-sm font-medium text-px-ink">{h.title}</span>
                          <span className="block text-xs text-px-ink3">{h.subtitle}</span>
                        </Link>
                      </li>
                    ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
