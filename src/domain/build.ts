/**
 * Adapter: raw ADB JSON (v3.0, 2026-05-10) -> normalized domain store.
 * Pure function of the raw files. Raw files are not modified.
 * Replace this module (or src/api) when EDINET / Ishare APIs come online.
 */
import activistRows from '../data/activists.json';
import vehicleRows from '../data/vehicles.json';
import campaignRows from '../data/campaigns.json';
import eventRows from '../data/events.json';
import deckRows from '../data/decks.json';
import tagData from '../data/tags.json';
import linkageRows from '../data/companies_linkages.json';
import manifest from '../data/_manifest.json';
import profileData from '../data/group_profiles.json';
import proxyData from '../data/proxy_advisors.json';
import proposalData from '../data/proposals.json';
import eventDateData from '../data/event_dates.json';
import demandLinkData from '../data/demand_links.json';
import holdingData from '../data/holdings.json';
import { caseEditorial } from '../data/editorial';
import { cases as legacyCases } from '../data/cases';
import { companies as legacyCompanies } from '../data/companies';
import { frameworks as frameworkData } from '../lib/data-loader';

import type {
  ActivityEvent,
  ActorGroup,
  AdvisorRecommendation,
  Campaign,
  CaseEditorialView,
  Company,
  ConfidenceLevel,
  DatasetMeta,
  DemandLink,
  DemandTag,
  HoldingFiling,
  LegalEntity,
  Proposal,
  ProxyAdvisor,
  SourceDoc,
  HoldingReading,
  DemandCategoryId,
} from './types';
import {
  actorClassFor,
  categoryForCode,
  classifyEventType,
  computeMajor,
  LEGACY_CASE_SLUGS,
  normalizeOutcome,
  SHORT_NAMES,
} from './taxonomy';
import { compareAsc, compareDesc, parseFuzzyDate } from './dates';

/* ------------------------------------------------------------------------- */
type Raw = Record<string, unknown>;
const s = (v: unknown) => (typeof v === 'string' ? v.trim() : v == null ? '' : String(v));
const isUrl = (v: string) => /^https?:\/\//.test(v);
const conf = (v: string): ConfidenceLevel => (v === 'A' || v === 'B' || v === 'C' ? v : 'C');

/* ---------------- demand tags ---------------- */
const tagLabel: Record<string, string> = Object.fromEntries(
  (tagData.proposal as { code: string; label: string }[]).map((t) => [t.code, t.label])
);
export const DEMAND_TAGS: Record<string, DemandTag> = Object.fromEntries(
  Object.entries(tagLabel).map(([code, label]) => [code, { code, label, categoryId: categoryForCode(code) }])
);
function parseTags(v: string): DemandTag[] {
  const out: DemandTag[] = [];
  for (const part of v.split(/[,、\s]+/)) {
    const code = part.trim().toUpperCase();
    if (!code) continue;
    const tag = DEMAND_TAGS[code] ?? { code, label: code, categoryId: 'other' as DemandCategoryId };
    if (!out.some((t) => t.code === tag.code)) out.push(tag);
  }
  return out;
}

/* ---------------- groups ---------------- */
type Profile = { groupId: string; aumEstimate: string; representative: string; profile: string };
const profiles = new Map((profileData.profiles as Profile[]).map((p) => [p.groupId, p]));

