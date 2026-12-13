/** Proxia domain types — Layer 1 (facts) + Layer 2 (derived) + API result shapes. */

/* ----------------------------------------------------------------------------
 * FuzzyDate (shared by dates.ts, taxonomy.ts, types.ts)
 * ------------------------------------------------------------------------- */
export interface FuzzyDate {
  raw: string;
  sortKey: string;
  precision: 'day' | 'month' | 'year' | 'range' | 'unknown';
  uncertain?: boolean;
}

/* ----------------------------------------------------------------------------
 * Demand taxonomy types (shared by taxonomy.ts)
 * ------------------------------------------------------------------------- */
export type DemandCategoryId =
  | 'return'
  | 'capital'
  | 'portfolio'
  | 'control'
  | 'governance'
  | 'listing'
  | 'tactic'
  | 'other';

export interface DemandCategory {
  id: DemandCategoryId;
  label: string;
  description: string;
  codes: string[];
  isTactic?: boolean;
}

export interface DemandTag {
  code: string;
  label: string;
  categoryId: DemandCategoryId;
}

/* ----------------------------------------------------------------------------
 * Confidence / provenance
 * ------------------------------------------------------------------------- */
export type ConfidenceLevel = 'A' | 'B' | 'C';

export type Provenance = 'extracted' | 'filing' | 'estimate';

export interface HoldingReading {
  value: number;
  previous?: number;
  provenance: Provenance;
}

/* ----------------------------------------------------------------------------
 * Actor classification
 * ------------------------------------------------------------------------- */
export type ActorClassId =
  | 'activist'
  | 'activist Hedgefund'
  | 'activist Individual'
  | 'passive Indexer'
  | 'passive Other'
  | 'strategic';

export type ActorClass =
  | 'activist'
  | 'engagement'
  | 'event_driven'
  | 'pe'
  | 'strategic'
  | 'founder'
  | 'public';

/* ----------------------------------------------------------------------------
 * Layer 1: Entities (facts)
 * ------------------------------------------------------------------------- */

export interface LegalEntity {
  id: string;
  groupId: string;
  nameJp: string;
  nameEn: string;
  label?: string;
  role?: string;
  edinet?: string;
  edinetCode?: string;
  address?: string;
  representative?: string;
  confidence?: ConfidenceLevel;
  notes?: string;
  isPrimary?: boolean;
}

export interface ActorGroup {
  id: string;
  shortName: string;
  nameJp: string;
  nameEn: string;
  actorClass: ActorClass;
  rawCategory: string;
  strategy?: string;
  hostility?: string;
  hq: string;
  founded?: number;
  founder?: string;
  specialty?: string;
  edinet?: string;
  confidence?: ConfidenceLevel;
  notes?: string;
  profile?: string;
  representative?: string;
  aumEstimate?: { label: string; provenance: 'estimate'; source: string };
}

export interface Company {
  ticker: string;
  name: string;
  marketSegment: string;
  listing: 'listed' | 'delisted' | 'unknown';
  /** Sector exists only for a handful of companies in legacy companies.ts (unsourced). */
  sector?: string;
  groupIds: string[];
  campaignIds: string[];
  ongoingCount: number;
  latestDate?: FuzzyDate;
  demandCategoryIds: DemandCategoryId[];
  demandTagCodes: string[];
  /** Latest extracted holding per group (if any). */
  latestHoldings: { groupId: string; reading: HoldingReading; date: FuzzyDate; eventId: string }[];
}

export type CampaignStatus = 'ongoing' | 'resolved' | 'exit_reported' | 'unknown';

export interface SourceDoc {
  url: string;
  label: string;
  kind: 'site' | 'deck' | 'letter' | 'press' | 'filing' | 'report' | 'other';
  lang?: 'JP' | 'EN';
  /** e.g. "site_jp:OK" access check from decks.json */
  accessNote?: string;
  date?: string;
}

export interface Campaign {
  id: string;
  groupId: string;
  tickers: string[];
  companyNames: string[];
  /** Vehicle label as written in the source row. */
  vehicleLabel: string;
  /** Legal entities matched from the vehicle master. Empty = not reconciled. */
  legalEntityIds: string[];
  vehicleMatch: 'matched' | 'partial' | 'unmatched';
  coHolders: string;
  startDate: FuzzyDate;
  latestDate: FuzzyDate;
  demandTags: DemandTag[];
  status: CampaignStatus;
  outcomeRaw: string;
  outcomeLabel: string;
  marketSegment: string;
  eventIds: string[];
  documents: SourceDoc[];
  documentStatus: string; // 充実 / 部分 / なし
  isNew: boolean;
  hasEditorial: boolean;
  typology: string[];
  dataIssues: string[];
}

export type EventCategory = 'holding' | 'demand' | 'response' | 'result' | 'other';

