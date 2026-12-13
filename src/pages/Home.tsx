import { Link } from 'react-router-dom';
import { useMemo, useState } from 'react';
import { ExternalLink, ArrowRight } from 'lucide-react';
import { SearchBox } from '../components/layout/SearchDialog';
import EventList from '../components/px/EventList';
import StructureLanes from '../components/px/StructureLanes';
import { Bar, SectionTitle, ActorLink, CompanyLink, useFilters } from '../components/px/ui';
import { getAllEvents, queryActivists, queryCompanies, queryCases, queryFeed, lookup } from '../api';
import { DEMAND_CATEGORIES, EVENT_CATEGORY_META, EVENT_CATEGORY_ORDER } from '../domain/taxonomy';
import type { EventCategory, ActivityEvent } from '../domain/types';

const QUICK = [
  { label: 'サッポロHD', to: '/companies/2501' },
  { label: 'フジテック', to: '/companies/6406' },
  { label: '3D', to: '/activists/A004' },
  { label: 'オアシス', to: '/activists/A005' },
  { label: '自社株買い要求', to: '/companies?tag=BUYBACK' },
  { label: 'MBO・非公開化', to: '/companies?demand=control' },
];

export default function Home() {
  const meta = lookup.meta();
  const events = getAllEvents();
  const asOfKey = meta.asOf.replace(/\./g, '-');
  const recentLanes = useMemo(() => {
    const asOfYear = Number(asOfKey.slice(0, 4));
    const asOfMonth = Number(asOfKey.slice(5, 7)) || 12;
    const cutoffYear = asOfMonth >= 12 ? asOfYear - 2 : asOfYear - 3;
    const key = `${cutoffYear}-12-31`;
    return events.filter((e) => e.date.sortKey >= key && e.date.sortKey <= asOfKey + '-31');
  }, [events, asOfKey]);
  const activists = queryActivists({ sort: 'ongoing' }).slice(0, 6);
  const maxOngoing = Math.max(...activists.map((a) => a.ongoingCount), 1);
  const contested = queryCompanies({ sort: 'activists' }).filter((c) => c.groupIds.length >= 2).slice(0, 6);

  return (
    <div>
      {/* ===== Hero ===== */}
      <section
        className="text-white"
        style={{ background: 'linear-gradient(311deg, #0B4F6C 0%, #003B54 50%, #00202E 100%)' }}
      >
        <div className="px-shell py-10 lg:py-14">
          <p className="text-[13px] text-white/70">アクティビスト・データベース</p>
          <h1 className="mt-4 font-display text-[28px] font-bold leading-[1.25] tracking-[-0.01em] sm:text-[44px]">
            アクティビストの動きを、
            <br />
            銘柄ごとに、ひと目で。
          </h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-white/80">
            大量保有から株主提案、発行体の対応、総会の結果まで。日本のアクティビズムを1つのデータベースに。
          </p>

          <div className="mt-6 max-w-xl">
            <SearchBox size="lg" />
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs text-white/60">よく見られている</span>
            {QUICK.map((q) => (
              <Link
                key={q.to}
                to={q.to}
                className="whitespace-nowrap rounded-full border border-white/30 px-3 py-1 text-[13px] text-white/90 hover:border-white/60 hover:bg-white/10"
              >
                {q.label}
              </Link>
            ))}
          </div>

          <div className="mt-8 overflow-x-auto">
            <StructureLanes
              events={recentLanes}
              variant="dark"
              asOf={asOfKey + '-31'}
              hrefFor={(e) => `/companies/${e.ticker ?? ''}#ev-${e.id}`}
              onLaneClick={(c) => { window.location.href = `/news?cat=${c}`; }}
            />
          </div>

          <p className="mt-6 text-right text-[11px] text-white/50">
            最終更新 {meta.asOf}
          </p>
        </div>
      </section>

      {/* ===== Latest news + rails ===== */}
      <section className="px-shell grid gap-8 py-[72px] lg:grid-cols-[minmax(0,1fr)_320px]">
        <div>
          <NewsBlock events={events} asOfKey={asOfKey} />
        </div>
        <div className="space-y-8">
          <div>
            <SectionTitle title="進行中のキャンペーンが多い" titleClassName="text-[16px]" />
            <p className="mb-3 text-xs text-px-ink3">アクティビスト</p>
            <ul className="space-y-2.5">
              {activists.map((a) => (
                <li key={a.group.id} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1">
                  <ActorLink id={a.group.id} className="text-sm" />
                  <span className="px-num text-sm text-px-ink2">{a.ongoingCount}件</span>
                  <span className="col-span-2">
                    <Bar value={a.ongoingCount} max={maxOngoing} />
                  </span>
                </li>
              ))}
            </ul>
            <Link to="/activists?sort=ongoing" className="mt-3 inline-block text-sm px-link">
              アクティビスト一覧へ
            </Link>
          </div>
          <div>
            <SectionTitle title="複数のアクティビストが関与する発行体" titleClassName="text-[16px]" />
            <ul className="divide-y divide-px-line2 border-y border-px-line2">
              {contested.map((c) => (
                <li key={c.ticker} className="flex items-center justify-between gap-3 py-2">
                  <span className="min-w-0">
                    <CompanyLink ticker={c.ticker} className="text-sm" />
                    <span className="block truncate text-xs text-px-ink3">
                      {c.groupIds.map((g) => lookup.group(g)?.shortName).filter(Boolean).join('、')}
                    </span>
                  </span>
                  <span className="shrink-0 px-num text-xs text-px-ink3">{c.groupIds.length}アクティビスト</span>
                </li>
              ))}
            </ul>
            <Link to="/companies?sort=activists" className="mt-3 inline-block text-sm px-link">
              発行体一覧へ
            </Link>
          </div>
        </div>
      </section>

      {/* ===== Demand categories ===== */}
      <section className="border-y border-px-line bg-px-ground">
        <div className="px-shell py-10">
          <SectionTitle title="要求類型から探す" />
          <DemandGrid />
        </div>
      </section>

      {/* ===== Registration + Ishare media (side by side) ===== */}
      <section className="px-shell py-[72px]">
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Registration */}
          <div
            className="flex flex-col justify-center rounded-lg p-6 text-white"
            style={{ background: 'linear-gradient(311deg, #0B4F6C 0%, #003B54 50%, #00202E 100%)' }}
          >
            <h2 className="font-display text-lg font-bold sm:text-xl">新着ニュースをメールで受け取る</h2>
            <p className="mt-2 text-sm leading-relaxed text-white/80">
              Ishareに無料登録すると、注目する発行体やアクティビストの新しい動きをお知らせします。
            </p>
            <div className="mt-4 flex items-center gap-4">
              <a
                href="https://ishare-emh.com/register"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-bold text-white"
                style={{ background: 'linear-gradient(282.87deg, #28847F, #00504D)' }}
              >
                無料登録 <ArrowRight size={16} />
              </a>
              <a
                href="https://ishare-emh.com/login"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-white/80 underline hover:text-white"
              >
                ログイン
              </a>
            </div>
          </div>
          {/* Ishare media */}
          <div className="flex flex-col justify-center rounded-lg bg-px-fill p-6">
            <h2 className="font-display text-lg font-bold text-px-ink sm:text-xl">解説記事を読む</h2>
            <p className="mt-2 text-sm leading-relaxed text-px-ink2">
              アクティビズムの解説はIshareメディアで公開しています。
            </p>
            <div className="mt-4">
              <a
                href="https://ishare-emh.com/media"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-px-line bg-white px-4 py-3 text-sm font-medium text-px-ink hover:border-px-ink3"
              >
                Ishareメディアへ <ExternalLink size={15} />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

/* ===== News block with category tabs ===== */
function NewsBlock({ events, asOfKey }: { events: ReturnType<typeof getAllEvents>; asOfKey: string }) {
  const { values, set } = useFilters(['cat'] as const);
  const [tab, setTab] = useState<EventCategory | ''>(values.cat as EventCategory | '' || '');

  const rows = useMemo(() => {
    const filtered = (es: ActivityEvent[]) =>
      es
        .filter((e) => e.date.precision !== 'range' && !e.date.uncertain && e.date.sortKey <= asOfKey + '-31')
        .slice(0, 6);
    if (!tab) return filtered(events);
    return filtered(queryFeed({ category: tab }));
  }, [events, tab, asOfKey]);

  const tabs: { v: EventCategory | ''; label: string }[] = [
    { v: '', label: 'すべて' },
    ...EVENT_CATEGORY_ORDER.map((c) => ({ v: c, label: EVENT_CATEGORY_META[c].label })),
  ];

  const onTab = (v: EventCategory | '') => {
    setTab(v);
    set('cat', v || '');
  };

  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <SectionTitle title="最新ニュース" />
        <Link to="/news" className="px-link text-sm">ニュース一覧へ</Link>
      </div>
      <div className="mb-3 flex gap-1">
        {tabs.map((t) => (
          <button
            key={t.v}
            onClick={() => onTab(t.v)}
            className={`h-8 rounded-md border px-3 text-[13px] ${tab === t.v ? 'border-px-ink bg-px-ink text-white' : 'border-px-line text-px-ink2'}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="border-t border-px-line">
        <EventList events={rows} anchors={false} />
      </div>
    </div>
  );
}

/* ===== Demand category grid with sub-category chips ===== */
const DEMAND_CATS_HOME = DEMAND_CATEGORIES.filter((d) => !d.isTactic && d.id !== 'other');

function DemandGrid() {
  const tagMap = useMemo(() => {
    const m = new Map<string, { code: string; label: string; count: number }>();
    for (const c of DEMAND_CATS_HOME) {
      for (const code of c.codes) {
        const tag = lookup.tagByCode?.(code);
        if (tag) m.set(code, { code, label: tag.label, count: 0 });
      }
    }
    for (const camp of queryCases()) {
      for (const dt of camp.demandTags) {
        const entry = m.get(dt.code);
        if (entry) entry.count++;
      }
    }
    return m;
  }, []);

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {DEMAND_CATS_HOME.map((d) => {
        const count = queryCases({ demand: d.id }).length;
        const subs = d.codes
          .map((code) => tagMap.get(code))
          .filter((s): s is { code: string; label: string; count: number } => !!s && s.count > 0);
        return (
          <div key={d.id} className="rounded-lg bg-px-fill p-5">
            <Link to={`/companies?demand=${d.id}`} className="group flex items-baseline justify-between gap-2">
              <span className="font-display text-base font-bold text-px-ink group-hover:text-px-brand">{d.label}</span>
              <span className="px-num text-sm text-px-ink2">{count}件</span>
            </Link>
            {subs.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {subs.map((s) => (
                  <Link
                    key={s.code}
                    to={`/companies?tag=${s.code}`}
                    className="rounded-full bg-px-ground px-2.5 py-1 text-[12px] text-px-ink2 hover:bg-px-brand-wash hover:text-px-brand"
                  >
                    {s.label} <span className="px-num text-px-ink3">{s.count}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
