/**
 * Proxia data access layer.
 *
 * Every page reads data ONLY through these functions. They are async on purpose:
 * today they resolve from the local ADB JSON (src/domain/build.ts); later they can call
 * a backend (EDINET / Ishare / Supabase) with the same signatures, so UI code does not change.
 */
import { source } from './source';
import { DEMAND_CATEGORIES, DEMAND_CATEGORY_BY_ID, ACTOR_CLASS_META, LEGACY_ACTIVIST_IDS, LEGACY_CASE_SLUGS } from '../domain/taxonomy';
import { DEMAND_TAGS } from '../domain/build';
import { compareDesc, yearOf } from '../domain/dates';
import type { FuzzyDate } from '../domain/types';
const lk = (d: FuzzyDate | undefined) => d?.sortKey ?? '';
import type {
  ActivistDetail,
  ActivityEvent,
  ActorGroup,
  AdvisorRecRow,
  Campaign,
  CampaignStatus,
  CaseDetail,
  Company,
  CompanyDetail,
  DatasetMeta,
  DemandCategoryId,
  DemandLink,
  EventCategory,
  HoldingFiling,
  ProxyAdvisorDetailBundle,
  ProxyAdvisorStats,
  Proposal,
  Analytics,
  AnalyticsActivistRow,
  AnalyticsYearRow,
  AnalyticsDemandRow,
  AnalyticsHoldingBand,
  AnalyticsTimeline,
  AnalyticsMonthRow,
  AnalyticsMonthHeatCell,
  AnalyticsAdvisorMatch,
  AnalyticsContestedYear,
  Recommendation,
  RecMatch,
  RelatedCase,
  SearchHit,
  SourceDoc,
} from '../domain/types';

const store = source.store;
const resolve = <T>(v: T): Promise<T> => Promise.resolve(v);

/* ------------------------------------------------------------------------- */
/* Lookups (sync helpers for rendering names inside already-loaded views)     */
/* ------------------------------------------------------------------------- */
/**
 * Sync lookups for rendering names/labels inside already-loaded views.
 * Not for data fetching — use the async query/get functions for that.
 * Future: when EDINET / Ishare backends are wired, lookups will read from the
 * same source-provided store so call sites do not change.
 * @returns an object of helpers keyed by entity type.
 */
export const lookup = {
  group: (id: string) => store.groupById.get(id),
  company: (ticker: string) => store.companyByTicker.get(ticker),
  campaign: (id: string) => store.campaignById.get(id),
  entity: (id: string) => store.entities.find((e) => e.id === id),
  proxyAdvisor: (id: string) => store.proxyAdvisors.find((a) => a.id === id),
  tagByCode: (code: string) => DEMAND_TAGS[code],
  filingByEventId: (eventId: string) => store.filingByEventId.get(eventId),
  meta: () => store.meta,
  editorial: (campaignId: string) => store.editorialFor(campaignId),
  resolveActivistId: (idOrLegacy: string) => (store.groupById.has(idOrLegacy) ? idOrLegacy : LEGACY_ACTIVIST_IDS[idOrLegacy.toLowerCase()]),
  resolveCaseId: (idOrLegacy: string) => {
    if (store.campaignById.has(idOrLegacy)) return idOrLegacy;
    if (LEGACY_CASE_SLUGS[idOrLegacy]) return LEGACY_CASE_SLUGS[idOrLegacy];
    const guess = `${idOrLegacy.replace(/-/g, '_')}_001`;
    return store.campaignById.has(guess) ? guess : undefined;
  },
};

/* ------------------------------------------------------------------------- */
/* Companies                                                                  */
/* ------------------------------------------------------------------------- */
export interface CompanyQuery {
  q?: string;
  activist?: string;
  demand?: DemandCategoryId;
  /** Sub-category demand tag code (e.g. BUYBACK). */
  tag?: string;
  status?: 'ongoing' | 'all';
  listing?: 'listed' | 'delisted' | 'all';
  since?: number; // year
  sort?: 'latest' | 'name' | 'activists' | 'holding';
}

/**
 * Filter and sort the company list synchronously.
 * @param query – optional filters (text, activist, demand, status, listing, since-year) and sort key.
 * @returns matching `Company` rows in the requested order.
 * Future: EDINET / 手動 curation will enrich sector & listing fields server-side.
 */
export function queryCompanies(query: CompanyQuery = {}): Company[] {
  const q = query.q?.trim().toLowerCase();
  let rows = store.companies.filter((c) => {
    if (q && !(`${c.name} ${c.ticker}`.toLowerCase().includes(q))) return false;
    if (query.activist && !c.groupIds.includes(query.activist)) return false;
    if (query.demand && !c.demandCategoryIds.includes(query.demand)) return false;
    if (query.tag && !c.demandTagCodes.includes(query.tag)) return false;
    if (query.status === 'ongoing' && c.ongoingCount === 0) return false;
    if (query.listing && query.listing !== 'all' && c.listing !== query.listing) return false;
    if (query.since && (yearOf(c.latestDate) ?? 0) < query.since) return false;
    return true;
  });
  const sort = query.sort ?? 'latest';
  rows = [...rows].sort((a, b) => {
    if (sort === 'name') return a.name.localeCompare(b.name, 'ja');
    if (sort === 'activists') return b.groupIds.length - a.groupIds.length || b.campaignIds.length - a.campaignIds.length;
    if (sort === 'holding') return (b.latestHoldings[0]?.reading.value ?? -1) - (a.latestHoldings[0]?.reading.value ?? -1);
    return lk(b.latestDate) > lk(a.latestDate) ? 1 : lk(b.latestDate) < lk(a.latestDate) ? -1 : 0;
  });
  return rows;
}
/**
 * Async wrapper around {@link queryCompanies}.
 * @param query – same filters/sort as `queryCompanies`.
 * @returns a Promise resolving to the matching `Company[]`.
 * Future: will fetch a company slice from a backend (EDINET / Supabase) with pagination.
 */
export const getCompanies = (query: CompanyQuery = {}) => resolve(queryCompanies(query));

/**
 * Full detail bundle for a single company (by ticker).
 * @param ticker – TSE ticker code, e.g. `"7203"`.
 * @returns `CompanyDetail` with campaigns, events, proposals, recommendations, documents;
 * or `null` when the ticker is unknown.
 * Future: EDINET filings will augment proposals & documents; Ishare for holdings.
 */
export function getCompanyDetail(ticker: string): Promise<CompanyDetail | null> {
  const company = store.companyByTicker.get(ticker);
  if (!company) return resolve(null);
  const campaigns = company.campaignIds.map((id) => store.campaignById.get(id)!).sort((a, b) => {
    if (a.status === 'ongoing' && b.status !== 'ongoing') return -1;
    if (b.status === 'ongoing' && a.status !== 'ongoing') return 1;
    return lk(b.latestDate) > lk(a.latestDate) ? 1 : -1;
  });
  const events = store.events.filter((e) => company.campaignIds.includes(e.campaignId));
  const proposals = store.proposals.filter((p) => p.ticker === ticker);
  return resolve({
    company,
    groups: company.groupIds.map((g) => store.groupById.get(g)).filter((g): g is ActorGroup => Boolean(g)),
    campaigns,
    events,
    proposals,
    recommendations: store.recommendations.filter((r) => proposals.some((p) => p.id === r.proposalId)),
    documents: campaigns.flatMap((c) => c.documents.map((d) => ({ ...d, campaignId: c.id }))),
    holdings: store.holdingsByTicker.get(ticker) ?? [],
  });
}

