import type { ActorClass, CampaignStatus, DemandCategory, DemandCategoryId, EventCategory } from './types';

/* ----------------------------------------------------------------------------
 * Demand taxonomy (要求分類) – maps existing tags.json codes into a hierarchy.
 * Existing codes are never deleted; new categories only group them.
 * Categories without codes yet (経営改革 etc.) are listed in docs as backlog.
 * ------------------------------------------------------------------------- */
export const DEMAND_CATEGORIES: DemandCategory[] = [
  { id: 'return', label: '株主還元', description: '増配・自社株買い・大規模還元', codes: ['BUYBACK'] },
  { id: 'capital', label: '資本政策', description: '余剰資本圧縮・ROE/PBR改善・資本構成見直し', codes: ['CAPEFF'] },
  { id: 'portfolio', label: '事業ポートフォリオ', description: '事業売却・分離・スピンオフ', codes: ['DIVEST', 'SPINOFF'] },
  { id: 'control', label: 'M&A・支配権', description: 'MBO・非公開化・TOB・買収防衛策', codes: ['PRIVATIZE', 'POISONPILL'] },
  { id: 'governance', label: 'ガバナンス', description: '取締役選任・解任、ESG', codes: ['BOARD', 'ESG'] },
  { id: 'listing', label: '上場構造', description: '親子上場解消・少数株主保護', codes: ['PARENT_SUB'] },
  { id: 'tactic', label: '活動手法', description: '公開メディアキャンペーン等（要求内容ではなく手法）', codes: ['MEDIA'], isTactic: true },
  { id: 'other', label: 'その他', description: '分類外', codes: ['OTHER'] },
];

export const DEMAND_CATEGORY_BY_ID = Object.fromEntries(DEMAND_CATEGORIES.map((c) => [c.id, c])) as Record<
  DemandCategoryId,
  DemandCategory
>;

export function categoryForCode(code: string): DemandCategoryId {
  return DEMAND_CATEGORIES.find((c) => c.codes.includes(code))?.id ?? 'other';
}

/* ----------------------------------------------------------------------------
 * Event categories (A 売買 / B 要求 / C 対応 / D 結果)
 * ------------------------------------------------------------------------- */
export const EVENT_CATEGORY_META: Record<EventCategory, { label: string; short: string; description: string }> = {
  holding: { label: '売買', short: '売買', description: '大量保有報告書・変更報告書' },
  demand: { label: '要求', short: '要求', description: '公開書簡・株主提案・TOB提案など' },
  response: { label: '対応', short: '対応', description: '発行体の方針公表・受入・反論・防衛策など' },
  result: { label: '結果', short: '結果', description: '株主総会の決議・TOBの成否など' },
  other: { label: '未分類', short: '他', description: '類型が分類外' },
};

export const EVENT_CATEGORY_ORDER: EventCategory[] = ['holding', 'demand', 'response', 'result'];

interface Rule {
  test: RegExp;
  categories: EventCategory[];
  subtype: string;
}

/**
 * Ordered rules from raw `eventType` strings to normalized categories.
 * Order matters: combined types ("5%報告/公開書簡") are matched first.
 * Unmatched types fall into "other" and are reported in dataset issues.
 */
