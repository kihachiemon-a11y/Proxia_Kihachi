import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { getLibraryDocs, lookup, queryActivists, queryCompanies, type LibraryDoc } from '../api';
import { useAsync } from '../hooks/useAsync';
import {
  CompanyLink,
  DataNote,
  Empty,
  FilterField,
  PageHeader,
  SourceLink,
  useFilters,
} from '../components/px/ui';

const FILTER_KEYS = ['q', 'type', 'lang', 'activist', 'ticker', 'page'] as const;

type LibKind = 'site' | 'deck' | 'letter';
const KIND_KEYS: LibKind[] = ['site', 'deck', 'letter'];
const KIND_LABEL: Record<LibKind, string> = { site: 'サイト', deck: '資料', letter: '書簡' };

const PER_PAGE = 24;

export default function Library() {
  const f = useFilters(FILTER_KEYS);
  const v = f.values;
  const { data: allDocs = [] } = useAsync(() => Promise.resolve(getLibraryDocs()), []);

  const activists = useMemo(() => queryActivists({ scope: 'all', sort: 'name' }).filter((a) => a.campaignCount > 0), []);
  const companies = useMemo(() => queryCompanies({ sort: 'name' }).filter((c) => c.campaignIds.length > 0), []);

  const filtered = useMemo(() => {
    const q = v.q.trim().toLowerCase();
    return allDocs.filter((d) => {
      if (v.type && d.doc.kind !== v.type) return false;
      if (v.lang && d.doc.lang !== v.lang) return false;
      if (v.activist && d.groupId !== v.activist) return false;
      if (v.ticker && d.ticker !== v.ticker) return false;
      if (q) {
        const hay = `${d.doc.label} ${d.companyName} ${d.ticker} ${lookup.company(d.ticker)?.name ?? ''} ${lookup.group(d.groupId)?.shortName ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allDocs, v.q, v.type, v.lang, v.activist, v.ticker]);

  const page = Math.max(1, Number(v.page) || 1);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * PER_PAGE;
  const pageDocs = filtered.slice(start, start + PER_PAGE);

  const chip = (key: string, value: string) => {
    const params = new URLSearchParams(
      Object.entries(v).filter(([k, x]) => x && k !== 'page') as [string, string][]
    );
    if (v[key as (typeof FILTER_KEYS)[number]] === value) params.delete(key);
    else params.set(key, value);
    return `/campaign-materials?${params.toString()}`;
  };

  const resetPage = (key: string, value: string) => {
    f.set(key as (typeof FILTER_KEYS)[number], value);
    f.set('page', '');
  };

  const pageHref = (p: number) => {
    const params = new URLSearchParams(
      Object.entries(v).filter(([, x]) => x) as [string, string][]
    );
    if (p > 1) params.set('page', String(p));
    else params.delete('page');
    return `/campaign-materials?${params.toString()}`;
  };

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'ホーム', to: '/' }, { label: '資料' }]}
        title="資料"
        lede={`アクティビストのプレゼンテーション・公開書簡・キャンペーンサイトなど、原典へのリンク集。各資料は対象キャンペーンと発行体に紐づいています。全${allDocs.length}件。`}
      >
        <div className="mt-5 flex flex-wrap items-center gap-1.5">
          <Link
            to={chip('type', '')}
            className={`h-8 rounded-md border px-3 text-[13px] leading-8 ${!v.type ? 'border-px-ink bg-px-ink text-white' : 'border-px-line text-px-ink2 hover:border-px-ink3'}`}
          >
            すべて
          </Link>
          {KIND_KEYS.map((k) => (
            <Link
              key={k}
              to={chip('type', k)}
              className={`h-8 rounded-md border px-3 text-[13px] leading-8 ${v.type === k ? 'border-px-ink bg-px-ground text-px-ink' : 'border-px-line text-px-ink2 hover:border-px-ink3'}`}
            >
              {KIND_LABEL[k]}
            </Link>
          ))}
          <span className="mx-1 h-5 w-px bg-px-line" />
          {(['', 'JP', 'EN'] as const).map((l) => (
            <Link
              key={l || 'all'}
              to={chip('lang', l)}
              className={`h-8 rounded-md border px-3 text-[13px] leading-8 ${v.lang === l ? 'border-px-ink bg-px-ground text-px-ink' : 'border-px-line text-px-ink2 hover:border-px-ink3'}`}
            >
              {l === '' ? '全言語' : l === 'JP' ? '日本語' : 'English'}
            </Link>
          ))}
        </div>
      </PageHeader>

      <div className="sticky top-14 z-30 border-b border-px-line bg-white/95 backdrop-blur">
        <div className="px-shell grid grid-cols-2 gap-3 py-3 md:grid-cols-3 lg:grid-cols-5">
          <FilterField label="キーワード">
            <input
              className="px-input"
              value={v.q}
              onChange={(e) => resetPage('q', e.target.value)}
              placeholder="発行体・ティッカー・資料名"
            />
          </FilterField>
          <FilterField label="種類">
            <select className="px-select" value={v.type} onChange={(e) => resetPage('type', e.target.value)}>
              <option value="">すべて</option>
              {KIND_KEYS.map((k) => (
                <option key={k} value={k}>
                  {KIND_LABEL[k]}
                </option>
              ))}
            </select>
          </FilterField>
          <FilterField label="言語">
            <select className="px-select" value={v.lang} onChange={(e) => resetPage('lang', e.target.value)}>
              <option value="">全言語</option>
              <option value="JP">日本語</option>
              <option value="EN">English</option>
            </select>
          </FilterField>
          <FilterField label="アクティビスト">
            <select className="px-select" value={v.activist} onChange={(e) => resetPage('activist', e.target.value)}>
              <option value="">すべて</option>
              {activists.map((a) => (
                <option key={a.group.id} value={a.group.id}>{a.group.shortName}</option>
              ))}
            </select>
          </FilterField>
          <FilterField label="発行体">
            <select className="px-select" value={v.ticker} onChange={(e) => resetPage('ticker', e.target.value)}>
              <option value="">すべて</option>
              {companies.map((c) => (
                <option key={c.ticker} value={c.ticker}>{c.name}</option>
              ))}
            </select>
          </FilterField>
        </div>
      </div>

      <div className="px-shell py-5">
        <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-px-ink2">
            <span className="px-num font-medium text-px-ink">{filtered.length}</span>件
          </span>
          {f.active > 0 && (
            <button onClick={f.clear} className="text-px-brand hover:underline">
              条件をすべて外す
            </button>
          )}
        </div>

        {filtered.length === 0 ? (
          <Empty title="条件に合う資料はありません">種類や言語の条件を外してお試しください。</Empty>
        ) : (
          <div className="border-t border-px-line">
            <ul className="divide-y divide-px-line">
              {pageDocs.map((d: LibraryDoc) => {
                const campaign = lookup.campaign(d.campaignId);
                const groupId = campaign?.groupId;
                return (
                  <li key={d.key} className="py-3">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-4">
                      <div className="min-w-0 flex-1">
                        <SourceLink doc={d.doc} />
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-px-ink3">
                          <span>
                            キャンペーン：
                            <Link to={`/companies/${d.ticker}`} className="text-px-ink2 hover:text-px-brand">
                              {d.companyName}
                              {groupId && <> × {lookup.group(groupId)?.shortName ?? 'アクティビスト未設定'}</>}
                            </Link>
                          </span>
                          <span aria-hidden className="text-px-line">
                            |
                          </span>
                          <span>
                            発行体：
                            {d.ticker ? <CompanyLink ticker={d.ticker} name={d.companyName} /> : <span className="text-px-ink3">—</span>}
                          </span>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {totalPages > 1 && (
          <nav aria-label="ページ" className="mt-6 flex items-center justify-center gap-1.5">
            {safePage > 1 && (
              <Link to={pageHref(safePage - 1)} className="px-btn">
                前へ
              </Link>
            )}
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter((p) => p === 1 || p === totalPages || Math.abs(p - safePage) <= 2)
              .map((p, i, arr) => (
                <span key={p} className="flex items-center gap-1.5">
                  {i > 0 && arr[i - 1] !== p - 1 && <span className="text-px-ink3">…</span>}
                  <Link
                    to={pageHref(p)}
                    className={`h-9 min-w-9 rounded-md px-3 text-sm leading-9 ${p === safePage ? 'bg-px-brand text-white' : 'border border-px-line text-px-ink2 hover:border-px-ink3'}`}
                  >
                    {p}
                  </Link>
                </span>
              ))}
            {safePage < totalPages && (
              <Link to={pageHref(safePage + 1)} className="px-btn">
                次へ
              </Link>
            )}
          </nav>
        )}

        <div className="mt-6 space-y-1.5">
          <DataNote>
            本ライブラリはアクティビスト公式サイト・適時開示・ビジネスワイヤ等の正規公開URLへのリンク集です。Proxiaはファイルをホストしません。リンク先が更新された場合はお問い合わせください。
          </DataNote>
        </div>
      </div>
    </div>
  );
}
