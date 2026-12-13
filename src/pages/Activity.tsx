import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { X, SlidersHorizontal } from 'lucide-react';
import { getActivityFeed, lookup, queryActivists, queryFeed, type FeedQuery } from '../api';
import { useAsync } from '../hooks/useAsync';
import EventList from '../components/px/EventList';
import { CatMark, DataNote, Empty, FilterField, PageHeader, useFilters } from '../components/px/ui';
import { DEMAND_CATEGORIES, EVENT_CATEGORY_META, EVENT_CATEGORY_ORDER } from '../domain/taxonomy';
import type { ActivityEvent, DemandCategoryId, EventCategory } from '../domain/types';

const KEYS = ['cat', 'q', 'activist', 'holdingRange', 'demand', 'demandTag', 'method', 'proposalType', 'year'] as const;

const TITLES: Record<string, { title: string; lede: string }> = {
  '': { title: 'ニュース', lede: '売買・要求・対応・結果のすべてのニュースを日付順に表示します。' },
  holding: { title: '売買', lede: '大量保有報告書・変更報告書に関するニュースです。' },
  demand: { title: '要求', lede: '公開書簡・株主提案・TOB提案など、要求や働きかけに関するニュースです。' },
  response: { title: '対応', lede: '発行体の方針公表・受入・防衛策など、発行体側の対応です。' },
  result: { title: '結果', lede: '株主総会決議・TOB成否など、第三者や手続きによって決まった帰結です。' },
};

const PAGE = 60;
const HOLDING_RANGES = ['5未満', '5-10', '10-20', '20-33.4', '33.4超'];
const DEMAND_METHODS = ['公開書簡', '株主提案', 'プロキシーファイト', '臨時総会招集請求', 'TOB・買収提案', 'その他'];
const PROPOSAL_TYPES = ['可決', '否決', '取下げ'];

const FILTER_LABELS: Record<string, string> = {
  q: 'キーワード',
  activist: 'アクティビスト',
  holdingRange: '保有比率',
  demand: '要求類型',
  demandTag: '要求小分類',
  method: '要求手法',
  proposalType: '議案の種類',
  year: '年',
};

const FILTER_KEY_ORDER: string[] = ['q', 'activist', 'holdingRange', 'demand', 'demandTag', 'method', 'proposalType', 'year'];