const groups: ActorGroup[] = (activistRows as Raw[]).map((r) => {
  const id = s(r.id);
  const p = profiles.get(id);
  const aumOku = Number(r.aumJpyOku);
  return {
    id,
    shortName: SHORT_NAMES[id] ?? s(r.nameJp),
    nameEn: s(r.nameEn),
    nameJp: s(r.nameJp),
    actorClass: actorClassFor(s(r.category)),
    rawCategory: s(r.category),
    strategy: s(r.strategyType),
    hostility: s(r.hostility),
    hq: [s(r.hqCity), s(r.hqCountry)].filter((x) => x && x !== '-').filter((x, i, a) => a.indexOf(x) === i).join(', '),
    founded: Number(r.founded) || undefined,
    founder: s(r.founder),
    specialty: s(r.specialty),
    edinet: s(r.edinet) && s(r.edinet) !== '-' ? s(r.edinet) : undefined,
    confidence: conf(s(r.confidence)),
    notes: s(r.notes),
    profile: p?.profile || undefined,
    representative: p?.representative || undefined,
    aumEstimate: p?.aumEstimate
      ? { label: p.aumEstimate, provenance: 'estimate', source: 'Proxia_DB（アクティビスト）' }
      : aumOku > 0
        ? { label: `約${aumOku.toLocaleString()}億円（日本株）`, provenance: 'estimate', source: 'ADB 03_Activist_Master' }
        : undefined,
  };
});
const groupById = new Map(groups.map((g) => [g.id, g]));

/* ---------------- legal entities ---------------- */
const counter: Record<string, number> = {};
const entities: LegalEntity[] = (vehicleRows as Raw[]).map((r) => {
  const gid = s(r.parentId);
  counter[gid] = (counter[gid] ?? 0) + 1;
  return {
    id: `${gid}-V${String(counter[gid]).padStart(2, '0')}`,
    groupId: gid,
    nameEn: s(r.nameEn),
    nameJp: s(r.nameJp),
    role: s(r.role),
    edinet: s(r.edinet) && s(r.edinet) !== '-' ? s(r.edinet) : undefined,
    address: s(r.address),
    representative: s(r.representative),
    confidence: conf(s(r.confidence)),
    notes: s(r.notes),
  };
});

const norm = (v: string) =>
  v
    .toLowerCase()
    .replace(/[\s.,・（）()]/g, '')
    .replace(/(pteltd|ltd|llc|lp|inc|limited|株式会社|co)$/g, '');

/** Reconcile the free-text vehicle column to the vehicle master, within the same group only. */
function matchVehicle(groupId: string, label: string): { ids: string[]; match: Campaign['vehicleMatch'] } {
  const pool = entities.filter((e) => e.groupId === groupId);
  if (!label || pool.length === 0) return { ids: [], match: 'unmatched' };
  const parts = label.split(/\s*[/／＋+|]\s*/).filter(Boolean);
  const ids: string[] = [];
  let unmatched = 0;
  for (const part of parts) {
    const n = norm(part);
    const hit = pool.find((e) => norm(e.nameEn) === n || norm(e.nameJp) === n) ??
      pool.find((e) => n.length >= 6 && (norm(e.nameEn).startsWith(n) || n.startsWith(norm(e.nameEn))));
    if (hit && !ids.includes(hit.id)) ids.push(hit.id);
    else if (!hit) unmatched++;
  }
  return { ids, match: ids.length === 0 ? 'unmatched' : unmatched > 0 ? 'partial' : 'matched' };
}

/* ---------------- tickers ---------------- */
function splitTickers(ticker: string, name: string): { ticker: string; name: string; delisted: boolean }[] {
  const ts = ticker.split(/\s*\/\s*/).map((t) => t.trim()).filter(Boolean);
  const ns = name.split(/\s*\/\s*/).map((t) => t.trim());
  return ts
    .map((t, i) => {
      const m = t.match(/^(\d{3}[0-9A-Z])(\(旧\))?$/);
      if (!m) return null;
      return { ticker: m[1], name: ns.length === ts.length ? ns[i] : name, delisted: Boolean(m[2]) };
    })
    .filter((x): x is { ticker: string; name: string; delisted: boolean } => x !== null);
}