export interface ActivityEvent {
  id: string;
  campaignId: string;
  groupId: string;
  ticker?: string;
  companyName: string;
  date: FuzzyDate;
  publishedDate?: FuzzyDate;
  publishedBasis?: string;
  subtype: string;
  summary: string;
  categories: EventCategory[];
  demands: { tag: DemandTag; basis: 'tag' }[];
  holding?: { previous?: number; value: number; provenance: Provenance };
  outcomeRaw?: string;
  isMajor: boolean;
  rawType: string;
  sourceUrl?: string;
  mediaTags: string[];
}

/* ----------------------------------------------------------------------------
 * Proposals / voting / proxy advisors
 * ------------------------------------------------------------------------- */

export type Recommendation = '賛成' | '中立' | '反対';

export interface Proposal {
  id: string;
  ticker: string;
  campaignId?: string;
  meetingDate: string;
  meetingType: 'AGM' | 'EGM';
  proposer: string; // group id or "company"
  itemNo: string;
  title: string;
  iss?: Recommendation;
  glassLewis?: Recommendation;
  forPct?: number;
  result?: '可決' | '否決' | '取下げ';
  source: string;
  confidence: ConfidenceLevel;
  note?: string;
}

export interface AdvisorRecommendation {
  id: string;
  proposalId: string;
  advisorId: string;
  date: string;
  summary: string;
  conclusion: string;
  reasons: string[];
  source: string;
}

export interface ProxyAdvisor {
  id: string;
  shortName: string;
  name: string;
  hq: string;
  founded: string;
  traits: string[];
}

/** 助言会社の推奨と結果の一致判定。 */
export type RecMatch = '一致' | '不一致';

/** 助言会社ページの一覧カード用統計。 */
export interface ProxyAdvisorStats {
  advisor: ProxyAdvisor;
  recCount: number;
  matchCount: number;
}

/** 助言会社詳細ページの推奨行（議案＋両社の推奨＋一致判定）。 */
export interface AdvisorRecRow {
  proposal: Proposal;
  rec: AdvisorRecommendation;
  otherAdvisorId: string;
  otherRec?: Recommendation;
  otherNote?: string;
  match: RecMatch;
}

/** 助言会社詳細ページの全体バンドル。 */
export interface ProxyAdvisorDetailBundle {
  advisor: ProxyAdvisor;
  rows: AdvisorRecRow[];
  recCount: number;
  matchCount: number;
}

/* ----------------------------------------------------------------------------
 * Editorial (existing content re-attached)
 * ------------------------------------------------------------------------- */

export interface CaseEditorialView {
  title?: string;
  subtitle?: string;
  typology: string[];
  overseasParallel?: string;
  tenQuestions: { id: number; q: string; a: string }[];
  whatsNext: { date: string; label: string; probability: string }[];
  stakeholders: { name: string; stance: string }[];
  publishedAt?: string;
  updatedAt?: string;
}

/* ----------------------------------------------------------------------------
 * API result shapes
 * ------------------------------------------------------------------------- */

export interface CompanyDetail {
  company: Company;
  groups: ActorGroup[];
  campaigns: Campaign[];
  events: ActivityEvent[];
  proposals: Proposal[];
  recommendations: AdvisorRecommendation[];
  documents: (SourceDoc & { campaignId: string })[];
  holdings: HoldingFiling[];
}

export interface ActivistDetail {
  group: ActorGroup;
  entities: LegalEntity[];
  campaigns: Campaign[];
  companies: Company[];
  events: ActivityEvent[];
  demandProfile: { category: DemandCategory; count: number }[];
  /** Raw vehicle labels in campaign rows that could not be reconciled to the master. */
  unmatchedVehicleLabels: string[];
  /** Filer names from holdings filings (報告書上の名義). */
  filerNames: string[];
  /** Holdings filings for this group. */
  holdings: HoldingFiling[];
}

export interface CaseDetail {
  campaign: Campaign;
  group?: ActorGroup;
  companies: Company[];
  entities: LegalEntity[];
  events: ActivityEvent[];
  otherCampaignsAtCompany: Campaign[];
  editorial?: CaseEditorialView;
  proposals: Proposal[];
}

export interface RelatedCase {
  campaign: Campaign;
  reasons: string[];
  score: number;
}

export interface DemandLink {
  campaignId: string;
  demandEventId: string;
  tagCode: string;
  responseEventIds: string[];
  resultEventIds: string[];
  assessment: string;
  note: string;
  source: string;
}

