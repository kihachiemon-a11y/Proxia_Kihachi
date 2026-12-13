import { Link } from 'react-router-dom';
import { CalendarClock, TrendingUp } from 'lucide-react';
import { legacyCampaigns as campaigns, legacyEvents as events } from '../api';
import { caseEditorial } from '../data/editorial';
import { StatusPill, PageHeader, SectionTitle, Empty, DataNote, DateText } from '../components/px/ui';
import { lookup } from '../api';
import type { FuzzyDate } from '../domain/types';

/* Watchlist page keeps the existing watchlist data (live campaigns, editorial
 * "what's next" forecasts, recent events) but presents it with the v2 tokens and
 * points users to the dedicated /news page for the latest events. */

const liveWatchItems = campaigns.filter((c) => c.outcome === '継続中' || c.outcome === '係争中');

const upcomingWhatsNext = Object.entries(caseEditorial)
  .flatMap(([campaignId, ed]) => (ed.whatsNext ?? []).map((e) => ({ ...e, campaignId })))
  .filter((e) => e.date)
  .sort((a, b) => a.date.localeCompare(b.date))
  .slice(0, 8);

const recentEvents = [...events]
  .filter((e) => e.date)
  .sort((a, b) => b.date.localeCompare(a.date))
  .slice(0, 10);

const toFuzzy = (raw?: string): FuzzyDate | undefined =>
  raw ? { raw, sortKey: raw, precision: 'day', uncertain: false } : undefined;

const probStyle: Record<string, string> = {
  確実: 'text-px-result',
  高: 'text-px-demand',
  中: 'text-px-warn',
  低: 'text-px-ink3',
};

export default function Watch() {
  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'ホーム', to: '/' }, { label: 'ウォッチリスト' }]}
        title="ウォッチリスト・予兆"
        lede={`次に何が起こるか。継続中案件 ${liveWatchItems.length} 件の状況・編集部予測・直近の動き。`}
      >
        <Link
          to="/news"
          className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-px-fill px-3.5 py-2 text-sm font-medium text-px-ink hover:border-px-ink3"
        >
          <CalendarClock size={14} className="text-px-brand" />
          ニュースページで最新の動きを見る
        </Link>
      </PageHeader>

      <div className="px-shell space-y-10 py-6">
        {/* Live Watch — all active campaigns */}
        <section>
          <SectionTitle title="継続中・係争中の全案件" aside={<span className="text-px-ink3">{liveWatchItems.length}件</span>} />
          {liveWatchItems.length === 0 ? (
            <Empty title="継続中の案件はありません" />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {liveWatchItems.map((c) => {
                const co = lookup.company(c.ticker);
                const group = lookup.group(lookup.campaign(c.campaignId)?.groupId ?? '');
                return (
                  <Link
                    key={c.campaignId}
                    to={`/companies/${c.ticker}`}
                    className="block rounded-md bg-px-fill p-4 transition-colors hover:border-px-ink3"
                  >
                    <div className="mb-2 flex items-start justify-between gap-2">
                      <span className="truncate text-xs font-medium uppercase tracking-wide text-px-ink3">
                        {group?.shortName ?? c.manager}
                      </span>
                      <StatusPill status={c.outcome === '継続中' ? 'ongoing' : 'ongoing'} label={c.outcome} />
                    </div>
                    <p className="text-sm font-medium text-px-ink">{co?.name ?? c.targetCompany}</p>
                    <p className="mt-0.5 text-xs text-px-ink3 px-num">
                      {c.ticker}
                      {c.marketSegment ? ` · ${c.marketSegment}` : ''}
                    </p>
                    {c.latestDate && (
                      <p className="mt-2 text-xs text-px-ink3">
                        最終：<DateText date={toFuzzy(c.latestDate)} />
                      </p>
                    )}
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Editorial What's Next */}
          <section>
            <SectionTitle title="編集部予測：次の一手" aside={<TrendingUp size={15} className="text-px-brand" />} />
            {upcomingWhatsNext.length === 0 ? (
              <Empty title="予測データはありません">Tier S 案件の解説に掲載されています。</Empty>
            ) : (
              <ul className="space-y-2">
                {upcomingWhatsNext.map((e, i) => {
                  const campaign = campaigns.find((c) => c.campaignId === e.campaignId);
                  const group = campaign ? lookup.group(lookup.campaign(campaign.campaignId)?.groupId ?? '') : undefined;
                  return (
                    <li key={i}>
                      <Link
                        to={`/companies/${campaign?.ticker ?? ''}`}
                        className="flex items-start gap-4 rounded-md bg-px-fill p-4 transition-colors hover:border-px-ink3"
                      >
                        <div className="w-16 shrink-0">
                          <DateText date={toFuzzy(e.date)} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-medium uppercase tracking-wide text-px-ink3">
                            {group?.shortName ?? e.campaignId}
                          </p>
                          <p className="text-sm text-px-ink">{e.label}</p>
                          {campaign && <p className="mt-0.5 text-xs text-px-ink3">{campaign.targetCompany}</p>}
                        </div>
                        <span className={`shrink-0 text-xs font-medium ${probStyle[e.probability] ?? 'text-px-ink3'}`}>
                          {e.probability}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Recent Events */}
          <section>
            <SectionTitle title="直近の動き" aside={<Link to="/news" className="text-px-brand hover:underline">すべて見る</Link>} />
            <div className="overflow-hidden rounded-md border border-px-line">
              <ul className="divide-y divide-px-line">
                {recentEvents.map((ev, i) => (
                  <li key={ev.eventId ?? i}>
                    <Link
                      to={`/companies/${ev.ticker ?? ''}`}
                      className="flex items-start gap-3 px-4 py-3 transition-colors hover:bg-px-ground/60"
                    >
                      <span className="w-20 shrink-0 pt-0.5 text-xs text-px-ink3 px-num">{ev.date}</span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs uppercase text-px-ink3">{ev.manager}</p>
                        <p className="truncate text-sm text-px-ink">{ev.targetCompany}</p>
                        {ev.summary && <p className="mt-0.5 truncate text-xs text-px-ink3">{ev.summary}</p>}
                      </div>
                      {ev.eventType && (
                        <span className="shrink-0 rounded bg-px-ground px-1.5 py-0.5 text-xs text-px-ink3">{ev.eventType}</span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>

        {/* Filings tracker */}
        <section>
          <SectionTitle title="大量保有報告トラッカー" />
          <div className="rounded-md bg-px-fill p-6 text-center">
            <p className="text-sm text-px-ink2">—</p>
          </div>
          <div className="mt-4">
            <DataNote>
              継続中案件の状況はデータの「結末」欄を整理したものです。より詳細なニュース履歴はニュースページで確認できます。
            </DataNote>
          </div>
        </section>
      </div>
    </div>
  );
}