/* ---------------- documents ---------------- */
type DeckRow = Record<string, string>;
const decksByCampaign = new Map<string, DeckRow[]>();
for (const d of deckRows as DeckRow[]) {
  const arr = decksByCampaign.get(d.campaign_id) ?? [];
  arr.push(d);
  decksByCampaign.set(d.campaign_id, arr);
}
function access(d: DeckRow, key: string): string | undefined {
  const m = (d.access_summary ?? '').match(new RegExp(`${key}:([^,]+)`));
  return m ? m[1].trim() : undefined;
}
function documentsFor(r: Raw): SourceDoc[] {
  const docs: SourceDoc[] = [];
  const push = (doc: SourceDoc) => {
    if (!isUrl(doc.url) || docs.some((d) => d.url === doc.url)) return;
    docs.push(doc);
  };
  for (const d of decksByCampaign.get(s(r.campaignId)) ?? []) {
    const date = d.last_date || undefined;
    push({ url: d.deck_jp, label: 'キャンペーン資料・プレゼン', kind: 'deck', lang: 'JP', accessNote: access(d, 'deck_jp'), date });
    push({ url: d.deck_en, label: 'キャンペーン資料・プレゼン', kind: 'deck', lang: 'EN', accessNote: access(d, 'deck_en'), date });
    push({ url: d.letter_jp, label: '公開書簡・声明', kind: 'letter', lang: 'JP', accessNote: access(d, 'letter_jp'), date });
    push({ url: d.letter_en, label: '公開書簡・声明', kind: 'letter', lang: 'EN', accessNote: access(d, 'letter_en'), date });
    push({ url: d.site_jp, label: 'キャンペーンサイト', kind: 'site', lang: 'JP', accessNote: access(d, 'site_jp') });
    push({ url: d.site_en, label: 'キャンペーンサイト', kind: 'site', lang: 'EN', accessNote: access(d, 'site_en') });
  }
  for (const part of s(r.siteUrl).split(/\s*\|\s*/)) push({ url: part, label: 'キャンペーンサイト', kind: 'site' });
  push({ url: s(r.deckUrl), label: 'キャンペーン資料・プレゼン', kind: 'deck' });
  push({ url: s(r.letterUrl), label: '公開書簡・声明', kind: 'letter' });
  push({ url: s(r.primarySource), label: '主要出典', kind: 'press' });
  return docs;
}

/* ---------------- events ---------------- */
function extractHolding(summary: string): HoldingReading | undefined {
  // "14.82→15.97%" / "9.91%保有" / "38%超→直近36%台"
  const arrow = summary.match(/(\d{1,2}(?:\.\d+)?)%?\s*(?:超)?\s*[→⇒]\s*(?:直近)?(\d{1,2}(?:\.\d+)?)%/);
  if (arrow) return { value: Number(arrow[2]), previous: Number(arrow[1]), provenance: 'extracted' };
  const single = summary.match(/(\d{1,2}(?:\.\d+)?)%\s*(?=保有|取得|超|台|、|，|まで|$|\)|）)/) ?? summary.match(/保有[^0-9]{0,6}(\d{1,2}(?:\.\d+)?)%/);
  if (single && !/賛成|反対|プレミアム|利回り|ROE|PBR|配当|値上/.test(summary)) {
    return { value: Number(single[1]), provenance: 'extracted' };
  }
  return undefined;
}

const campaignTickers = new Map<string, { ticker: string; name: string }[]>();
for (const r of campaignRows as Raw[]) campaignTickers.set(s(r.campaignId), splitTickers(s(r.ticker), s(r.targetCompany)));

type EventDateRow = { eventId: string; publishedDate: string; basis: '提出日' | '公表日' | '報道日'; source: string };
const eventDateMap = new Map<string, EventDateRow>(
  ((eventDateData as { dates: EventDateRow[] }).dates ?? []).map((d) => [d.eventId, d])
);

