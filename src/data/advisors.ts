export type AdvisorCategory =
  | 'investment_bank'
  | 'law_firm'
  | 'proxy_solicitor'
  | 'pr_comms'
  | 'ir_consulting'
  | 'strategic_consultant';

export type AdvisorSide = 'activist' | 'defense' | 'both';

export interface AdvisorMandate {
  caseSlug: string;
  companyName: string;
  role: string;
  period: string;
  outcome: string;
  side: 'activist' | 'defense';
}

export interface LeagueTablePosition {
  year: number;
  rank: number;
  category: string;
  tableType: 'by_count' | 'by_quality';
}

export interface Advisor {
  id: string;
  nameEn: string;
  nameJp: string;
  category: AdvisorCategory;
  side: AdvisorSide;
  hq: string;
  founded: number | null;
  description: string;
  mandates: AdvisorMandate[];
  leagueTablePositions: LeagueTablePosition[];
  notableActivistClients: string[];
  notableCompanyClients: string[];
  website?: string;
}

export const advisors: Advisor[] = [
  {
    id: 'adv_nomura',
    nameEn: 'Nomura Securities',
    nameJp: '野村證券',
    category: 'investment_bank',
    side: 'both',
    hq: '東京',
    founded: 1925,
    description: '国内最大の証券会社。M&A助言・公開買付・ファイナンシャルアドバイザリーで防衛側・買収側双方に対応。アクティビスト案件では被ターゲット企業の防衛FAとして最多実績。',
    mandates: [
      { caseSlug: 'oasis-kao', companyName: '花王', role: 'Defense FA', period: '2024〜継続', outcome: '継続中', side: 'defense' },
      { caseSlug: 'elliott-toyota-industries', companyName: '豊田自動織機', role: 'MBO Advisory FA', period: '2025〜', outcome: '継続中', side: 'defense' },
    ],
    leagueTablePositions: [
      { year: 2025, rank: 1, category: 'Defense FA（国内）', tableType: 'by_count' },
      { year: 2024, rank: 1, category: 'Defense FA（国内）', tableType: 'by_count' },
    ],
    notableActivistClients: [],
    notableCompanyClients: ['4452', '6201', '9749'],
  },
  {
    id: 'adv_smbc_nikko',
    nameEn: 'SMBC Nikko Securities',
    nameJp: 'SMBC日興証券',
    category: 'investment_bank',
    side: 'defense',
    hq: '東京',
    founded: 1927,
    description: 'SMBCグループ傘下の大手証券。国内M&A・TOBにおける防衛アドバイザリーで豊富な実績を持つ。グループのメインバンク機能との連携が強み。',
    mandates: [
      { caseSlug: 'fujisoft-3d', companyName: '富士ソフト', role: 'Defense FA', period: '2023〜2024', outcome: 'KKR TOB成立', side: 'defense' },
    ],
    leagueTablePositions: [
      { year: 2025, rank: 3, category: 'Defense FA（国内）', tableType: 'by_count' },
    ],
    notableActivistClients: [],
    notableCompanyClients: ['9749'],
  },
  {
    id: 'adv_daiwa',
    nameEn: 'Daiwa Securities',
    nameJp: '大和証券',
    category: 'investment_bank',
    side: 'both',
    hq: '東京',
    founded: 1902,
    description: '国内2位の証券グループ。アクティビスト案件では、TOB公正性意見（フェアネス・オピニオン）の提供実績が多い。',
    mandates: [
      { caseSlug: 'yomeishu-murakami', companyName: '養命酒製造', role: 'Defense FA', period: '2025〜', outcome: '継続中', side: 'defense' },
      { caseSlug: 'toyo-construction-yfo', companyName: '東洋建設', role: 'Defense FA', period: '2022〜2025', outcome: 'TOB成立（大成建設）', side: 'defense' },
    ],
    leagueTablePositions: [
      { year: 2025, rank: 2, category: 'Defense FA（国内）', tableType: 'by_count' },
    ],
    notableActivistClients: [],
    notableCompanyClients: ['2540', '1890'],
  },
  {
    id: 'adv_morgan_stanley_mufg',
    nameEn: 'Morgan Stanley MUFG',
    nameJp: 'モルガン・スタンレーMUFG証券',
    category: 'investment_bank',
    side: 'both',
    hq: '東京',
    founded: 2010,
    description: 'Morgan Stanley とMUFGの合弁証券会社。グローバル大型M&Aで国内最上位の実績。外資系アクティビストへの対応力が強み。',
    mandates: [
      { caseSlug: 'elliott-toyota-industries', companyName: '豊田自動織機', role: 'Defense FA', period: '2025〜', outcome: '継続中', side: 'defense' },
    ],
    leagueTablePositions: [
      { year: 2025, rank: 2, category: 'Cross-border M&A FA', tableType: 'by_quality' },
    ],
    notableActivistClients: [],
    notableCompanyClients: ['6201'],
  },
  {
    id: 'adv_goldman',
    nameEn: 'Goldman Sachs Japan',
    nameJp: 'ゴールドマン・サックス証券',
    category: 'investment_bank',
    side: 'both',
    hq: '東京',
    founded: 1974,
    description: '世界最大の投資銀行の日本法人。アクティビスト側・防衛側双方にアドバイスする唯一無二の立場。フェアネス・オピニオンの権威として信頼度が高い。',
    mandates: [
      { caseSlug: 'palliser-ajinomoto', companyName: '味の素', role: 'Defense FA', period: '2025〜', outcome: '継続中', side: 'defense' },
    ],
    leagueTablePositions: [
      { year: 2025, rank: 1, category: 'Cross-border M&A FA', tableType: 'by_quality' },
    ],
    notableActivistClients: [],
    notableCompanyClients: ['2802'],
  },
  {
    id: 'adv_nishimura',
    nameEn: 'Nishimura & Asahi',
    nameJp: '西村あさひ法律事務所',
    category: 'law_firm',
    side: 'defense',
    hq: '東京',
    founded: 1966,
    description: '国内最大の法律事務所。M&A・コーポレートガバナンス・株主対応に圧倒的な実績を持ち、被アクティビズム案件の防衛法律顧問として最多起用。外資系ファームとの協働経験も豊富。',
    mandates: [
      { caseSlug: 'oasis-kao', companyName: '花王', role: 'Lead Defense Counsel', period: '2024〜', outcome: '継続中', side: 'defense' },
      { caseSlug: 'palliser-ajinomoto', companyName: '味の素', role: 'Lead Defense Counsel', period: '2025〜', outcome: '継続中', side: 'defense' },
    ],
    leagueTablePositions: [
      { year: 2025, rank: 1, category: 'Defense Counsel（国内）', tableType: 'by_count' },
      { year: 2024, rank: 1, category: 'Defense Counsel（国内）', tableType: 'by_count' },
    ],
    notableActivistClients: [],
    notableCompanyClients: ['4452', '2802', '4911'],
  },
  {
    id: 'adv_mhm',
    nameEn: 'Mori Hamada & Matsumoto',
    nameJp: '森・濱田松本法律事務所',
    category: 'law_firm',
    side: 'defense',
    hq: '東京',
    founded: 2002,
    description: '大手5大法律事務所の一つ。M&A・ファイナンス・争訟部門が強く、敵対的TOB・プロキシファイトの防衛顧問として豊富な実績を持つ。',
    mandates: [
      { caseSlug: 'fujisoft-3d', companyName: '富士ソフト', role: 'Lead Defense Counsel', period: '2023〜2024', outcome: 'KKR TOB成立', side: 'defense' },
    ],
    leagueTablePositions: [
      { year: 2025, rank: 2, category: 'Defense Counsel（国内）', tableType: 'by_count' },
    ],
    notableActivistClients: [],
    notableCompanyClients: ['9749'],
  },
  {
    id: 'adv_nagashima',
    nameEn: 'Nagashima Ohno & Tsunematsu',
    nameJp: '長島・大野・常松法律事務所',
    category: 'law_firm',
    side: 'defense',
    hq: '東京',
    founded: 2000,
    description: '国内大手法律事務所。外資系案件・クロスボーダーM&Aに強みを持ち、海外アクティビストへの対応法務で実績を積む。',
    mandates: [
      { caseSlug: 'elliott-toyota-industries', companyName: '豊田自動織機', role: 'Defense Counsel', period: '2025〜', outcome: '継続中', side: 'defense' },
      { caseSlug: 'toyo-construction-yfo', companyName: '東洋建設', role: 'Defense Counsel', period: '2022〜2025', outcome: 'TOB成立', side: 'defense' },
    ],
    leagueTablePositions: [
      { year: 2025, rank: 3, category: 'Defense Counsel（国内）', tableType: 'by_count' },
    ],
    notableActivistClients: [],
    notableCompanyClients: ['6201', '1890'],
  },
  {
    id: 'adv_tmi',
    nameEn: 'TMI Associates',
    nameJp: 'TMI総合法律事務所',
    category: 'law_firm',
    side: 'defense',
    hq: '東京',
    founded: 1990,
    description: 'TMIは中規模ながら、MBO・スクイーズアウト・非公開化スキームの設計で独自の強みを持つ。防衛毒薬条項（ポイズンピル）の設計実績も多い。',
    mandates: [
      { caseSlug: 'yomeishu-murakami', companyName: '養命酒製造', role: 'Defense Counsel', period: '2024〜', outcome: '継続中', side: 'defense' },
    ],
    leagueTablePositions: [],
    notableActivistClients: [],
    notableCompanyClients: ['2540'],
  },
  {
    id: 'adv_olshan',
    nameEn: 'Olshan Frome Wolosky LLP',
    nameJp: 'オルシャン・フローム・ウォロスキー法律事務所',
    category: 'law_firm',
    side: 'activist',
    hq: 'New York',
    founded: 1942,
    description: '米国で最も著名なアクティビスト側専門法律事務所。Starboard Value、Elliott、Carl Icahn等の主要アクティビストと長期的関係を持つ。13D Monitorでも最頻出アドバイザーの一つ。日本市場への参入事例は増加傾向。',
    mandates: [],
    leagueTablePositions: [
      { year: 2025, rank: 1, category: 'Activist Counsel（米国）', tableType: 'by_count' },
    ],
    notableActivistClients: ['elliott'],
    notableCompanyClients: [],
  },
  {
    id: 'adv_ir_japan',
    nameEn: 'IR Japan Holdings',
    nameJp: 'アイ・アール ジャパンホールディングス',
    category: 'ir_consulting',
    side: 'defense',
    hq: '東京',
    founded: 1990,
    description: '国内最大のIRコンサルティング会社。アクティビスト対応・プロキシーソリシテーション・議決権行使助言で独自市場を占める。被アクティビズム企業からの相談が増加。',
    mandates: [
      { caseSlug: 'oasis-kao', companyName: '花王', role: 'Proxy Solicitor / IR Advisory', period: '2024〜', outcome: '継続中', side: 'defense' },
    ],
    leagueTablePositions: [
      { year: 2025, rank: 1, category: 'IR Consulting（国内）', tableType: 'by_count' },
    ],
    notableActivistClients: [],
    notableCompanyClients: ['4452', '6201'],
  },
  {
    id: 'adv_innisfree',
    nameEn: 'Innisfree M&A Incorporated',
    nameJp: 'インニスフリー M&A',
    category: 'proxy_solicitor',
    side: 'activist',
    hq: 'New York',
    founded: 1999,
    description: '米国トップクラスのプロキシー・ソリシテーション会社。Elliott、Starboard等のアクティビスト側でM&A・プロキシーファイトに特化したサービスを提供。日本市場では外資系アクティビストの株主勧誘活動を支援。',
    mandates: [],
    leagueTablePositions: [
      { year: 2025, rank: 2, category: 'Proxy Solicitor（Activist Side）', tableType: 'by_count' },
    ],
    notableActivistClients: ['elliott', 'oasis'],
    notableCompanyClients: [],
  },
  {
    id: 'adv_joele_frank',
    nameEn: 'Joele Frank, Wilkinson Brimmer Katcher',
    nameJp: 'ジョエル・フランク',
    category: 'pr_comms',
    side: 'activist',
    hq: 'New York',
    founded: 2000,
    description: '米国で最も影響力あるアクティビスト側PRエージェンシー。キャンペーン開始時のメディア戦略・プレスリリース・投資家コミュニケーションを一括担当。',
    mandates: [],
    leagueTablePositions: [
      { year: 2025, rank: 1, category: 'Activist-Side PR（米国）', tableType: 'by_quality' },
    ],
    notableActivistClients: ['elliott', 'oasis'],
    notableCompanyClients: [],
  },
  {
    id: 'adv_kreab',
    nameEn: 'Kreab',
    nameJp: 'クレアブ',
    category: 'pr_comms',
    side: 'defense',
    hq: 'Stockholm',
    founded: 1970,
    description: '欧州系の独立PRファーム。日本でもアクティビスト対応コミュニケーションを提供。被アクティビズム企業の広報戦略立案を支援。',
    mandates: [],
    leagueTablePositions: [],
    notableActivistClients: [],
    notableCompanyClients: [],
  },
  {
    id: 'adv_bcg',
    nameEn: 'Boston Consulting Group',
    nameJp: 'ボストン・コンサルティング・グループ（BCG）',
    category: 'strategic_consultant',
    side: 'both',
    hq: 'Boston',
    founded: 1963,
    description: '世界最大の戦略コンサルティングファームの一つ。被アクティビズム企業の「防衛戦略策定」「事業ポートフォリオ見直し」に起用。また、アクティビスト側がROE改善提案の根拠として活用することも。',
    mandates: [],
    leagueTablePositions: [],
    notableActivistClients: [],
    notableCompanyClients: [],
  },
];

export function getAdvisorById(id: string): Advisor | undefined {
  return advisors.find((a) => a.id === id);
}

export function getAdvisorsByCategory(category: AdvisorCategory): Advisor[] {
  return advisors.filter((a) => a.category === category);
}

export const categoryLabels: Record<AdvisorCategory, string> = {
  investment_bank: '投資銀行・FA',
  law_firm: '法律事務所',
  proxy_solicitor: 'プロキシー・ソリシター',
  pr_comms: 'PR・コミュニケーション',
  ir_consulting: 'IRコンサルティング',
  strategic_consultant: '戦略コンサルティング',
};