export default function Activity() {
  const f = useFilters(KEYS);
  const v = f.values;
  const [limit, setLimit] = useState(PAGE);
  const [mobileOpen, setMobileOpen] = useState(false);

  const query: FeedQuery = {
    category: (v.cat || undefined) as EventCategory | undefined,
    q: v.q || undefined,
    activist: v.activist || undefined,
    holdingRange: v.holdingRange || undefined,
    demand: (v.demand || undefined) as DemandCategoryId | undefined,
    demandTag: v.demandTag || undefined,
    method: v.method || undefined,
    proposalType: v.proposalType || undefined,
    year: v.year ? Number(v.year) : undefined,
  };
  const { data: rows = [] } = useAsync(() => getActivityFeed(query), [JSON.stringify(query)]);

  const activists = useMemo(() => queryActivists({ scope: 'all', sort: 'name' }).filter((a) => a.campaignCount > 0), []);
  const years = useMemo(() => {
    const ys = new Set<number>();
    queryFeed({}).forEach((e) => e.date.sortKey && ys.add(Number(e.date.sortKey.slice(0, 4))));
    return [...ys].sort((a, b) => b - a);
  }, []);

  const demandTags = useMemo(() => {
    if (!v.demand) return [];
    const cat = DEMAND_CATEGORIES.find((d) => d.id === v.demand);
    if (!cat) return [];
    return cat.codes
      .map((code) => lookup.tagByCode?.(code))
      .filter((t): t is NonNullable<ReturnType<typeof lookup.tagByCode>> => !!t);
  }, [v.demand]);

  const t = TITLES[v.cat] ?? TITLES[''];
  const catHref = (c: string) => {
    const p = new URLSearchParams(Object.entries(v).filter(([, x]) => x) as [string, string][]);
    if (c) p.set('cat', c);
    else p.delete('cat');
    return `/news?${p.toString()}`;
  };
  const counts = (c?: EventCategory) => queryFeed({ ...query, category: c }).length;

  const groups = groupByMonth(rows.slice(0, limit));
  const activeFilterKeys = FILTER_KEY_ORDER.filter((k) => v[k as keyof typeof v]);

  const filterControls = (
    <>
      <FilterField label="キーワード">
        <input className="px-input" value={v.q} onChange={(e) => f.set('q', e.target.value)} placeholder="発行体名・要約の語句" />
      </FilterField>
      <FilterField label="アクティビスト">
        <select className="px-select" value={v.activist} onChange={(e) => f.set('activist', e.target.value)}>
          <option value="">すべて</option>
          {activists.map((a) => (
            <option key={a.group.id} value={a.group.id}>{a.group.shortName}</option>
          ))}
        </select>
      </FilterField>
      <FilterField label="保有比率">
        <select className="px-select" value={v.holdingRange} onChange={(e) => f.set('holdingRange', e.target.value)}>
          <option value="">すべて</option>
          {HOLDING_RANGES.map((r) => <option key={r} value={r}>{r}%</option>)}
        </select>
      </FilterField>
      <FilterField label="要求類型">
        <select className="px-select" value={v.demand} onChange={(e) => { f.set('demand', e.target.value); f.set('demandTag', ''); }}>
          <option value="">すべて</option>
          {DEMAND_CATEGORIES.filter((d) => !d.isTactic).map((d) => (
            <option key={d.id} value={d.id}>{d.label}</option>
          ))}
        </select>
      </FilterField>
      {v.demand && demandTags.length > 0 && (
        <FilterField label="要求小分類">
          <select className="px-select" value={v.demandTag} onChange={(e) => f.set('demandTag', e.target.value)}>
            <option value="">すべて</option>
            {demandTags.map((tag) => (
              <option key={tag.code} value={tag.code}>{tag.label}</option>
            ))}
          </select>
        </FilterField>
      )}
      <FilterField label="要求手法">
        <select className="px-select" value={v.method} onChange={(e) => f.set('method', e.target.value)}>
          <option value="">すべて</option>
          {DEMAND_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
      </FilterField>
      <FilterField label="議案の種類">
        <select className="px-select" value={v.proposalType} onChange={(e) => f.set('proposalType', e.target.value)}>
          <option value="">すべて</option>
          {PROPOSAL_TYPES.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
      </FilterField>
      <FilterField label="年">
        <select className="px-select" value={v.year} onChange={(e) => f.set('year', e.target.value)}>
          <option value="">すべての年</option>
          {years.map((y) => (
            <option key={y} value={y}>{y}年</option>
          ))}
        </select>
      </FilterField>
    </>
  );

  return (
    <div>
      <PageHeader crumbs={[{ label: 'ホーム', to: '/' }, { label: 'ニュース' }]} title={t.title} lede={t.lede}>
        <div className="mt-5 flex flex-wrap gap-1.5" role="tablist">
          <Link to={catHref('')} role="tab" aria-selected={!v.cat} className={`h-9 rounded-md border px-3 text-sm leading-9 ${!v.cat ? 'border-px-ink bg-px-ink text-white' : 'border-px-line text-px-ink2 hover:border-px-ink3'}`}>
            すべて <span className="px-num opacity-70">{counts()}</span>
          </Link>
          {EVENT_CATEGORY_ORDER.map((c) => (
            <Link
              key={c}
              to={catHref(c)}
              role="tab"
              aria-selected={v.cat === c}
              className={`inline-flex h-9 items-center gap-1.5 rounded-md border px-2.5 text-sm ${v.cat === c ? 'border-px-ink bg-px-ground text-px-ink' : 'border-px-line text-px-ink2 hover:border-px-ink3'}`}
            >
              <CatMark cat={c} size="sm" />
              {TITLES[c].title}
              <span className="px-num text-px-ink3">{counts(c)}</span>
            </Link>
          ))}
        </div>
      </PageHeader>

      {/* PC filters: inline, not sticky */}
      <div className="hidden px-shell py-4 md:block">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 xl:grid-cols-5">
          {filterControls}
        </div>
      </div>

      {/* Mobile: filter button + bottom sheet */}
      <div className="px-shell py-3 md:hidden">
        <button
          onClick={() => setMobileOpen(true)}
          className="inline-flex h-9 items-center gap-2 rounded-md border border-px-line bg-white px-3 text-sm text-px-ink2"
        >
          <SlidersHorizontal size={15} />
          絞り込み{activeFilterKeys.length > 0 && `（${activeFilterKeys.length}）`}
        </button>
        {activeFilterKeys.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {activeFilterKeys.map((k) => (
              <span key={k} className="inline-flex items-center gap-1 rounded-full bg-px-fill px-2.5 py-1 text-xs text-px-ink2">
                {FILTER_LABELS[k] ?? k}: {formatFilterValue(k, v[k as keyof typeof v], activists, demandTags)}
                <button onClick={() => f.set(k as typeof KEYS[number], '')} className="text-px-ink3 hover:text-px-ink" aria-label="削除">
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Mobile bottom sheet */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/30" onClick={() => setMobileOpen(false)} />
          <div className="absolute bottom-0 left-0 right-0 max-h-[80vh] overflow-y-auto rounded-t-lg bg-white p-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-medium text-px-ink">絞り込み</p>
              <button onClick={() => setMobileOpen(false)} aria-label="閉じる" className="text-px-ink3 hover:text-px-ink">
                <X size={20} />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {filterControls}
            </div>
            {/* Active filter chips */}
            {activeFilterKeys.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {activeFilterKeys.map((k) => (
                  <span key={k} className="inline-flex items-center gap-1 rounded-full bg-px-fill px-2.5 py-1 text-xs text-px-ink2">
                    {FILTER_LABELS[k] ?? k}: {formatFilterValue(k, v[k as keyof typeof v], activists, demandTags)}
                    <button onClick={() => f.set(k as typeof KEYS[number], '')} className="text-px-ink3 hover:text-px-ink" aria-label="削除">
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
            )}
            <div className="mt-4 flex items-center gap-3">
              <button
                onClick={() => setMobileOpen(false)}
                className="flex-1 rounded-lg bg-px-brand px-4 py-2.5 text-sm font-medium text-white"
              >
                この条件で表示
              </button>
              <button
                onClick={f.clear}
                className="rounded-lg border border-px-line bg-white px-4 py-2.5 text-sm text-px-ink2"
              >
                すべて外す
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="px-shell py-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <p className="text-sm text-px-ink2">
            <span className="px-num font-medium text-px-ink">{rows.length}</span>件
            {activeFilterKeys.length > 0 && (
              <button onClick={f.clear} className="ml-3 text-px-brand hover:underline">
                条件をすべて外す
              </button>
            )}
          </p>
        </div>
        {/* PC: filter chips */}
        {activeFilterKeys.length > 0 && (
          <div className="mb-4 hidden flex-wrap gap-1.5 md:flex">
            {activeFilterKeys.map((k) => (
              <span key={k} className="inline-flex items-center gap-1 rounded-full bg-px-fill px-2.5 py-1 text-xs text-px-ink2">
                {FILTER_LABELS[k] ?? k}: {formatFilterValue(k, v[k as keyof typeof v], activists, demandTags)}
                <button onClick={() => f.set(k as typeof KEYS[number], '')} className="text-px-ink3 hover:text-px-ink" aria-label="削除">
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
        )}
        {rows.length === 0 ? (
          <Empty title="条件に合うニュースはありません" />
        ) : (
          <div className="space-y-6">
            {groups.map(([label, evs]) => (
              <section key={label}>
                <h2 className="py-1 font-display text-sm font-bold text-px-ink2">{label}</h2>
                <div className="border-t border-px-line">
                  <EventList events={evs} anchors={false} />
                </div>
              </section>
            ))}
          </div>
        )}
        {rows.length > limit && (
          <div className="mt-6 text-center">
            <button onClick={() => setLimit((l) => l + PAGE)} className="px-btn">
              さらに{Math.min(PAGE, rows.length - limit)}件を表示
            </button>
          </div>
        )}
        <div className="mt-8 space-y-1.5">
          <DataNote>
            {Object.values(EVENT_CATEGORY_META).slice(0, 4).map((m) => `${m.label}：${m.description}`).join('。')}。
          </DataNote>
        </div>
      </div>
    </div>
  );
}

function formatFilterValue(
  key: string,
  value: string,
  activists: ReturnType<typeof queryActivists>,
  demandTags: { code: string; label: string }[],
): string {
  if (key === 'activist') return activists.find((a) => a.group.id === value)?.group.shortName ?? value;
  if (key === 'demand') return DEMAND_CATEGORIES.find((d) => d.id === value)?.label ?? value;
  if (key === 'demandTag') return demandTags.find((t) => t.code === value)?.label ?? value;
  if (key === 'year') return `${value}年`;
  return value;
}

function groupByMonth(evs: ActivityEvent[]): [string, ActivityEvent[]][] {
  const out: [string, ActivityEvent[]][] = [];
  for (const e of evs) {
    const k = e.date.sortKey;
    const label = !k ? '日付不明' : e.date.precision === 'year' || e.date.precision === 'range' || e.date.precision === 'unknown' ? `${k.slice(0, 4)}年（月不明）` : `${k.slice(0, 4)}年${Number(k.slice(5, 7))}月`;
    const last = out[out.length - 1];
    if (last && last[0] === label) last[1].push(e);
    else out.push([label, [e]]);
  }
  return out;
}