const events: ActivityEvent[] = (eventRows as Raw[]).map((r) => {
  const { categories, subtype } = classifyEventType(s(r.eventType));
  const summary = s(r.summary);
  const tickers = campaignTickers.get(s(r.campaignId)) ?? [];
  const demandsOn = categories.includes('demand');
  const eid = s(r.eventId);
  const ed = eventDateMap.get(eid);
  return {
    id: eid,
    campaignId: s(r.campaignId),
    groupId: s(r.managerId),
    ticker: tickers[0]?.ticker ?? '',
    companyName: s(r.targetCompany),
    date: parseFuzzyDate(s(r.date)),
    categories,
    subtype,
    rawType: s(r.eventType),
    demands: demandsOn ? parseTags(s(r.proposalTags)).map((tag) => ({ tag, basis: 'tag' as const })) : [],
    outcomeRaw: s(r.outcome),
    summary,
    holding: categories.includes('holding') ? extractHolding(summary) : undefined,
    sourceUrl: isUrl(s(r.sourceUrl)) ? s(r.sourceUrl) : undefined,
    mediaTags: s(r.mediaTags).split(/,\s*/).filter(Boolean),
    publishedDate: ed ? parseFuzzyDate(ed.publishedDate) : undefined,
    publishedBasis: ed?.basis,
    isMajor: computeMajor({ categories, subtype, holding: categories.includes('holding') ? extractHolding(summary) : undefined }),
  };
});
events.sort((a, b) => compareDesc(a.date, b.date) || (a.id < b.id ? 1 : -1));
const eventsByCampaign = new Map<string, ActivityEvent[]>();
for (const e of events) {
  const arr = eventsByCampaign.get(e.campaignId) ?? [];
  arr.push(e);
  eventsByCampaign.set(e.campaignId, arr);
}

/* ---------------- editorial ---------------- */
const legacyBySlug = new Map(legacyCases.map((c) => [LEGACY_CASE_SLUGS[c.slug] ?? c.slug, c]));
const tenQ = frameworkData.tenQuestions as { id: number; q: string }[];
function editorialFor(campaignId: string): CaseEditorialView | undefined {
  const ed = caseEditorial[campaignId];
  if (!ed) return undefined;
  const legacy = legacyBySlug.get(campaignId);
  const typology = Array.isArray(ed.typology) ? ed.typology : ed.typology ? [ed.typology] : [];
  return {
    title: ed.customTitle,
    subtitle: ed.customSubtitle,
    typology,
    overseasParallel: ed.overseasParallel,
    tenQuestions: (ed.tenQuestions ?? []).map((t) => ({ id: t.id, q: tenQ.find((q) => q.id === t.id)?.q ?? `問${t.id}`, a: t.answer })),
    whatsNext: (ed.whatsNext ?? []).map((w) => ({ date: w.date, label: w.label, probability: w.probability })),
    stakeholders: (ed.stakeholderMap ?? []).map((x) => ({ name: x.name, stance: x.stance })),
    publishedAt: legacy?.publishedAt,
    updatedAt: legacy?.updatedAt,
  };
}

/* ---------------- campaigns ---------------- */
const campaigns: Campaign[] = (campaignRows as Raw[]).map((r) => {
  const id = s(r.campaignId);
  const gid = s(r.managerId);
  const tk = campaignTickers.get(id) ?? [];
  const outcome = normalizeOutcome(s(r.outcome));
  const veh = matchVehicle(gid, s(r.vehicle));
  const evs = eventsByCampaign.get(id) ?? [];
  const ed = editorialFor(id);
  const issues: string[] = [];
  if (!gid) issues.push('アクティビストIDが未設定');
  if (outcome.suspicious) issues.push(`結末欄に「${s(r.outcome)}」（列ずれの疑い）`);
  if (tk.length === 0) issues.push('銘柄コードが未整備');
  if (evs.length === 0) issues.push('個別イベントが未登録');
  if (Number(r.eventCount) && Number(r.eventCount) !== evs.length) issues.push(`イベント数の記載(${r.eventCount})と登録件数(${evs.length})が不一致`);
  let latest = parseFuzzyDate(s(r.latestDate));
  for (const e of evs) if (e.date.sortKey > latest.sortKey && e.date.precision !== 'range') latest = e.date;
  return {
    id,
    groupId: gid,
    tickers: tk.map((t) => t.ticker),
    companyNames: tk.length ? tk.map((t) => t.name) : [s(r.targetCompany)],
    vehicleLabel: s(r.vehicle),
    legalEntityIds: veh.ids,
    vehicleMatch: veh.match,
    coHolders: s(r.coHolders),
    startDate: parseFuzzyDate(s(r.firstDate)),
    latestDate: latest,
    demandTags: parseTags(s(r.tags)),
    status: outcome.status,
    outcomeRaw: s(r.outcome),
    outcomeLabel: outcome.label,
    marketSegment: s(r.marketSegment),
    eventIds: evs.map((e) => e.id),
    documents: documentsFor(r),
    documentStatus: s(r.urlStatus),
    isNew: Boolean(r.isNew),
    hasEditorial: Boolean(ed),
    typology: ed?.typology ?? [],
    dataIssues: issues,
  };
});
const campaignById = new Map(campaigns.map((c) => [c.id, c]));