const EVENT_RULES: Rule[] = [
  // combined
  { test: /^(5%報告|大量保有).*(公開書簡|プレゼン|公開キャンペーン)/, categories: ['demand', 'holding'], subtype: '保有判明＋要求公表' },
  { test: /^5%報告\/訴訟/, categories: ['demand', 'holding'], subtype: '保有判明＋法的手続' },
  { test: /^5%報告\/エンゲージ/, categories: ['demand', 'holding'], subtype: '保有判明＋対話' },
  { test: /^大量保有・経営陣応諾/, categories: ['holding', 'response'], subtype: '保有判明＋企業受入' },
  { test: /^変更報告書\/価格交渉/, categories: ['holding', 'result'], subtype: '変更報告＋価格交渉' },
  { test: /^継続保有・(株主提案|エンゲージ)/, categories: ['demand'], subtype: '株主提案・対話（継続）' },
  // results (third party / procedure)
  { test: /^(株主総会|EGM\(臨時総会\)|EGM$)/, categories: ['result'], subtype: '株主総会決議' },
  { test: /^TOB成立/, categories: ['result'], subtype: 'TOB成立' },
  { test: /^TOB不成立/, categories: ['result'], subtype: 'TOB不成立' },
  { test: /^TOB撤退/, categories: ['result'], subtype: 'TOB撤回' },
  { test: /^取締役選任/, categories: ['result'], subtype: '取締役選任' },
  { test: /^プライム抵触/, categories: ['result'], subtype: '取引所基準への抵触' },
  // company responses
  { test: /^経営陣応諾/, categories: ['response'], subtype: '要求受入・方針公表' },
  { test: /^取締役会決議/, categories: ['response'], subtype: '取締役会決議' },
  { test: /^資産売却発表/, categories: ['response'], subtype: '資産売却公表' },
  { test: /^防衛策発動/, categories: ['response'], subtype: '買収防衛策' },
  { test: /^会長就任/, categories: ['response'], subtype: '経営陣への参画' },
  // acquirer / bid actions (shown as demand-side actions by the actor)
  { test: /^(TOB提案|TOB発表|敵対的TOB|対抗TOB|カウンターMBO|非公開化検討|TOB$)/, categories: ['demand'], subtype: 'TOB・買収提案' },
  { test: /^TOB価格引上/, categories: ['demand'], subtype: 'TOB価格引上げ' },
  // holding behaviour
  { test: /^TOB応募/, categories: ['holding'], subtype: 'TOBへの応募' },
  { test: /^(撤退\/売却|撤退|売却)$/, categories: ['holding'], subtype: '売却・撤退（記載）' },
  { test: /^(大量保有\(増額\)|継続保有・買い増し)/, categories: ['holding'], subtype: '買い増し' },
  { test: /^(継続保有|大量保有\(継続\))$/, categories: ['holding'], subtype: '保有継続' },
  { test: /^(変更報告書?|5%報告\/変更報告)$/, categories: ['holding'], subtype: '変更報告' },
  { test: /^5%報告観測/, categories: ['holding'], subtype: '保有観測（報道）' },
  { test: /^参考：一時保有/, categories: ['holding'], subtype: '一時保有（参考）' },
  { test: /^大量買付通知/, categories: ['holding'], subtype: '大量買付通知' },
  { test: /^(5%報告|大量保有|初投資|株式取得|取得開始|取得契約|市場外取得|PIPE参加)/, categories: ['holding'], subtype: '新規保有判明・取得' },
  // demands
  { test: /^(株主提案|継続株主提案)/, categories: ['demand'], subtype: '株主提案' },
  { test: /^プロキシファイト/, categories: ['demand'], subtype: 'プロキシーファイト' },
  { test: /^EGM要求/, categories: ['demand'], subtype: '臨時総会招集請求' },
  { test: /^公開書簡/, categories: ['demand'], subtype: '公開書簡' },
  { test: /^(公開キャンペーン|公開資料)/, categories: ['demand'], subtype: '公開キャンペーン・資料' },
  { test: /^公開反対/, categories: ['demand'], subtype: '公開反対' },
  { test: /^(エンゲージ|継続エンゲージ|再エンゲージ|エンゲージメント)/, categories: ['demand'], subtype: '対話（公表事実）' },
  { test: /^ショートレポート/, categories: ['demand'], subtype: 'ショートレポート' },
  { test: /^(提訴請求|株主代表訴訟|価格決定申立)/, categories: ['demand'], subtype: '法的手続' },
  { test: /^KKR交渉打切/, categories: ['demand'], subtype: '売却拒否・交渉' },
];

export function classifyEventType(raw: string): { categories: EventCategory[]; subtype: string } {
  const r = raw.trim();
  for (const rule of EVENT_RULES) if (rule.test.test(r)) return { categories: rule.categories, subtype: rule.subtype };
  return { categories: ['other'], subtype: r || '未分類' };
}

/** Thresholds where a holding crossing is considered major. */
const HOLDING_THRESHOLDS = [10, 20, 33.4];