/* ------------------------------------------------------------------------- */
/* Activists                                                                  */
/* ------------------------------------------------------------------------- */
export interface ActivistRow {
  group: ActorGroup;
  campaignCount: number;
  ongoingCount: number;
  companyCount: number;
  latestDate?: Campaign['latestDate'];
  topCompanies: Company[];
  topDemands: { id: DemandCategoryId; label: string; count: number }[];
}
export interface ActivistQuery {
  q?: string;
  scope?: 'activists' | 'all';
  /** アクティビスト型 / エンゲージメント型 の絞り込み */
  type?: 'activist' | 'engagement';
  demand?: DemandCategoryId;
  sort?: 'cases' | 'ongoing' | 'latest' | 'name';
}

function activistRow(group: ActorGroup): ActivistRow {
  const camps = store.campaigns.filter((c) => c.groupId === group.id);
  const companies = new Map<string, Company>();
  camps.forEach((c) => c.tickers.forEach((t) => { const co = store.companyByTicker.get(t); if (co) companies.set(t, co); }));
  const demandCount = new Map<DemandCategoryId, number>();
  camps.forEach((c) => new Set(c.demandTags.map((t) => t.categoryId)).forEach((id) => demandCount.set(id, (demandCount.get(id) ?? 0) + 1)));
  const latest = camps.reduce<Campaign['latestDate'] | undefined>((acc, c) => (!acc || lk(c.latestDate) > lk(acc) ? c.latestDate : acc), undefined);
  const ordered = [...camps].sort((a, b) => (lk(b.latestDate) > lk(a.latestDate) ? 1 : -1));
  const top: Company[] = [];
  for (const c of ordered) for (const t of c.tickers) { const co = companies.get(t); if (co && !top.includes(co)) top.push(co); }
  return {
    group,
    campaignCount: camps.length,
    ongoingCount: camps.filter((c) => c.status === 'ongoing').length,
    companyCount: companies.size,
    latestDate: latest,
    topCompanies: top.slice(0, 4),
    topDemands: [...demandCount.entries()]
      .filter(([id]) => !DEMAND_CATEGORY_BY_ID[id].isTactic)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([id, count]) => ({ id, label: DEMAND_CATEGORY_BY_ID[id].label, count })),
  };
}

/**
 * Filter and sort activist (actor-group) rows synchronously.
 * @param query – optional text filter, scope (activists/all), demand filter, and sort key.
 * @returns `ActivistRow[]` with per-group counts and top companies/demands.
 * Future: EDINET filer metadata will populate AUM and representative server-side.
 */
export function queryActivists(query: ActivistQuery = {}): ActivistRow[] {
  const q = query.q?.trim().toLowerCase();
  let rows = store.groups
    .filter((g) => (query.scope === 'all' ? true : ACTOR_CLASS_META[g.actorClass].isActivist))
    .filter((g) => !query.type || g.actorClass === query.type)
    .filter((g) => !q || `${g.shortName} ${g.nameEn} ${g.nameJp} ${g.hq}`.toLowerCase().includes(q))
    .map(activistRow)
    .filter((r) => !query.demand || r.topDemands.some((d) => d.id === query.demand) || store.campaigns.some((c) => c.groupId === r.group.id && c.demandTags.some((t) => t.categoryId === query.demand)));
  const sort = query.sort ?? 'cases';
  rows = rows.sort((a, b) => {
    if (sort === 'name') return a.group.shortName.localeCompare(b.group.shortName, 'ja');
    if (sort === 'ongoing') return b.ongoingCount - a.ongoingCount || b.campaignCount - a.campaignCount;
    if (sort === 'latest') return (a.latestDate && b.latestDate ? (lk(b.latestDate) > lk(a.latestDate) ? 1 : -1) : a.latestDate ? -1 : 1);
    return b.campaignCount - a.campaignCount;
  });
  return rows;
}
/**
 * Async wrapper around {@link queryActivists}.
 * @param query – same filters/sort as `queryActivists`.
 * @returns a Promise resolving to `ActivistRow[]`.
 * Future: will fetch activist summaries from a backend with on-demand enrichment.
 */
export const getActivists = (query: ActivistQuery = {}) => resolve(queryActivists(query));

/**
 * Full detail bundle for a single activist group.
 * @param idOrLegacy – the canonical group id or a legacy slug to resolve.
 * @returns `ActivistDetail` with campaigns, companies, events, demand profile, entities;
 * or `null` when the id cannot be resolved.
 * Future: EDINET filer master and Ishare holdings will feed entities & holdings.
 */
export function getActivistDetail(idOrLegacy: string): Promise<ActivistDetail | null> {
  const id = lookup.resolveActivistId(idOrLegacy);
  const group = id ? store.groupById.get(id) : undefined;
  if (!group) return resolve(null);
  const campaigns = store.campaigns
    .filter((c) => c.groupId === group.id)
    .sort((a, b) => (lk(b.latestDate) > lk(a.latestDate) ? 1 : -1));
  const companies: Company[] = [];
  campaigns.forEach((c) => c.tickers.forEach((t) => { const co = store.companyByTicker.get(t); if (co && !companies.includes(co)) companies.push(co); }));
  const counts = new Map<DemandCategoryId, number>();
  campaigns.forEach((c) => new Set(c.demandTags.map((t) => t.categoryId)).forEach((cid) => counts.set(cid, (counts.get(cid) ?? 0) + 1)));
  return resolve({
    group,
    entities: store.entities.filter((e) => e.groupId === group.id),
    campaigns,
    companies,
    events: store.events.filter((e) => e.groupId === group.id),
    demandProfile: DEMAND_CATEGORIES.map((category) => ({ category, count: counts.get(category.id) ?? 0 })).filter((d) => d.count > 0).sort((a, b) => b.count - a.count),
    unmatchedVehicleLabels: [...new Set(campaigns.filter((c) => c.vehicleMatch !== 'matched' && c.vehicleLabel).map((c) => c.vehicleLabel))],
    filerNames: [...new Set(store.holdings.filter((f) => f.groupId === group.id && f.filerName).map((f) => f.filerName!))],
    holdings: store.holdings.filter((f) => f.groupId === group.id).sort((a, b) => lk(b.submitDate) > lk(a.submitDate) ? 1 : -1),
  });
}

/* ------------------------------------------------------------------------- */
/* Cases (campaigns)                                                          */
/* ------------------------------------------------------------------------- */
export interface CaseQuery {
  q?: string;
  activist?: string;
  ticker?: string;
  demand?: DemandCategoryId;
  tag?: string;
  status?: CampaignStatus;
  since?: number;
  editorial?: boolean;
  sort?: 'latest' | 'start' | 'company';
}
/**
 * Filter and sort campaign (case) rows synchronously.
 * @param query – optional filters (text, activist, ticker, demand, tag, status, since-year, editorial-only) and sort key.
 * @returns matching `Campaign[]` in the requested order.
 * Future: EDINET will supply proposal/日程 data; 手動 editorial stays in local JSON.
 */