/* ---------------- demand links ---------------- */
const demandLinks: DemandLink[] = (demandLinkData as { links: DemandLink[] }).links ?? [];
const demandLinksByCampaign = new Map<string, DemandLink[]>();
for (const l of demandLinks) {
  const arr = demandLinksByCampaign.get(l.campaignId) ?? [];
  arr.push(l);
  demandLinksByCampaign.set(l.campaignId, arr);
}

/* ---------------- holdings (EDINET) ---------------- */
type RawFiling = Record<string, unknown>;
const entityByEdinet = new Map(entities.filter((e) => e.edinet).map((e) => [e.edinet!, e]));

/** groupIdはLegalEntity（vehicles）経由でのみ決定。照合できない提出者は空。 */
function resolveFilerGroupId(rawFiler: Raw): { filerEntityId: string; groupId: string } {
  const edinet = s(rawFiler.filerEdinet);
  const nameEn = s(rawFiler.filerNameEn);
  if (edinet) {
    const ent = entityByEdinet.get(edinet);
    if (ent) return { filerEntityId: ent.id, groupId: ent.groupId };
  }
  if (nameEn) {
    const n = norm(nameEn);
    const ent = entities.find((e) => norm(e.nameEn) === n || norm(e.nameJp) === n);
    if (ent) return { filerEntityId: ent.id, groupId: ent.groupId };
  }
  return { filerEntityId: '', groupId: '' };
}

/** 同じedinetDocIdは1回だけ数える（二重計上防止）。 */
const seenDocIds = new Set<string>();
const rawFilings = (holdingData as { filings: RawFiling[] }).filings ?? [];
const filingsByTicker = new Map<string, HoldingFiling[]>();
const allFilings: HoldingFiling[] = [];
const filingByEventId = new Map<string, HoldingFiling>();