/** Subtypes that are always major regardless of holding values. */
const MAJOR_HOLDING_SUBTYPES = new Set(['新規保有判明・取得', '保有判明＋要求公表']);
const MAJOR_DEMAND_SUBTYPES = new Set(['株主提案', 'プロキシーファイト', '臨時総会招集請求', 'TOB・買収提案']);
const MAJOR_RESULT_SUBTYPES = new Set(['株主総会決議', 'TOB成立', 'TOB不成立']);
const MAJOR_RESPONSE_SUBTYPES = new Set(['要求受入・方針公表', '買収防衛策']);

/** Check whether a holding change crosses a major threshold (10% / 20% / 33.4%). */
function crossesThreshold(prev: number, curr: number): boolean {
  return HOLDING_THRESHOLDS.some((t) => (prev < t && curr >= t) || (prev >= t && curr < t));
}

export interface MajorInput {
  categories: EventCategory[];
  subtype: string;
  holding?: { value: number; previous?: number };
}

/** Compute whether an event is "major" based on the new rules. */
export function computeMajor(input: MajorInput): boolean {
  const { categories, subtype, holding } = input;
  const cats = categories;
  if (cats.includes('holding')) {
    if (MAJOR_HOLDING_SUBTYPES.has(subtype)) return true;
    if (holding) {
      const prev = holding.previous ?? 0;
      const curr = holding.value;
      if (prev === 0 && curr >= 5) return true;
      if (prev > 0 && crossesThreshold(prev, curr)) return true;
    }
    return false;
  }
  if (cats.includes('demand') && MAJOR_DEMAND_SUBTYPES.has(subtype)) return true;
  if (cats.includes('result') && MAJOR_RESULT_SUBTYPES.has(subtype)) return true;
  if (cats.includes('response') && MAJOR_RESPONSE_SUBTYPES.has(subtype)) return true;
  return false;
}

/** Human-readable definition of what makes an event "major". */
export function majorDefinition(): string {
  return '重要な動きの定義：売買は新規5%超または10%・20%・33.4%の閾値をまたぐ変動。要求は株主提案・臨時総会招集請求・プロキシーファイト・TOB／買収提案。結果は株主総会決議・TOB成立・TOB不成立。対応は要求受入・買収防衛策。';
}

/** Subtypes treated as "major" in feeds. */
export const MAJOR_SUBTYPES = new Set([
  '新規保有判明・取得',
  '保有判明＋要求公表',
  '株主提案',
  'プロキシーファイト',
  '臨時総会招集請求',
  'TOB・買収提案',
  '株主総会決議',
  'TOB成立',
  'TOB不成立',
  '要求受入・方針公表',
  '買収防衛策',
]);

/* ----------------------------------------------------------------------------
 * Campaign outcome normalization
 * Some rows carry URL-check values ("生きている", "プレスのみ") in the outcome
 * column – a column-shift in the source sheet. Those become "unknown".
 * ------------------------------------------------------------------------- */
const OUTCOME_MAP: Record<string, { status: CampaignStatus; label: string }> = {
  継続中: { status: 'ongoing', label: '進行中' },
  係争中: { status: 'ongoing', label: '係争中' },
  可決: { status: 'resolved', label: '可決' },
  一部可決: { status: 'resolved', label: '一部可決' },
  否決: { status: 'resolved', label: '否決' },
  撤回: { status: 'resolved', label: '撤回' },
  TOB成立: { status: 'resolved', label: 'TOB成立' },
  TOB不成立: { status: 'resolved', label: 'TOB不成立' },
  和解: { status: 'resolved', label: '和解' },
  経営陣応諾: { status: 'resolved', label: '経営陣応諾' },
  部分達成: { status: 'resolved', label: '部分達成' },
  達成: { status: 'resolved', label: '達成' },
  撤退: { status: 'exit_reported', label: '売却・撤退' },
};

export function normalizeOutcome(raw: string): { status: CampaignStatus; label: string; suspicious: boolean } {
  const hit = OUTCOME_MAP[raw.trim()];
  if (hit) return { ...hit, suspicious: false };
  return { status: 'unknown', label: '—', suspicious: raw.trim() !== '' };
}