export function queryCases(query: CaseQuery = {}): Campaign[] {
  const q = query.q?.trim().toLowerCase();
  let rows = store.campaigns.filter((c) => {
    if (q) {
      const g = store.groupById.get(c.groupId);
      const hay = `${c.companyNames.join(' ')} ${c.tickers.join(' ')} ${g?.shortName ?? ''} ${g?.nameEn ?? ''} ${c.demandTags.map((t) => t.label).join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (query.activist && c.groupId !== query.activist) return false;
    if (query.ticker && !c.tickers.includes(query.ticker)) return false;
    if (query.demand && !c.demandTags.some((t) => t.categoryId === query.demand)) return false;
    if (query.tag && !c.demandTags.some((t) => t.code === query.tag)) return false;
    if (query.status && c.status !== query.status) return false;
    if (query.since && (yearOf(c.latestDate) ?? 0) < query.since) return false;
    if (query.editorial && !c.hasEditorial) return false;
    return true;
  });
  const sort = query.sort ?? 'latest';
  rows = [...rows].sort((a, b) => {
    if (sort === 'company') return a.companyNames[0].localeCompare(b.companyNames[0], 'ja');
    if (sort === 'start') return compareDesc(a.startDate, b.startDate);
    return lk(b.latestDate) > lk(a.latestDate) ? 1 : -1;
  });
  return rows;
}
/**
 * Async wrapper around {@link queryCases}.
 * @param query – same filters/sort as `queryCases`.
 * @returns a Promise resolving to the matching `Campaign[]`.
 * Future: will fetch a case slice from a backend (EDINET / Supabase) with pagination.
 */
export const getCases = (query: CaseQuery = {}) => resolve(queryCases(query));

/**
 * Full detail bundle for a single campaign (case).
 * @param idOrLegacy – the canonical campaign id or a legacy slug to resolve.
 * @returns `CaseDetail` with companies, entities, events, related campaigns, editorial, proposals;
 * or `null` when the id cannot be resolved.
 * Future: EDINET proposal/voting records and Ishare holdings will enrich events.
 */
export function getCaseDetail(idOrLegacy: string): Promise<CaseDetail | null> {
  const id = lookup.resolveCaseId(idOrLegacy);
  const campaign = id ? store.campaignById.get(id) : undefined;
  if (!campaign) return resolve(null);
  const companies = campaign.tickers.map((t) => store.companyByTicker.get(t)).filter((c): c is Company => Boolean(c));
  return resolve({
    campaign,
    group: store.groupById.get(campaign.groupId),
    companies,
    entities: campaign.legalEntityIds.map((e) => lookup.entity(e)!).filter(Boolean),
    events: store.eventsByCampaign.get(campaign.id) ?? [],
    otherCampaignsAtCompany: companies.flatMap((co) => co.campaignIds).filter((x, i, a) => x !== campaign.id && a.indexOf(x) === i).map((x) => store.campaignById.get(x)!),
    editorial: store.editorialFor(campaign.id),
    proposals: store.proposals.filter((p) => p.campaignId === campaign.id),
  });
}

/**
 * Related cases: shared demand categories (weighted), shared typology, same activist. Excludes the same company.
 * @param campaignId – the canonical campaign id to find related cases for.
 * @param limit – maximum number of related cases to return (default 6).
 * @returns `RelatedCase[]` sorted by relevance score, each with human-readable reasons.
 * Future: relevance scoring may be refined server-side once EDINET metadata is available.
 */
export function getRelatedCases(campaignId: string, limit = 6): Promise<RelatedCase[]> {
  const base = store.campaignById.get(campaignId);
  if (!base) return resolve([]);
  const baseCats = new Set(base.demandTags.filter((t) => t.categoryId !== 'tactic').map((t) => t.categoryId));
  const scored: RelatedCase[] = [];
  for (const c of store.campaigns) {
    if (c.id === base.id || c.tickers.some((t) => base.tickers.includes(t))) continue;
    const reasons: string[] = [];
    let score = 0;
    const shared = [...new Set(c.demandTags.map((t) => t.categoryId))].filter((id) => baseCats.has(id));
    if (shared.length) {
      score += shared.length * 2;
      reasons.push(`要求類型：${shared.map((id) => DEMAND_CATEGORY_BY_ID[id].label).join('・')}`);
    }
    const typ = c.typology.filter((t) => base.typology.includes(t));
    if (typ.length) {
      score += typ.length * 3;
      reasons.push(`案件類型：${typ.join('・')}`);
    }
    if (c.groupId && c.groupId === base.groupId) {
      score += 1;
      reasons.push('同じアクティビスト');
    }
    if (score >= 3) scored.push({ campaign: c, reasons, score });
  }
  scored.sort((a, b) => b.score - a.score || (lk(b.campaign.latestDate) > lk(a.campaign.latestDate) ? 1 : -1));
  return resolve(scored.slice(0, limit));
}

/**
 * Related companies: aggregates related cases at the company level.
 * Returns companies with similar demand categories, excluding the same company.
 * @param ticker – the ticker to find related companies for.
 * @param limit – maximum number of related companies to return (default 6).
 * @returns `{ company, reasons }[]` sorted by relevance.
 */
export function getRelatedCompanies(ticker: string, limit = 6): Promise<{ company: Company; reasons: string[] }[]> {
  const baseCompany = store.companyByTicker.get(ticker);
  if (!baseCompany) return resolve([]);
  const baseCats = new Set(baseCompany.demandCategoryIds.filter((id) => id !== 'tactic'));
  const baseGroupIds = new Set(baseCompany.groupIds);
  const scored: { company: Company; reasons: string[]; score: number }[] = [];
  for (const co of store.companies) {
    if (co.ticker === ticker) continue;
    const reasons: string[] = [];
    let score = 0;
    const sharedCats = co.demandCategoryIds.filter((id) => id !== 'tactic' && baseCats.has(id));
    if (sharedCats.length) {
      score += sharedCats.length * 2;
      reasons.push(`要求類型：${sharedCats.map((id) => DEMAND_CATEGORY_BY_ID[id].label).join('・')}`);
    }
    const sharedGroups = co.groupIds.filter((g) => baseGroupIds.has(g));
    if (sharedGroups.length) {
      score += sharedGroups.length;
      reasons.push(`同じアクティビスト：${sharedGroups.map((g) => store.groupById.get(g)?.shortName ?? g).join('・')}`);
    }
    if (score >= 2) scored.push({ company: co, reasons, score });
  }
  scored.sort((a, b) => b.score - a.score || (lk(b.company.latestDate) > lk(a.company.latestDate) ? 1 : -1));
  return resolve(scored.slice(0, limit).map(({ company, reasons }) => ({ company, reasons })));
}

/* ------------------------------------------------------------------------- */
/* Library (campaign materials)                                              */
/* ------------------------------------------------------------------------- */
export interface LibraryDoc {
  key: string;
  campaignId: string;
  groupId: string;
  ticker: string;
  companyName: string;
  doc: SourceDoc;
}

/**
 * Flatten all campaign documents into a single library list, sorted newest first.
 * @param activist – optional group id filter.
 * @param ticker – optional ticker filter.
 * @returns `LibraryDoc[]` with campaign, group, and company metadata for display.
 */
export function getLibraryDocs(opts: { activist?: string; ticker?: string } = {}): LibraryDoc[] {
  const out: LibraryDoc[] = [];
  for (const c of store.campaigns) {
    if (opts.activist && c.groupId !== opts.activist) continue;
    if (opts.ticker && !c.tickers.includes(opts.ticker)) continue;
    const ticker = c.tickers[0] ?? '';
    const companyName = c.companyNames[0] ?? ticker;
    for (const doc of c.documents) {
      out.push({ key: `${c.id}:${doc.url}`, campaignId: c.id, groupId: c.groupId, ticker, companyName, doc });
    }
  }
  return out.sort((a, b) => {
    const ad = a.doc.date ?? '';
    const bd = b.doc.date ?? '';
    return bd > ad ? 1 : bd < ad ? -1 : 0;
  });
}

/* ------------------------------------------------------------------------- */
/* Activity feed                                                              */
/* ------------------------------------------------------------------------- */
export interface FeedQuery {
  category?: EventCategory;
  activist?: string;
  ticker?: string;
  demand?: DemandCategoryId;
  year?: number;
  /** Holding: change type filter (新規5%超 / 買い増し / 売り抜け開始 / 5%未満へ低下). */
  changeType?: string;
  /** Holding: range filter (5未満 / 5-10 / 10-20 / 20-33.4 / 33.4超). */
  holdingRange?: string;
  /** Demand: method filter (公開書簡 / 株主提案 / プロキシーファイト / 臨時総会招集請求 / TOB・買収提案 / その他). */
  method?: string;
  /** Response: subtype filter (要求受入 / 買収防衛策 / その他). */
  responseType?: string;
  /** Result: type filter (株主総会決議 / TOB成立 / TOB不成立 / その他). */
  resultType?: string;
  /** Result: proposal result filter (可決 / 否決 / 取下げ). */
  proposalType?: string;
  /** Demand: sub-category tag code filter. */
  demandTag?: string;
  q?: string;
  sort?: 'event' | 'published';
}
/**
 * Filter the activity event feed synchronously.
 * @param query – optional filters (category, activist, ticker, demand, year, per-category sub-filters, text) and sort key (event date or published date).
 * @returns matching `ActivityEvent[]` in the requested order.
 * Future: EDINET submission dates will replace extracted published dates; 手動 curated events stay local.
 */
export function queryFeed(query: FeedQuery = {}): ActivityEvent[] {
  const q = query.q?.trim().toLowerCase();
  const rows = store.events.filter((e) => {
    if (query.category && !e.categories.includes(query.category)) return false;
    if (query.activist && e.groupId !== query.activist) return false;
    if (query.ticker && e.ticker !== query.ticker) return false;
    if (query.demand && !e.demands.some((d) => d.tag.categoryId === query.demand)) return false;
    if (query.demandTag && !e.demands.some((d) => d.tag.code === query.demandTag)) return false;
    if (query.year && yearOf(e.date) !== query.year) return false;
    if (query.changeType && e.categories.includes('holding')) {
      if (query.changeType === '新規5%超' && !(e.holding && (e.holding.previous === undefined || e.holding.previous === 0) && e.holding.value >= 5)) return false;
      if (query.changeType === '買い増し' && !(e.holding && e.holding.previous !== undefined && e.holding.previous > 0 && e.holding.value > e.holding.previous)) return false;
      if (query.changeType === '売り抜け開始' && !(e.holding && e.holding.previous !== undefined && e.holding.value < e.holding.previous)) return false;
      if (query.changeType === '5%未満へ低下' && !(e.holding && e.holding.value < 5)) return false;
    }
    if (query.holdingRange && e.categories.includes('holding') && e.holding) {
      const v = e.holding.value;
      const r = query.holdingRange;
      if (r === '5未満' && v >= 5) return false;
      if (r === '5-10' && (v < 5 || v >= 10)) return false;
      if (r === '10-20' && (v < 10 || v >= 20)) return false;
      if (r === '20-33.4' && (v < 20 || v >= 33.4)) return false;
      if (r === '33.4超' && v < 33.4) return false;
    }
    if (query.method && e.categories.includes('demand')) {
      if (query.method === 'その他' && ['株主提案', 'プロキシーファイト', '臨時総会招集請求', 'TOB・買収提案', '公開書簡'].includes(e.subtype)) return false;
      else if (query.method !== 'その他' && e.subtype !== query.method) return false;
    }
    if (query.responseType && e.categories.includes('response')) {
      if (query.responseType === '要求受入' && !['要求受入・方針公表', '取締役会決議', '資産売却公表', '経営陣への参画'].includes(e.subtype)) return false;
      if (query.responseType === '買収防衛策' && e.subtype !== '買収防衛策') return false;
      if (query.responseType === 'その他' && ['要求受入・方針公表', '取締役会決議', '資産売却公表', '経営陣への参画', '買収防衛策'].includes(e.subtype)) return false;
    }
    if (query.resultType && e.categories.includes('result')) {
      if (query.resultType === 'その他' && ['株主総会決議', 'TOB成立', 'TOB不成立'].includes(e.subtype)) return false;
      else if (query.resultType !== 'その他' && e.subtype !== query.resultType) return false;
    }
    if (query.proposalType && e.categories.includes('result')) {
      const proposals = store.proposals.filter((p) => p.campaignId === e.campaignId && p.result === query.proposalType);
      if (proposals.length === 0) return false;
    }
    if (q && !`${e.companyName} ${e.summary} ${store.groupById.get(e.groupId)?.shortName ?? ''}`.toLowerCase().includes(q)) return false;
    return true;
  });
  const sort = query.sort ?? 'event';
  if (sort === 'published') {
    return [...rows].sort((a, b) => {
      const ak = a.publishedDate?.sortKey ?? '';
      const bk = b.publishedDate?.sortKey ?? '';
      if (!ak && !bk) return compareDesc(a.date, b.date) || (a.id < b.id ? 1 : -1);
      if (!ak) return 1;
      if (!bk) return -1;
      return bk > ak ? 1 : bk < ak ? -1 : 0;
    });
  }
  return rows;
}
/**
 * Async wrapper around {@link queryFeed}.
 * @param query – same filters/sort as `queryFeed`.
 * @returns a Promise resolving to the matching `ActivityEvent[]`.
 * Future: will fetch an event slice from a backend (EDINET / Supabase) with pagination.
 */
export const getActivityFeed = (query: FeedQuery = {}) => resolve(queryFeed(query));

/* ------------------------------------------------------------------------- */
/* Search                                                                     */
/* ------------------------------------------------------------------------- */
/**
 * Cross-entity search (companies, activists, cases, demand categories).
 * @param term – the search string; matched case-insensitively against names/tickers/labels.
 * @param limitPerKind – max hits to return per entity kind (default 6).
 * @returns `SearchHit[]` with `kind`, `id`, `title`, `subtitle`, and `href` for navigation.
 * Future: a backend search endpoint (Supabase full-text / EDINET) will replace in-memory scanning.
 */
export function searchAll(term: string, limitPerKind = 6): SearchHit[] {
  const q = term.trim().toLowerCase();
  if (!q) return [];
  const hits: SearchHit[] = [];
  store.companies
    .filter((c) => `${c.name} ${c.ticker}`.toLowerCase().includes(q))
    .slice(0, limitPerKind)
    .forEach((c) =>
      hits.push({ kind: 'company', id: c.ticker, title: c.name, subtitle: `${c.ticker}　関与 ${c.groupIds.length}アクティビスト・キャンペーン ${c.campaignIds.length}件`, href: `/companies/${c.ticker}` })
    );
  store.groups
    .filter((g) => `${g.shortName} ${g.nameEn} ${g.nameJp}`.toLowerCase().includes(q))
    .slice(0, limitPerKind)
    .forEach((g) => hits.push({ kind: 'activist', id: g.id, title: g.shortName, subtitle: g.nameEn, href: `/activists/${g.id}` }));
  DEMAND_CATEGORIES.filter((d) => `${d.label} ${d.description} ${d.codes.join(' ')}`.toLowerCase().includes(q)).forEach((d) =>
    hits.push({ kind: 'demand', id: d.id, title: d.label, subtitle: d.description, href: `/companies?demand=${d.id}` })
  );
  return hits;
}

/* ------------------------------------------------------------------------- */
/* Market statistics (computed live from the same store)                      */
/* ------------------------------------------------------------------------- */
/**
 * Aggregate market statistics computed live from the store.
 * @returns yearly starts/events, demand-category counts, status counts, outcome distribution,
 * event-category counts, and the top-10 activists by case count.
 * Future: EDINET / Ishare data will make counts authoritative; 手動 editorial flags remain local.
 */
export function getMarketStats() {
  const byYear = new Map<number, { starts: number; events: number }>();
  for (const c of store.campaigns) {
    const y = yearOf(c.startDate);
    if (!y) continue;
    const row = byYear.get(y) ?? { starts: 0, events: 0 };
    row.starts++;
    byYear.set(y, row);
  }
  for (const e of store.events) {
    const y = yearOf(e.date);
    if (!y) continue;
    const row = byYear.get(y) ?? { starts: 0, events: 0 };
    row.events++;
    byYear.set(y, row);
  }
  const demand = DEMAND_CATEGORIES.map((d) => ({
    category: d,
    count: store.campaigns.filter((c) => c.demandTags.some((t) => t.categoryId === d.id)).length,
  }));
  const status = (['ongoing', 'resolved', 'exit_reported', 'unknown'] as CampaignStatus[]).map((s) => ({
    status: s,
    count: store.campaigns.filter((c) => c.status === s).length,
  }));
  const outcomes = new Map<string, number>();
  store.campaigns.filter((c) => c.status === 'resolved').forEach((c) => outcomes.set(c.outcomeLabel, (outcomes.get(c.outcomeLabel) ?? 0) + 1));
  const eventCats = (['holding', 'demand', 'response', 'result', 'other'] as EventCategory[]).map((cat) => ({
    category: cat,
    count: store.events.filter((e) => e.categories[0] === cat).length,
  }));
  return {
    years: [...byYear.entries()].filter(([y]) => y >= 2015).sort((a, b) => a[0] - b[0]).map(([year, v]) => ({ year, ...v })),
    demand,
    status,
    outcomes: [...outcomes.entries()].sort((a, b) => b[1] - a[1]),
    eventCats,
    topActivists: queryActivists({ sort: 'cases' }).slice(0, 10),
  };
}

/* ------------------------------------------------------------------------- */
/* Analytics (B6)                                                             */
/* ------------------------------------------------------------------------- */

const SUCCESS_OUTCOMES = new Set(['可決', '一部可決', '経営陣応諾', '達成', '部分達成', 'TOB成立']);

function median(nums: number[]): number | null {
  if (nums.length === 0) return null;
  const sorted = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function quartile(nums: number[], q: number): number | null {
  if (nums.length === 0) return null;
  const sorted = [...nums].sort((a, b) => a - b);
  const pos = (sorted.length - 1) * q;
  const base = Math.floor(pos);
  const rest = pos - base;
  if (sorted[base + 1] !== undefined) return sorted[base] + rest * (sorted[base + 1] - sorted[base]);
  return sorted[base];
}

function parseDateDays(sortKey: string): number | null {
  const m = sortKey.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  return Date.UTC(+m[1], +m[2] - 1, +m[3]) / 86400000;
}

function pct(n: number, d: number): number | null {
  return d > 0 ? n / d : null;
}

function rateStr(rate: number | null): string {
  return rate !== null ? `${Math.round(rate * 100)}%` : '—';
}

/**
 * Compute all analytics blocks for the analytics page.
 * @returns `Analytics` with 8 statistical blocks computed from the store, each with an auto-generated conclusion sentence.
 */
export function getAnalytics(): Analytics {
  const camps = store.campaigns;
  const evs = store.events;
  const asOfYear = yearOf(store.meta.asOf ? { sortKey: store.meta.asOf, raw: store.meta.asOf, precision: 'day' as const, uncertain: false } : undefined);

  // 1. Yearly new campaigns + new companies
  const yearMap = new Map<number, { newCampaigns: number; companies: Set<string> }>();
  for (const c of camps) {
    const y = yearOf(c.startDate);
    if (!y) continue;
    const row = yearMap.get(y) ?? { newCampaigns: 0, companies: new Set<string>() };
    row.newCampaigns++;
    for (const t of c.tickers) {
      const existing = camps.filter((c2) => yearOf(c2.startDate)! < y && c2.tickers.includes(t));
      if (existing.length === 0) row.companies.add(t);
    }
    yearMap.set(y, row);
  }
  const years: AnalyticsYearRow[] = [...yearMap.entries()]
    .filter(([y]) => y >= 2018)
    .sort((a, b) => a[0] - b[0])
    .map(([year, v]) => ({ year, newCampaigns: v.newCampaigns, newCompanies: v.companies.size, isPartial: asOfYear === year }));

  // 1 conclusion
  const maxYear = years.reduce<{ year: number; n: number } | null>((acc, y) => (!y.isPartial && (!acc || y.newCampaigns > acc.n) ? { year: y.year, n: y.newCampaigns } : acc), null);
  const completedYears = years.filter((y) => !y.isPartial);
  const latestCompleted = completedYears[completedYears.length - 1];
  const yearsN = years.reduce((s, y) => s + y.newCampaigns, 0);
  const yearsConclusion = maxYear && latestCompleted
    ? `${maxYear.year}年に${maxYear.n}件で最多${latestCompleted.year !== maxYear.year ? `。直近は${latestCompleted.year}年${latestCompleted.newCampaigns}件` : ''}`
    : `直近${latestCompleted ? latestCompleted.year + '年' : ''}${latestCompleted ? latestCompleted.newCampaigns : 0}件`;

  // 2. Demand categories: campaign count + success rate
  const demand: AnalyticsDemandRow[] = DEMAND_CATEGORIES
    .filter((d) => !d.isTactic && d.id !== 'other')
    .map((d) => {
      const matched = camps.filter((c) => c.demandTags.some((t) => t.categoryId === d.id));
      const resolved = matched.filter((c) => c.status === 'resolved');
      const success = resolved.filter((c) => SUCCESS_OUTCOMES.has(c.outcomeLabel));
      const sr = pct(success.length, resolved.length);
      return {
        categoryId: d.id,
        label: d.label,
        campaignCount: matched.length,
        resolvedCount: resolved.length,
        successCount: success.length,
        successRate: sr,
        isSmall: resolved.length < 10,
      };
    })
    .filter((d) => d.campaignCount > 0);

  // 2 conclusion: highest success rate with sufficient denominator
  const demandWithRate = demand.filter((d) => d.successRate !== null && !d.isSmall);
  demandWithRate.sort((a, b) => (b.successRate ?? 0) - (a.successRate ?? 0));
  const topDemand = demandWithRate[0];
  const demandN = demand.reduce((s, d) => s + d.campaignCount, 0);
  const demandConclusion = topDemand
    ? `${topDemand.label}の成功率は${rateStr(topDemand.successRate)}（${topDemand.successCount}/${topDemand.resolvedCount}）`
    : '結果が記録された要求類型が10件以上のものはありません';

  // 3. Holding bands vs outcome
  const BANDS = ['5-10%', '10-20%', '20-33.4%', '33.4%以上', '不明'];
  const bandMap = new Map<string, AnalyticsHoldingBand>();
  for (const b of BANDS) bandMap.set(b, { band: b, count: 0, successCount: 0, resolvedCount: 0, successRate: null, outcomes: {} });
  for (const c of camps) {
    const campEvs = evs.filter((e) => e.campaignId === c.id);
    let maxHolding: number | undefined;
    for (const e of campEvs) {
      if (e.holding && e.holding.value > (maxHolding ?? 0)) maxHolding = e.holding.value;
    }
    const band = maxHolding === undefined ? '不明'
      : maxHolding >= 33.4 ? '33.4%以上'
      : maxHolding >= 20 ? '20-33.4%'
      : maxHolding >= 10 ? '10-20%'
      : maxHolding >= 5 ? '5-10%'
      : '不明';
    const row = bandMap.get(band)!;
    row.count++;
    if (c.status === 'resolved') {
      row.resolvedCount++;
      if (SUCCESS_OUTCOMES.has(c.outcomeLabel)) row.successCount++;
    }
    const outcome = c.outcomeLabel || '—';
    row.outcomes[outcome] = (row.outcomes[outcome] ?? 0) + 1;
  }
  const holdingBands = BANDS.map((b) => {
    const r = bandMap.get(b)!;
    r.successRate = pct(r.successCount, r.resolvedCount);
    return r;
  }).filter((b) => b.count > 0);

  // 3 conclusion
  const bandsWithRate = holdingBands.filter((b) => b.band !== '不明' && b.resolvedCount >= 10);
  const holdingN = holdingBands.reduce((s, b) => s + b.count, 0);
  const holdingBandsConclusion = bandsWithRate.length > 0
    ? bandsWithRate.sort((a, b) => (b.successRate ?? 0) - (a.successRate ?? 0))[0]
      ? `${bandsWithRate.sort((a, b) => (b.successRate ?? 0) - (a.successRate ?? 0))[0].band}帯の成功率は${rateStr(bandsWithRate.sort((a, b) => (b.successRate ?? 0) - (a.successRate ?? 0))[0].successRate)}`
      : '保有比率帯ごとの成功率は記録が少なく算出できません'
    : '保有比率帯ごとに結果が10件以上の帯がありません';

  // 4. Timeline: holding→demand, demand→result days
  const h2d: number[] = [];
  const d2r: number[] = [];
  let demandFirstCount = 0;
  for (const c of camps) {
    const campEvs = evs.filter((e) => e.campaignId === c.id);
    const firstHolding = campEvs.find((e) => e.categories.includes('holding') && e.date.precision === 'day');
    const firstDemand = campEvs.find((e) => e.categories.includes('demand') && e.date.precision === 'day');
    const firstResult = campEvs.find((e) => e.categories.includes('result') && e.date.precision === 'day');
    if (firstHolding && firstDemand) {
      const d1 = parseDateDays(firstHolding.date.sortKey);
      const d2 = parseDateDays(firstDemand.date.sortKey);
      if (d1 !== null && d2 !== null) {
        if (d2 - d1 >= 0) {
          h2d.push(d2 - d1);
        } else {
          demandFirstCount++;
        }
      }
    }
    if (firstDemand && firstResult) {
      const d1 = parseDateDays(firstDemand.date.sortKey);
      const d2 = parseDateDays(firstResult.date.sortKey);
      if (d1 !== null && d2 !== null) d2r.push(d2 - d1);
    }
  }
  const timeline: AnalyticsTimeline = {
    holdingToDemandDays: h2d,
    demandToResultDays: d2r,
    holdingToDemandMedian: median(h2d),
    holdingToDemandQ1: quartile(h2d, 0.25),
    holdingToDemandQ3: quartile(h2d, 0.75),
    demandToResultMedian: median(d2r),
    demandToResultQ1: quartile(d2r, 0.25),
    demandToResultQ3: quartile(d2r, 0.75),
    demandFirstCount,
  };

  // 4 conclusion
  const timelineN = h2d.length + d2r.length;
  const h2dStr = timeline.holdingToDemandMedian !== null ? `保有判明→要求は中央値${Math.round(timeline.holdingToDemandMedian)}日` : '';
  const d2rStr = timeline.demandToResultMedian !== null ? `要求→決着は中央値${Math.round(timeline.demandToResultMedian)}日` : '';
  const timelineConclusion = [h2dStr, d2rStr].filter(Boolean).join('、') || '日単位の記録がありません';

  // 5. Activist scorecard
  const activistRows: AnalyticsActivistRow[] = store.groups
    .filter((g) => ACTOR_CLASS_META[g.actorClass].isActivist)
    .map((g) => {
      const ac = camps.filter((c) => c.groupId === g.id);
      const companies = new Set(ac.flatMap((c) => c.tickers));
      const acEvs = evs.filter((e) => e.groupId === g.id);
      const maxHoldings: number[] = [];
      for (const c of ac) {
        const ce = acEvs.filter((e) => e.campaignId === c.id && e.holding);
        const max = ce.reduce((m, e) => Math.max(m, e.holding!.value), 0);
        if (max > 0) maxHoldings.push(max);
      }
      const proposals = acEvs.filter((e) => e.subtype === '株主提案');
      const proposalResultEvs = evs.filter((e) =>
        ac.some((c) => c.id === e.campaignId) && e.categories.includes('result') && e.subtype === '株主総会決議'
      );
      const accepted = ac.filter((c) => c.outcomeLabel === '経営陣応諾' || c.outcomeLabel === '達成' || c.outcomeLabel === '部分達成');
      const proposalPass = proposalResultEvs.length > 0
        ? proposalResultEvs.filter((e) => e.outcomeRaw === '可決' || e.outcomeRaw === '一部可決').length
        : null;
      return {
        groupId: g.id,
        shortName: g.shortName,
        campaignCount: ac.length,
        ongoingCount: ac.filter((c) => c.status === 'ongoing').length,
        companyCount: companies.size,
        maxHoldingMedian: median(maxHoldings),
        proposalCount: proposals.length,
        proposalPassCount: proposalPass ?? 0,
        passRate: proposalResultEvs.length > 0 && proposalPass !== null
          ? proposalPass / proposalResultEvs.length
          : null,
        acceptCount: accepted.length,
        acceptRate: ac.length > 0 ? accepted.length / ac.length : null,
      };
    })
    .filter((r) => r.campaignCount > 0)
    .sort((a, b) => b.campaignCount - a.campaignCount);

  const activists = activistRows;
  const activistsN = activists.length;
  const topActivist = activists[0];
  const activistsConclusion = topActivist
    ? `${topActivist.shortName}が${topActivist.campaignCount}件で最多`
    : 'アクティビストの記録がありません';

  // 6. Contested companies over years + list
  const contestedYearMap = new Map<number, number>();
  for (const co of store.companies) {
    if (co.groupIds.length < 2) continue;
    for (const gid of co.groupIds) {
      const ac = camps.find((c) => c.groupId === gid && c.tickers.includes(co.ticker));
      if (!ac) continue;
      const y = yearOf(ac.startDate);
      if (!y) continue;
      contestedYearMap.set(y, (contestedYearMap.get(y) ?? 0) + 1);
    }
  }
  const contestedYears: AnalyticsContestedYear[] = [...contestedYearMap.entries()]
    .filter(([y]) => y >= 2018)
    .sort((a, b) => a[0] - b[0])
    .map(([year, count]) => ({ year, count }));

  const contestedCompanies = store.companies
    .filter((c) => c.groupIds.length >= 2)
    .sort((a, b) => b.groupIds.length - a.groupIds.length)
    .slice(0, 10)
    .map((c) => ({
      ticker: c.ticker,
      name: c.name,
      groupCount: c.groupIds.length,
      groupNames: c.groupIds.map((g) => store.groupById.get(g)?.shortName ?? g),
    }));

  const contestedCount = store.companies.filter((c) => c.groupIds.length >= 2).length;
  const topContested = contestedCompanies[0];
  const contestedN = contestedCount;
  const contestedConclusion = topContested
    ? `複数のアクティビストが関与する発行体は${contestedCount}社。最多は${topContested.name}（${topContested.groupCount}）`
    : '複数のアクティビストが関与する発行体はありません';

  // 7. Monthly events stacked by category
  const monthMap = new Map<string, AnalyticsMonthRow>();
  for (const e of evs) {
    const y = yearOf(e.date);
    if (!y) continue;
    const m = e.date.sortKey.slice(0, 7);
    if (!m || m.length < 7) continue;
    const key = m;
    const row = monthMap.get(key) ?? { month: key, total: 0, holding: 0, demand: 0, response: 0, result: 0 };
    row.total++;
    if (e.categories.includes('holding')) row.holding++;
    if (e.categories.includes('demand')) row.demand++;
    if (e.categories.includes('response')) row.response++;
    if (e.categories.includes('result')) row.result++;
    monthMap.set(key, row);
  }
  const months: AnalyticsMonthRow[] = [...monthMap.values()]
    .filter((m) => m.month >= '2023-01')
    .sort((a, b) => a.month.localeCompare(b.month));

  // 7b. Month-of-year × category heatmap (aggregate all years)
  const heatMap = new Map<string, number>();
  const CATS: EventCategory[] = ['holding', 'demand', 'response', 'result'];
  for (const e of evs) {
    const sk = e.date.sortKey;
    if (!sk || sk.length < 7) continue;
    const mo = Number(sk.slice(5, 7));
    if (!mo || mo < 1 || mo > 12) continue;
    for (const cat of e.categories) {
      if (CATS.includes(cat)) {
        const key = `${mo}:${cat}`;
        heatMap.set(key, (heatMap.get(key) ?? 0) + 1);
      }
    }
  }
  const monthHeat: AnalyticsMonthHeatCell[] = [];
  for (let mo = 1; mo <= 12; mo++) {
    for (const cat of CATS) {
      monthHeat.push({ month: mo, category: cat, count: heatMap.get(`${mo}:${cat}`) ?? 0 });
    }
  }

  // 7 conclusion: which month has the most result events
  const resultByMonth = new Map<number, number>();
  for (const cell of monthHeat) {
    if (cell.category === 'result') resultByMonth.set(cell.month, (resultByMonth.get(cell.month) ?? 0) + cell.count);
  }
  const totalResults = [...resultByMonth.values()].reduce((s, v) => s + v, 0);
  const peakResultMonth = [...resultByMonth.entries()].sort((a, b) => b[1] - a[1])[0];
  const monthHeatN = evs.length;
  const monthHeatConclusion = peakResultMonth && peakResultMonth[1] > 0 && totalResults > 0
    ? `結果の${Math.round(peakResultMonth[1] / totalResults * 100)}%が${peakResultMonth[0]}月に集中`
    : '結果イベントの月別集中はありません';

  // 8. Advisor match rates
  const advisorMatches: AnalyticsAdvisorMatch[] = store.proxyAdvisors.map((a) => {
    const recs = store.recommendations.filter((r) => r.advisorId === a.id);
    let matchCount = 0;
    for (const rec of recs) {
      const proposal = store.proposals.find((p) => p.id === rec.proposalId);
      const recVal = a.id === 'iss' ? proposal?.iss : proposal?.glassLewis;
      if (proposal && proposal.result && recVal && isRecMatch(proposal, recVal)) matchCount++;
    }
    return { advisorId: a.id, shortName: a.shortName, recCount: recs.length, matchCount, matchRate: pct(matchCount, recs.length) };
  });

  const advisorsN = advisorMatches.reduce((s, m) => s + m.recCount, 0);
  const advisorsConclusion = advisorMatches
    .map((m) => `${m.shortName}は${rateStr(m.matchRate)}（${m.matchCount}/${m.recCount}件）`)
    .join('、') || '助言会社の推奨記録がありません';

  // Blocks metadata
  const blocks: Analytics['blocks'] = {
    years: {
      conclusion: yearsConclusion,
      n: yearsN,
      definition: '開始年ごとの新規キャンペーン数と、初めて関与が判明した発行体数',
      link: { label: '発行体一覧へ', to: '/companies?sort=latest' },
    },
    demand: {
      conclusion: demandConclusion,
      n: demandN,
      definition: '要求大分類ごとのキャンペーン数と、結果が記録されたもののうち成功（可決・一部可決・応諾・達成・部分達成・TOB成立）の割合',
    },
    holdingBands: {
      conclusion: holdingBandsConclusion,
      n: holdingN,
      definition: 'キャンペーン中の最大保有比率の帯ごとの成功率（結果が記録されたキャンペーンのみ）',
    },
    timeline: {
      conclusion: timelineConclusion,
      n: timelineN,
      definition: '同一キャンペーン内の最初の売買→最初の要求、最初の要求→最初の結果の日数差（日単位の日付があるもののみ）',
    },
    activists: {
      conclusion: activistsConclusion,
      n: activistsN,
      definition: 'アクティビストごとのキャンペーン数・進行中・関与発行体数・最大保有比率の中央値・株主提案の可決率・発行体の応諾率',
    },
    contested: {
      conclusion: contestedConclusion,
      n: contestedN,
      definition: '複数のアクティビストが関与する発行体の数と一覧',
      link: { label: '発行体一覧へ（関与数の多い順）', to: '/companies?sort=activists' },
    },
    monthHeat: {
      conclusion: monthHeatConclusion,
      n: monthHeatN,
      definition: '月（1〜12月）×4区分（売買・要求・対応・結果）のイベント件数',
    },
    advisors: {
      conclusion: advisorsConclusion,
      n: advisorsN,
      definition: 'ISS・Glass Lewis それぞれの推奨と結果の一致率',
      link: { label: '助言会社一覧へ', to: '/proxy-advisors' },
    },
  };

  // Highlights: top 3 conclusions with sufficient denominator
  const allBlocks = [blocks.years, blocks.demand, blocks.holdingBands, blocks.timeline, blocks.activists, blocks.contested, blocks.monthHeat, blocks.advisors];
  const highlights = allBlocks
    .filter((b) => b.n >= 10)
    .slice(0, 3)
    .map((b) => b.conclusion);

  return { years, demand, holdingBands, timeline, activists, contestedYears, contestedCompanies, months, monthHeat, advisorMatches, blocks, highlights };
}

/* ------------------------------------------------------------------------- */
/**
 * List all proxy advisors with recommendation stats.
 * @returns a Promise resolving to `ProxyAdvisorStats[]` (one per advisor).
 * Future: advisor rosters may be sourced from a maintained backend (Supabase / 手動).
 */
export function getProxyAdvisors(): Promise<ProxyAdvisorStats[]> {
  const ALL = store.proxyAdvisors;
  return resolve(ALL.map((advisor) => {
    const recs = store.recommendations.filter((r) => r.advisorId === advisor.id);
    let matchCount = 0;
    for (const rec of recs) {
      const proposal = store.proposals.find((p) => p.id === rec.proposalId);
      const recVal = advisor.id === 'iss' ? proposal?.iss : proposal?.glassLewis;
      if (proposal && proposal.result && recVal && isRecMatch(proposal, recVal)) matchCount++;
    }
    return { advisor, recCount: recs.length, matchCount };
  }));
}

/** 推奨と結果の一致判定。株主提案: 賛成→可決=一致, 反対→否決=一致。会社提案: 反対→否決=一致, 賛成→可決=一致。 */
function isRecMatch(proposal: Proposal, rec: Recommendation): boolean {
  const result = proposal.result;
  if (!result || result === '取下げ') return false;
  const isShareholder = proposal.proposer !== 'company';
  const isFor = rec === '賛成';
  const isAgainst = rec === '反対';
  if (isShareholder) {
    if (isFor && result === '可決') return true;
    if (isAgainst && result === '否決') return true;
  } else {
    if (isFor && result === '可決') return true;
    if (isAgainst && result === '否決') return true;
  }
  return false;
}

const OTHER_ADVISOR_ID: Record<string, string> = { 'iss': 'glass-lewis', 'glass-lewis': 'iss' };

/**
 * Full detail bundle for a single proxy advisor.
 * @param id – the advisor id.
 * @returns `ProxyAdvisorDetailBundle` with each recommendation paired to its proposal,
 * the other advisor's recommendation on the same proposal, and a match flag;
 * or `null` when the advisor id is unknown.
 * Future: EDINET voting-record sync will keep recommendations current server-side.
 */
export function getProxyAdvisorDetail(id: string): Promise<ProxyAdvisorDetailBundle | null> {
  const advisor = store.proxyAdvisors.find((a) => a.id === id);
  if (!advisor) return resolve(null);
  const recs = store.recommendations.filter((r) => r.advisorId === id);
  const rows: AdvisorRecRow[] = recs.map((rec) => {
    const proposal = store.proposals.find((p) => p.id === rec.proposalId);
    const otherId = OTHER_ADVISOR_ID[id] ?? '';
    const otherRec = store.recommendations.find((r2) => r2.proposalId === rec.proposalId && r2.advisorId === otherId);
    const thisRec: Recommendation | undefined = id === 'iss' ? proposal?.iss : proposal?.glassLewis;
    const otherRecParsed: Recommendation | undefined = otherId === 'iss' ? proposal?.iss : otherId === 'glass-lewis' ? proposal?.glassLewis : otherRec ? parseRecConclusion(otherRec.conclusion) : undefined;
    const match: RecMatch = proposal && proposal.result && thisRec && isRecMatch(proposal, thisRec) ? '一致' : '不一致';
    return {
      proposal: proposal!,
      rec,
      otherAdvisorId: otherId,
      otherRec: otherRecParsed,
      otherNote: otherRec?.summary,
      match,
    };
  }).filter((r) => r.proposal);
  return resolve({
    advisor,
    rows: rows.sort((a, b) => b.proposal.meetingDate.localeCompare(a.proposal.meetingDate)),
    recCount: rows.length,
    matchCount: rows.filter((r) => r.match === '一致').length,
  });
}

/** conclusion 文字列から Recommendation を抽出。 */
function parseRecConclusion(conclusion: string): Recommendation | undefined {
  if (conclusion.includes('賛成')) return '賛成';
  if (conclusion.includes('反対')) return '反対';
  if (conclusion.includes('中立')) return '中立';
  return undefined;
}
/**
 * Dataset metadata: version, as-of date, source, record counts, and known data-quality issues.
 * @returns a Promise resolving to `DatasetMeta`.
 * Future: meta will be computed server-side once EDINET / Ishare ingestion is automated.
 */
export const getDatasetMeta = (): Promise<DatasetMeta> => resolve(store.meta);
/**
 * All activity events, unfiltered, in the store's canonical order.
 * @returns `ActivityEvent[]` sorted by date descending.
 * Future: for large EDINET-backed datasets prefer {@link getActivityFeed} with filters/pagination.
 */
export const getAllEvents = () => store.events;

/* ------------------------------------------------------------------------- */
/* Demand links (要求→対応→結果 のひも付け)                                  */
/* ------------------------------------------------------------------------- */
/**
 * Demand links for a campaign — the 要求→対応→結果 (demand → response → result) mapping.
 * @param campaignId – the canonical campaign id.
 * @returns `DemandLink[]` for that campaign, or an empty array when none exist.
 * Future: 手動 curated links stay in local JSON; server-side validation may be added with EDINET.
 */
export function getDemandLinks(campaignId: string): Promise<DemandLink[]> {
  return resolve(store.demandLinksByCampaign.get(campaignId) ?? []);
}

/* ------------------------------------------------------------------------- */
/* Holdings (EDINET)                                                          */
/* ------------------------------------------------------------------------- */
/**
 * Holdings filings for a given ticker — sourced from EDINET large-shareholding reports.
 * @param ticker – TSE ticker code, e.g. `"2501"`.
 * @returns `HoldingFiling[]` sorted by obligation date, or empty when no filings are registered.
 * Future: EDINET API will provide filings directly; groupId resolution will use the filer master.
 */
export function getHoldings(ticker: string): Promise<HoldingFiling[]> {
  return resolve(store.holdingsByTicker.get(ticker) ?? []);
}

/* ------------------------------------------------------------------------- */
/* Legacy raw-record access (re-exported from data-loader for pages that still */
/* consume the original JSON row shapes: CampaignRecord / EventRecord /         */
/* ActivistRecord / CompanyLinkage. Prefer the typed store-backed functions   */
/* above for new code; these exist so pages can migrate off '../lib/data-loader'. */
/* ------------------------------------------------------------------------- */
import type {
  ActivistRecord,
  CampaignRecord,
  EventRecord,
  CompanyLinkage,
} from '../types/decode';
import {
  activists as rawActivists,
  campaigns as rawCampaigns,
  events as rawEvents,
  companyLinkages as rawCompanyLinkages,
  getCampaignsByTicker as rawGetCampaignsByTicker,
} from '../lib/data-loader';

export const legacyActivists: ActivistRecord[] = rawActivists;
export const legacyCampaigns: CampaignRecord[] = rawCampaigns;
export const legacyEvents: EventRecord[] = rawEvents;
export const legacyCompanyLinkages: CompanyLinkage[] = rawCompanyLinkages;
export const legacyGetCampaignsByTicker = rawGetCampaignsByTicker;