for (const r of rawFilings) {
  const docId = s(r.edinetDocId);
  if (docId && seenDocIds.has(docId)) continue;
  if (docId) seenDocIds.add(docId);
  const { filerEntityId, groupId } = resolveFilerGroupId(r);
  const ticker = s(r.ticker);
  const pct = Number(r.pctReported);
  const tradesRaw = r.trades60d as RawFiling | undefined;
  const jointDetailRaw = r.jointHoldersDetail as { name: string; pctAfter?: number }[] | undefined;
  const filing: HoldingFiling = {
    id: s(r.id) || `HF-${allFilings.length + 1}`,
    edinetDocId: docId,
    filerEntityId,
    groupId,
    ticker,
    obligationDate: parseFuzzyDate(s(r.obligationDate)),
    submitDate: parseFuzzyDate(s(r.submitDate)),
    shares: Number(r.shares) || 0,
    pctReported: pct,
    pctExTreasury: r.pctExTreasury ? Number(r.pctExTreasury) : undefined,
    purpose: s(r.purpose) || undefined,
    jointHolders: s(r.jointHolders).split(/[,、]\s*/).filter(Boolean),
    source: s(r.source),
    changeTag: '不明',
    reportType: (s(r.reportType) as '大量保有報告書' | '変更報告書') || undefined,
    reportNo: r.reportNo ? Number(r.reportNo) : undefined,
    reason: s(r.reason) || undefined,
    filerName: s(r.filerName) || undefined,
    pctBefore: r.pctBefore !== undefined && r.pctBefore !== '' ? Number(r.pctBefore) : undefined,
    pctAfter: r.pctAfter !== undefined && r.pctAfter !== '' ? Number(r.pctAfter) : undefined,
    sharesAfter: r.sharesAfter ? Number(r.sharesAfter) : undefined,
    issuedShares: r.issuedShares ? Number(r.issuedShares) : undefined,
    importantProposal: s(r.importantProposal) || undefined,
    trades60d: tradesRaw ? {
      acquiredShares: tradesRaw.acquiredShares != null ? Number(tradesRaw.acquiredShares) : undefined,
      disposedShares: tradesRaw.disposedShares != null ? Number(tradesRaw.disposedShares) : undefined,
      onMarket: tradesRaw.onMarket != null ? Number(tradesRaw.onMarket) : undefined,
      offMarket: tradesRaw.offMarket != null ? Number(tradesRaw.offMarket) : undefined,
      priceRange: s(tradesRaw.priceRange) || undefined,
    } : undefined,
    fundsThousandYen: r.fundsThousandYen ? Number(r.fundsThousandYen) : undefined,
    jointHoldersDetail: jointDetailRaw?.map((j) => ({ name: s(j.name), pctAfter: j.pctAfter != null ? Number(j.pctAfter) : undefined })),
    jointTotalBefore: r.jointTotalBefore != null && r.jointTotalBefore !== '' ? Number(r.jointTotalBefore) : undefined,
    jointTotalAfter: r.jointTotalAfter != null && r.jointTotalAfter !== '' ? Number(r.jointTotalAfter) : undefined,
    eventId: s(r.eventId) || undefined,
    sourceUrl: s(r.sourceUrl) || undefined,
    verified: Boolean(r.verified),
  };
  allFilings.push(filing);
  if (filing.eventId) filingByEventId.set(filing.eventId, filing);
}

/** 同じgroupId+tickerの報告を時系列で並べ、変動タグを自動判定。共同保有報告書の合計値を優先。 */
const filingSeq = new Map<string, HoldingFiling[]>();
for (const f of allFilings) {
  const key = `${f.groupId}:${f.ticker}`;
  const arr = filingSeq.get(key) ?? [];
  arr.push(f);
  filingSeq.set(key, arr);
}
for (const arr of filingSeq.values()) {
  arr.sort((a, b) => a.obligationDate.sortKey.localeCompare(b.obligationDate.sortKey));
  let prevPct = 0;
  for (const f of arr) {
    if (prevPct === 0 && f.pctReported >= 5) f.changeTag = '新規5%超';
    else if (f.pctReported < 5 && prevPct >= 5) f.changeTag = '5%未満へ低下';
    else if (f.pctReported < prevPct && prevPct > 0) f.changeTag = '売り抜け開始';
    else if (f.pctReported > prevPct) f.changeTag = '買い増し';
    else f.changeTag = '不明';
    prevPct = f.pctReported;
  }
}
for (const f of allFilings) {
  const arr = filingsByTicker.get(f.ticker) ?? [];
  arr.push(f);
  filingsByTicker.set(f.ticker, arr);
}

/** filingにeventIdがある場合、対応イベントのholdingをfilingデータで上書き。 */
const eventById = new Map(events.map((e) => [e.id, e]));
for (const f of allFilings) {
  if (!f.eventId) continue;
  const ev = eventById.get(f.eventId);
  if (!ev) continue;
  ev.holding = {
    value: f.pctAfter ?? f.pctReported,
    previous: f.pctBefore,
    provenance: 'filing' as const,
  };
  ev.publishedDate = f.submitDate;
  ev.publishedBasis = '提出日';
  ev.sourceUrl = f.sourceUrl ?? ev.sourceUrl;
}