export const STATUS_META: Record<CampaignStatus, { label: string; description: string }> = {
  ongoing: { label: '進行中', description: '継続中・係争中のキャンペーン' },
  resolved: { label: '決着', description: '総会結果・TOB成否・応諾など直近の帰結が記録されたキャンペーン' },
  exit_reported: { label: '売却・撤退', description: '「撤退」と記録。保有比率の低下のみを根拠としたものを含む可能性あり' },
  unknown: { label: '—', description: '結末欄が空欄、または列ずれの疑いがあるキャンペーン' },
};

/* ----------------------------------------------------------------------------
 * Actor classification + short names
 * ------------------------------------------------------------------------- */
export function actorClassFor(category: string): ActorClass {
  const c = category.toLowerCase();
  if (c.includes('founder')) return 'founder';
  if (c.startsWith('strategic')) return 'strategic';
  if (c === 'pe') return 'pe';
  if (c.startsWith('public')) return 'public';
  if (c.includes('event') || c.includes('distressed')) return 'event_driven';
  if (c.includes('activist') || c.includes('wolf')) return 'activist';
  if (c.includes('engagement')) return 'engagement';
  return 'activist';
}

export const ACTOR_CLASS_META: Record<ActorClass, { label: string; isActivist: boolean }> = {
  activist: { label: 'アクティビスト型', isActivist: true },
  engagement: { label: 'エンゲージメント型', isActivist: true },
  event_driven: { label: 'イベントドリブン', isActivist: true },
  pe: { label: 'PEファンド', isActivist: false },
  strategic: { label: '事業会社・戦略的買収者', isActivist: false },
  founder: { label: '創業家', isActivist: false },
  public: { label: '公的・公募ファンド', isActivist: false },
};

/** Display names (簡易表記). Proxia_DB (アクティビスト).xlsx defines 12; others follow the same style. */
export const SHORT_NAMES: Record<string, string> = {
  A001: 'エフィッシモ・キャピタル',
  A002: 'シルチェスター・インターナショナル',
  A003: 'いちごアセットマネジメント',
  A004: '3Dインベストメント・パートナーズ',
  A005: 'オアシス・マネジメント',
  A006: 'ダルトン・インベストメンツ',
  A007: 'ニッポン・アクティブ・バリュー・ファンド',
  A008: '旧村上ファンド系（シティインデックスイレブンス等）',
  A009: 'ストラテジックキャピタル',
  A010: 'エリオット・マネジメント',
  A011: 'バリューアクト・キャピタル',
  A012: 'サード・ポイント',
  A013: 'ファラロン・キャピタル',
  A014: 'パリサー・キャピタル',
  A015: 'アセット・バリュー・インベスターズ',
  A016: '山内ナンバーテン・ファミリーオフィス',
  A017: 'タイヨウ・パシフィック・パートナーズ',
  A018: 'みさき投資',
  A020: 'シンフォニー・フィナンシャル・パートナーズ',
  A021: 'リム・アドバイザーズ',
  A022: 'インダス・キャピタル・パートナーズ',
  A023: 'ひびき・パース・アドバイザーズ',
  A025: 'ジャパン・アクティベーション・キャピタル',
  A048: 'セビアン・キャピタル',
};

/** Legacy route ids used by older pages (src/data/activists.ts) */
export const LEGACY_ACTIVIST_IDS: Record<string, string> = {
  oasis: 'A005',
  elliott: 'A010',
  murakami: 'A008',
  '3d': 'A004',
  effissimo: 'A001',
  palliser: 'A014',
  valueact: 'A011',
  yfo: 'A016',
};

/** Legacy case slugs used by src/data/cases.ts, standstill.ts, advisors.ts */
export const LEGACY_CASE_SLUGS: Record<string, string> = {
  'oasis-kao': 'oasis_kao_001',
  'elliott-toyota-industries': 'elliott_toyota_industries_001',
  'murakami-yomeishu': 'murakami_yomeishu_001',
  '3d-fujisoft': '3d_fujisoft_001',
  'yfo-toyo': 'yfo_toyo_001',
  'palliser-ajinomoto': 'palliser_ajinomoto_001',
};