/** 大量保有報告書（EDINET）1件分。 */
export interface HoldingFiling {
  id: string;
  edinetDocId: string;
  filerEntityId: string;
  groupId: string;
  ticker: string;
  obligationDate: FuzzyDate;
  submitDate: FuzzyDate;
  shares: number;
  pctReported: number;
  pctExTreasury?: number;
  purpose?: string;
  jointHolders: string[];
  source: string;
  /** 自動判定の変動タグ。初回=新規5%超、増加=買い増し、初の減少=売り抜け開始、5%未満=5%未満へ低下。 */
  changeTag: '新規5%超' | '買い増し' | '売り抜け開始' | '5%未満へ低下' | '不明';
  /** 提出書類の種類。 */
  reportType?: '大量保有報告書' | '変更報告書';
  /** 報告書番号（変更報告書の何回目か）。 */
  reportNo?: number;
  /** 提出事由。 */
  reason?: string;
  /** 原本記載の提出者名（実際の名義）。 */
  filerName?: string;
  /** 変動前保有比率（%）。 */
  pctBefore?: number;
  /** 変動後保有比率（%）。pctReported と同義。 */
  pctAfter?: number;
  /** 変動後保有株数。 */
  sharesAfter?: number;
  /** 発行済株式等総数。 */
  issuedShares?: number;
  /** 重要提案行為等の記載。 */
  importantProposal?: string;
  /** 直近60日の取得・処分の内訳。 */
  trades60d?: {
    acquiredShares?: number;
    disposedShares?: number;
    onMarket?: number;
    offMarket?: number;
    priceRange?: string;
  };
  /** 取得資金（千円）。 */
  fundsThousandYen?: number;
  /** 共同保有者（名義と変動後比率）。 */
  jointHoldersDetail?: { name: string; pctAfter?: number }[];
  /** 連名報告の総括表の合計（変動前）。 */
  jointTotalBefore?: number;
  /** 連名報告の総括表の合計（変動後）。 */
  jointTotalAfter?: number;
  /** 対応する既存イベントのID。 */
  eventId?: string;
  /** 原本へのURL。 */
  sourceUrl?: string;
  /** 原本照合済みか。 */
  verified: boolean;
}

export interface SearchHit {
  kind: 'company' | 'activist' | 'demand';
  id: string;
  title: string;
  subtitle: string;
  href: string;
}

export interface DatasetMeta {
  version: string;
  asOf: string;
  source: string;
  counts: { groups: number; entities: number; campaigns: number; events: number; companies: number; documents: number };
  issues: { id: string; label: string; count: number; detail: string }[];
}

/* ----------------------------------------------------------------------------
 * Analytics (B6)
 * ------------------------------------------------------------------------- */

export interface AnalyticsYearRow {
  year: number;
  newCampaigns: number;
  newCompanies: number;
  isPartial: boolean;
}

export interface AnalyticsDemandRow {
  categoryId: DemandCategoryId;
  label: string;
  campaignCount: number;
  resolvedCount: number;
  successCount: number;
  successRate: number | null;
  isSmall: boolean;
}

export interface AnalyticsHoldingBand {
  band: string;
  count: number;
  successCount: number;
  resolvedCount: number;
  successRate: number | null;
  outcomes: Record<string, number>;
}

export interface AnalyticsTimeline {
  holdingToDemandDays: number[];
  demandToResultDays: number[];
  holdingToDemandMedian: number | null;
  holdingToDemandQ1: number | null;
  holdingToDemandQ3: number | null;
  demandToResultMedian: number | null;
  demandToResultQ1: number | null;
  demandToResultQ3: number | null;
  demandFirstCount: number;
}

export interface AnalyticsActivistRow {
  groupId: string;
  shortName: string;
  campaignCount: number;
  ongoingCount: number;
  companyCount: number;
  maxHoldingMedian: number | null;
  proposalCount: number;
  proposalPassCount: number;
  passRate: number | null;
  acceptCount: number;
  acceptRate: number | null;
}

export interface AnalyticsContestedYear {
  year: number;
  count: number;
}

export interface AnalyticsMonthRow {
  month: string;
  total: number;
  holding: number;
  demand: number;
  response: number;
  result: number;
}

/** 月(1〜12) × 4区分 のヒートマップ用セル。 */
export interface AnalyticsMonthHeatCell {
  month: number;
  category: EventCategory;
  count: number;
}

export interface AnalyticsAdvisorMatch {
  advisorId: string;
  shortName: string;
  recCount: number;
  matchCount: number;
  matchRate: number | null;
}

/** 各ブロックの結論文・対象件数・定義・リンク先。 */
export interface AnalyticsBlock {
  conclusion: string;
  n: number;
  definition: string;
  link?: { label: string; to: string };
}

export interface Analytics {
  years: AnalyticsYearRow[];
  demand: AnalyticsDemandRow[];
  holdingBands: AnalyticsHoldingBand[];
  timeline: AnalyticsTimeline;
  activists: AnalyticsActivistRow[];
  contestedYears: AnalyticsContestedYear[];
  contestedCompanies: { ticker: string; name: string; groupCount: number; groupNames: string[] }[];
  months: AnalyticsMonthRow[];
  monthHeat: AnalyticsMonthHeatCell[];
  advisorMatches: AnalyticsAdvisorMatch[];
  blocks: {
    years: AnalyticsBlock;
    demand: AnalyticsBlock;
    holdingBands: AnalyticsBlock;
    timeline: AnalyticsBlock;
    activists: AnalyticsBlock;
    contested: AnalyticsBlock;
    monthHeat: AnalyticsBlock;
    advisors: AnalyticsBlock;
  };
  highlights: string[];
}