/** eventIdを持たないfilingは後で生成（companies構築後）。 */
const _pendingFilings = allFilings.filter((f) => !f.eventId);

/* ---------------- companies ---------------- */
const linkByTicker = new Map((linkageRows as Raw[]).map((l) => [s(l.ticker), l]));
const legacyCompanyByTicker = new Map(legacyCompanies.map((c) => [c.ticker, c]));
const companyMap = new Map<string, Company>();
for (const c of campaigns) {
  const tk = campaignTickers.get(c.id) ?? [];
  tk.forEach((t) => {
    let co = companyMap.get(t.ticker);
    if (!co) {
      const link = linkByTicker.get(t.ticker);
      const seg = s(link?.marketSegment) || c.marketSegment;
      co = {
        ticker: t.ticker,
        name: s(link?.nameJp) && !s(link?.nameJp).includes('/') ? s(link?.nameJp) : t.name.replace(/（参考）/, ''),
        marketSegment: seg,
        listing: /上場廃止|\(旧\)/.test(seg + (s(link?.ticker) || '')) || (campaignRows as Raw[]).some((r) => s(r.ticker).includes(`${t.ticker}(旧)`)) ? 'delisted' : seg ? 'listed' : 'unknown',
        sector: legacyCompanyByTicker.get(t.ticker)?.sector,
        groupIds: [],
        campaignIds: [],
        ongoingCount: 0,
        demandCategoryIds: [],
        demandTagCodes: [],
        latestHoldings: [],
      };
      companyMap.set(t.ticker, co);
    }
    if (!co.marketSegment && c.marketSegment) co.marketSegment = c.marketSegment;
    if (/上場廃止/.test(c.marketSegment)) co.listing = 'delisted';
    co.campaignIds.push(c.id);
    if (c.groupId && !co.groupIds.includes(c.groupId)) co.groupIds.push(c.groupId);
    if (c.status === 'ongoing') co.ongoingCount++;
    for (const tag of c.demandTags) {
      if (!co.demandTagCodes.includes(tag.code)) co.demandTagCodes.push(tag.code);
      if (!co.demandCategoryIds.includes(tag.categoryId)) co.demandCategoryIds.push(tag.categoryId);
    }
    if (!co.latestDate || c.latestDate.sortKey > co.latestDate.sortKey) co.latestDate = c.latestDate;
  });
}
for (const co of companyMap.values()) {
  for (const gid of co.groupIds) {
    const hit = events.find((e) => e.ticker === co.ticker && e.groupId === gid && e.holding);
    if (hit?.holding) co.latestHoldings.push({ groupId: gid, reading: hit.holding, date: hit.date, eventId: hit.id });
  }
  co.latestHoldings.sort((a, b) => b.reading.value - a.reading.value);
  // order groups: those with holdings first by size, then by campaign recency
  co.groupIds.sort((a, b) => {
    const ha = co.latestHoldings.find((h) => h.groupId === a)?.reading.value ?? -1;
    const hb = co.latestHoldings.find((h) => h.groupId === b)?.reading.value ?? -1;
    return hb - ha;
  });
}
const companies = [...companyMap.values()];

/** eventIdを持たないfilingから売買イベントを生成（companyMap構築後）。 */
for (const f of _pendingFilings) {
  const co = companyMap.get(f.ticker);
  const g = groupById.get(f.groupId);
  const camp = campaigns.find((c) => c.groupId === f.groupId && c.tickers.includes(f.ticker));
  const ev: ActivityEvent = {
    id: f.id,
    campaignId: camp?.id ?? '',
    groupId: f.groupId,
    ticker: f.ticker,
    companyName: co?.name ?? '',
    date: f.obligationDate,
    categories: ['holding'],
    subtype: f.changeTag,
    rawType: f.reportType ?? '変更報告書',
    demands: [],
    outcomeRaw: '',
    summary: `${g?.shortName ?? f.filerName ?? ''}が${co?.name ?? f.ticker}の保有比率を${f.pctBefore !== undefined ? `${f.pctBefore}%→` : ''}${f.pctAfter ?? f.pctReported}%に変更`,
    holding: {
      value: f.pctAfter ?? f.pctReported,
      previous: f.pctBefore,
      provenance: 'filing' as const,
    },
    sourceUrl: f.sourceUrl,
    mediaTags: [],
    publishedDate: f.submitDate,
    publishedBasis: '提出日',
    isMajor: computeMajor({ categories: ['holding'], subtype: f.changeTag, holding: { value: f.pctAfter ?? f.pctReported, previous: f.pctBefore } }),
  };
  events.push(ev);
  if (ev.campaignId) {
    const arr = eventsByCampaign.get(ev.campaignId) ?? [];
    arr.push(ev);
    eventsByCampaign.set(ev.campaignId, arr);
    const camp2 = campaignById.get(ev.campaignId);
    if (camp2 && !camp2.eventIds.includes(ev.id)) camp2.eventIds.push(ev.id);
  }
}
events.sort((a, b) => compareDesc(a.date, b.date) || (a.id < b.id ? 1 : -1));

/* ---------------- proposals / proxy advisors ---------------- */
const proposals = proposalData.proposals as Proposal[];
const recommendations = proposalData.recommendations as AdvisorRecommendation[];
const proxyAdvisors = proxyData.advisors as ProxyAdvisor[];

/* ---------------- dataset meta ---------------- */
const otherEvents = events.filter((e) => e.categories[0] === 'other');
const meta: DatasetMeta = {
  version: manifest.version,
  asOf: manifest.generatedAt,
  source: manifest.source,
  counts: {
    groups: groups.length,
    entities: entities.length,
    campaigns: campaigns.length,
    events: events.length,
    companies: companies.length,
    documents: campaigns.reduce((n, c) => n + c.documents.length, 0),
  },
  issues: [
    {
      id: 'vehicle_unmatched',
      label: '案件の主要vehicle表記がVehicleマスタと未照合',
      count: campaigns.filter((c) => c.vehicleMatch === 'unmatched').length,
      detail: '推測で結合せず「未照合」として原表記を表示しています。',
    },
    {
      id: 'outcome_shift',
      label: '結末欄にURL確認値が入っている（列ずれの疑い）',
      count: campaigns.filter((c) => c.dataIssues.some((i) => i.includes('列ずれ'))).length,
      detail: '「生きている」「プレスのみ」等。状況は「未整備」として扱います。',
    },
    {
      id: 'date_imprecise',
      label: '日付が月・年・期間単位のイベント',
      count: events.filter((e) => e.date.precision !== 'day').length,
      detail: '月単位は月初、期間は開始年で並べ替えています。',
    },
    {
      id: 'no_events',
      label: '個別イベントが未登録の案件',
      count: campaigns.filter((c) => c.eventIds.length === 0).length,
      detail: '案件サマリーのみ存在します。',
    },
    {
      id: 'event_unclassified',
      label: '類型ルールに当てはまらないイベント',
      count: otherEvents.length,
      detail: otherEvents.map((e) => e.rawType).join(' / ') || '—',
    },
    {
      id: 'holding_extracted',
      label: '保有比率は要約文からの抽出値',
      count: events.filter((e) => e.holding).length,
      detail: '大量保有報告書の原本とは未照合。',
    },
  ],
};

/* ---------------- export ---------------- */
export const store = {
  groups,
  groupById,
  entities,
  events,
  eventsByCampaign,
  campaigns,
  campaignById,
  companies,
  companyByTicker: companyMap,
  proposals,
  recommendations,
  proxyAdvisors,
  demandLinks,
  demandLinksByCampaign,
  holdings: allFilings,
  holdingsByTicker: filingsByTicker,
  filingByEventId,
  meta,
  editorialFor,
};
export type Store = typeof store;
export { compareAsc, compareDesc };
